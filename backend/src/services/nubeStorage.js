/**
 * Almacenamiento en disco de la nube de la directiva.
 *
 * - Cada archivo se guarda como NUBE_DIR/archivos/<aa>/<uuid>, sin extensión: el nombre que ve la persona vive solo en
 *   la base. Mover, renombrar o pasar un archivo de un espacio a otro no toca el disco.
 * - Las subidas se escriben en flujo a NUBE_DIR/tmp (el mismo volumen: luego se mueven al destino sin copiar) mientras
 *   se calcula su SHA-256. Nunca se cargan enteras en memoria.
 * - Se rechazan los programas y páginas web por extensión y por firma binaria.
 */
const crypto = require('crypto');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const { Transform } = require('stream');
const { pipeline } = require('stream/promises');
const env = require('../config/env');
const logger = require('../shared/logger');
const { badRequest, HttpError } = require('../shared/errors');

const MB = 1024 * 1024;
const LARGO_MAXIMO_NOMBRE = 150;

const habilitada = () => Boolean(env.NUBE_DIR);
const dirTemporal = () => path.join(env.NUBE_DIR, 'tmp');
const dirArchivos = () => path.join(env.NUBE_DIR, 'archivos');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Ruta en disco del contenido de un archivo. */
function rutaArchivo(uuid) {
  if (!UUID.test(uuid)) throw new Error(`UUID de archivo inválido: ${uuid}`);
  return path.join(dirArchivos(), uuid.slice(0, 2), uuid);
}

// --- Nombres -----------------------------------------------------------------------------------------------------

const CARACTERES_PROHIBIDOS = /[<>:"/\\|?*]/;
// Caracteres de control (tabulador, salto de línea…): no se ven y rompen las descargas.
const tieneControl = (texto) => [...texto].some((c) => c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f);
const NOMBRES_RESERVADOS = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i;

/**
 * Valida y limpia el nombre de un archivo o carpeta. Las reglas son las de Windows, para que lo que se descarga
 * siempre se pueda guardar con el mismo nombre.
 */
function validarNombre(nombre, { que = 'El nombre' } = {}) {
  if (typeof nombre !== 'string') throw badRequest(`${que} es obligatorio.`);
  const limpio = nombre.normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!limpio) throw badRequest(`${que} es obligatorio.`);
  if (limpio.length > LARGO_MAXIMO_NOMBRE) throw badRequest(`${que} admite hasta ${LARGO_MAXIMO_NOMBRE} caracteres.`);
  if (CARACTERES_PROHIBIDOS.test(limpio) || tieneControl(limpio)) throw badRequest(`${que} no puede contener los caracteres < > : " / \\ | ? *`);
  if (limpio === '.' || limpio === '..' || /[. ]$/.test(limpio)) throw badRequest(`${que} no puede terminar en punto ni ser "." o "..".`);
  if (NOMBRES_RESERVADOS.test(limpio)) throw badRequest(`${que} no puede ser un nombre reservado de Windows (CON, PRN, AUX, NUL, COM1, LPT1…).`);
  return limpio;
}

/** Extensión en minúsculas, sin el punto ("" si no tiene). */
function extensionDe(nombre) {
  const punto = nombre.lastIndexOf('.');
  return punto > 0 ? nombre.slice(punto + 1).toLowerCase() : '';
}

/** "Acta.pdf" → "Acta (2).pdf"; "Fotos" → "Fotos (2)". */
function nombreNumerado(nombre, n) {
  // La extensión conserva sus mayúsculas: "Foto.JPG" → "Foto (2).JPG".
  const largo = extensionDe(nombre).length;
  const ext = largo ? nombre.slice(-largo) : '';
  const base = ext ? nombre.slice(0, -(largo + 1)) : nombre;
  const sufijo = ` (${n})`;
  const recortada = base.slice(0, LARGO_MAXIMO_NOMBRE - sufijo.length - (ext ? ext.length + 1 : 0));
  return `${recortada}${sufijo}${ext ? `.${ext}` : ''}`;
}

// --- Tipos de archivo --------------------------------------------------------------------------------------------

// Programas, instaladores, scripts y páginas web: no tienen uso en los documentos de la Junta y son el medio habitual
// para colar algo dañino. Se rechazan aunque se renombren (ver firmaPeligrosa).
const EXTENSIONES_BLOQUEADAS = new Set([
  'exe', 'dll', 'com', 'scr', 'pif', 'cpl', 'msi', 'msp', 'mst', 'bat', 'cmd', 'ps1', 'psm1', 'psd1', 'vbs', 'vbe',
  'js', 'jse', 'mjs', 'wsf', 'wsh', 'hta', 'jar', 'lnk', 'reg', 'scf', 'inf', 'gadget', 'application', 'appx',
  'msix', 'sh', 'bash', 'php', 'phtml', 'html', 'htm', 'xhtml', 'shtml', 'svg', 'svgz', 'xht', 'mht', 'mhtml'
]);

const MIME_POR_EXTENSION = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  heic: 'image/heic',
  txt: 'text/plain',
  log: 'text/plain',
  csv: 'text/csv',
  md: 'text/markdown',
  json: 'application/json',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  odt: 'application/vnd.oasis.opendocument.text',
  ods: 'application/vnd.oasis.opendocument.spreadsheet',
  odp: 'application/vnd.oasis.opendocument.presentation',
  rtf: 'application/rtf',
  zip: 'application/zip',
  rar: 'application/vnd.rar',
  '7z': 'application/x-7z-compressed',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
  opus: 'audio/ogg',
  wav: 'audio/wav',
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  '3gp': 'video/3gpp'
};

/** Comprueba que la cabecera tenga `firma` a partir del byte `desde`. */
const tiene = (firma, desde = 0) => {
  const bytes = Buffer.isBuffer(firma) ? firma : Buffer.from(firma);
  return (cabecera) => cabecera.length >= desde + bytes.length && cabecera.subarray(desde, desde + bytes.length).equals(bytes);
};
const todas = (...pruebas) => (cabecera) => pruebas.every((p) => p(cabecera));
/** MP4, MOV, M4A y 3GP comparten contenedor: una caja "ftyp" (o, en MOV antiguos, moov/mdat/wide/free) en el byte 4. */
const contenedorMp4 = tiene('ftyp', 4);
const contenedorMov = (c) => ['ftyp', 'moov', 'mdat', 'wide', 'free'].some((caja) => tiene(caja, 4)(c));
/** MP3 con etiqueta ID3 o que empieza directamente con una trama de audio (11 bits en 1). */
const audioMp3 = (c) => tiene('ID3')(c) || (c.length >= 2 && c[0] === 0xff && (c[1] & 0xe0) === 0xe0);
/** Texto: sin bytes nulos al comienzo (así distingue git un archivo de texto de uno binario). */
const esTexto = (c) => c.length > 0 && !c.includes(0);

// Tipos que se pueden ver en el navegador. Solo si el contenido corresponde de verdad a la extensión.
const PRUEBAS_VISTA_PREVIA = {
  'application/pdf': tiene('%PDF-'),
  'image/png': tiene([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  'image/jpeg': tiene([0xff, 0xd8, 0xff]),
  'image/gif': (c) => tiene('GIF87a')(c) || tiene('GIF89a')(c),
  'image/webp': todas(tiene('RIFF'), tiene('WEBP', 8)),
  'video/mp4': contenedorMp4,
  'video/quicktime': contenedorMov,
  'video/3gpp': contenedorMp4,
  'video/webm': tiene([0x1a, 0x45, 0xdf, 0xa3]),
  'audio/mpeg': audioMp3,
  'audio/mp4': contenedorMp4,
  'audio/ogg': tiene('OggS'),
  'audio/wav': todas(tiene('RIFF'), tiene('WAVE', 8)),
  'text/plain': esTexto,
  'text/csv': esTexto,
  'text/markdown': esTexto,
  'application/json': esTexto
};
const MIME_GENERICO = 'application/octet-stream';
// Lo suficiente para reconocer las firmas y para ver que un texto no traiga bytes binarios al comienzo.
const BYTES_CABECERA = 1024;

// Ejecutables de Windows (MZ), Linux (ELF), macOS (Mach-O) y scripts con intérprete (#!).
const FIRMAS_PELIGROSAS = [
  Buffer.from('MZ'),
  Buffer.from([0x7f, 0x45, 0x4c, 0x46]),
  Buffer.from([0xcf, 0xfa, 0xed, 0xfe]),
  Buffer.from([0xce, 0xfa, 0xed, 0xfe]),
  Buffer.from([0xca, 0xfe, 0xba, 0xbe]),
  Buffer.from('#!')
];

const empiezaCon = (cabecera, firma) => cabecera.length >= firma.length && cabecera.subarray(0, firma.length).equals(firma);
const firmaPeligrosa = (cabecera) => FIRMAS_PELIGROSAS.some((f) => empiezaCon(cabecera, f));

function validarExtension(nombre) {
  if (EXTENSIONES_BLOQUEADAS.has(extensionDe(nombre))) {
    throw badRequest('Por seguridad no se permiten programas, instaladores, scripts ni páginas web (.exe, .bat, .js, .html…).');
  }
}

/** MIME con el que se guarda: el de la extensión, salvo que un tipo con vista previa no tenga el contenido que dice. */
function mimeDe(nombre, cabecera) {
  const mime = MIME_POR_EXTENSION[extensionDe(nombre)] ?? MIME_GENERICO;
  const prueba = PRUEBAS_VISTA_PREVIA[mime];
  if (prueba && !prueba(cabecera)) return MIME_GENERICO;
  return mime;
}

const tieneVistaPrevia = (mime) => Object.hasOwn(PRUEBAS_VISTA_PREVIA, mime);

/**
 * Content-Type con el que se muestra un archivo en el navegador. Los textos (CSV, JSON, Markdown) van como texto
 * plano para que se lean y no se descarguen; los MOV, como MP4, que los navegadores reproducen si el códec es H.264.
 */
function mimeParaVista(mime) {
  if (mime.startsWith('text/') || mime === 'application/json') return 'text/plain; charset=utf-8';
  if (mime === 'video/quicktime') return 'video/mp4';
  return mime;
}

// --- Subida en flujo (motor de almacenamiento de multer) ---------------------------------------------------------

/**
 * Motor de multer que escribe el archivo en NUBE_DIR/tmp calculando su tamaño y SHA-256. Deja en req.file:
 * { rutaTemporal, size, sha256, nombre, mime }.
 */
class AlmacenTemporal {
  _handleFile(req, file, cb) {
    this.#recibir(file).then((datos) => cb(null, datos), cb);
  }

  _removeFile(req, file, cb) {
    eliminarTemporal(file.rutaTemporal).then(() => cb(null), cb);
  }

  async #recibir(file) {
    const nombre = validarNombre(file.originalname, { que: 'El nombre del archivo' });
    validarExtension(nombre);

    await fsp.mkdir(dirTemporal(), { recursive: true });
    const rutaTemporal = path.join(dirTemporal(), `${crypto.randomUUID()}.part`);
    // Para que _removeFile pueda borrar el temporal si multer corta la subida (archivo demasiado grande).
    file.rutaTemporal = rutaTemporal;

    const hash = crypto.createHash('sha256');
    let size = 0;
    let cabecera = Buffer.alloc(0);
    const medir = new Transform({
      transform(trozo, _codificacion, listo) {
        if (cabecera.length < BYTES_CABECERA) {
          cabecera = Buffer.concat([cabecera, trozo.subarray(0, BYTES_CABECERA - cabecera.length)]);
          if (firmaPeligrosa(cabecera)) {
            return listo(badRequest('Por seguridad no se permiten programas ni scripts, aunque tengan otra extensión.'));
          }
        }
        size += trozo.length;
        hash.update(trozo);
        listo(null, trozo);
      }
    });

    try {
      await pipeline(file.stream, medir, fs.createWriteStream(rutaTemporal, { flags: 'wx', mode: 0o600 }));
    } catch (error) {
      await eliminarTemporal(rutaTemporal);
      if (error.code === 'ENOSPC') throw new HttpError(507, 'El disco de la nube está lleno. Vacíe la papelera o elimine archivos que ya no necesiten.');
      throw error;
    }
    if (size === 0) {
      await eliminarTemporal(rutaTemporal);
      throw badRequest('El archivo está vacío.');
    }
    return { rutaTemporal, size, sha256: hash.digest('hex'), nombre, mime: mimeDe(nombre, cabecera) };
  }
}

async function eliminarTemporal(ruta) {
  if (!ruta) return;
  await fsp.unlink(ruta).catch((error) => {
    if (error.code !== 'ENOENT') logger.error('no se pudo eliminar un temporal de la nube', { err: error });
  });
}

/** Mueve el temporal a su lugar definitivo (mismo volumen: es instantáneo). */
async function guardarDefinitivo(rutaTemporal, uuid) {
  const destino = rutaArchivo(uuid);
  await fsp.mkdir(path.dirname(destino), { recursive: true });
  await fsp.rename(rutaTemporal, destino);
  return destino;
}

/** Borra el contenido de un archivo; ignora los que ya no existen. */
async function eliminarArchivo(uuid) {
  await fsp.unlink(rutaArchivo(uuid)).catch((error) => {
    if (error.code !== 'ENOENT') logger.error('no se pudo eliminar un archivo de la nube', { uuid, err: error });
  });
}

// --- Espacio del volumen -----------------------------------------------------------------------------------------

/** Capacidad total de la nube en bytes: NUBE_CAPACIDAD_MB o el tamaño del volumen menos la reserva. */
async function capacidadBytes() {
  if (env.NUBE_CAPACIDAD_MB) return env.NUBE_CAPACIDAD_MB * MB;
  await fsp.mkdir(env.NUBE_DIR, { recursive: true });
  const { blocks, bsize } = await fsp.statfs(env.NUBE_DIR);
  return Math.max(0, blocks * bsize - env.NUBE_RESERVA_MB * MB);
}

/** Bytes libres en el volumen, descontando la reserva (protege si algo ajeno a la nube ocupa el disco). */
async function libreEnVolumenBytes() {
  await fsp.mkdir(env.NUBE_DIR, { recursive: true });
  const { bavail, bsize } = await fsp.statfs(env.NUBE_DIR);
  return Math.max(0, bavail * bsize - env.NUBE_RESERVA_MB * MB);
}

// --- Mantenimiento -----------------------------------------------------------------------------------------------

/** Borra subidas interrumpidas que quedaron en tmp/ hace más de `edadMs`. Devuelve cuántas borró. */
async function limpiarTemporales(edadMs = 24 * 60 * 60 * 1000) {
  let borrados = 0;
  const entradas = await fsp.readdir(dirTemporal()).catch(() => []);
  for (const entrada of entradas) {
    const ruta = path.join(dirTemporal(), entrada);
    const info = await fsp.stat(ruta).catch(() => null);
    if (info?.isFile() && Date.now() - info.mtimeMs > edadMs) {
      await eliminarTemporal(ruta);
      borrados += 1;
    }
  }
  return borrados;
}

/**
 * Recorre el contenido guardado y borra lo que no tiene registro en la base (p. ej. si el servidor se cayó justo
 * después de mover un archivo). Solo toca lo que tiene más de `edadMs`, para no competir con una subida en curso.
 * @param {(uuids: string[]) => Promise<Set<string>>} existentes devuelve cuáles de esos UUID están en la base
 */
async function limpiarHuerfanos(existentes, edadMs = 60 * 60 * 1000) {
  let borrados = 0;
  const subcarpetas = await fsp.readdir(dirArchivos()).catch(() => []);
  for (const sub of subcarpetas) {
    const dir = path.join(dirArchivos(), sub);
    const nombres = (await fsp.readdir(dir).catch(() => [])).filter((n) => UUID.test(n));
    if (!nombres.length) continue;
    const enBase = await existentes(nombres);
    for (const uuid of nombres) {
      if (enBase.has(uuid)) continue;
      const info = await fsp.stat(path.join(dir, uuid)).catch(() => null);
      if (info && Date.now() - info.mtimeMs > edadMs) {
        await eliminarArchivo(uuid);
        borrados += 1;
      }
    }
  }
  return borrados;
}

module.exports = {
  MB,
  habilitada,
  rutaArchivo,
  validarNombre,
  nombreNumerado,
  extensionDe,
  tieneVistaPrevia,
  mimeParaVista,
  AlmacenTemporal,
  eliminarTemporal,
  guardarDefinitivo,
  eliminarArchivo,
  capacidadBytes,
  libreEnVolumenBytes,
  limpiarTemporales,
  limpiarHuerfanos
};
