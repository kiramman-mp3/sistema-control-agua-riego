/**
 * Nube de la directiva: espacio COMPARTIDO (toda la directiva) y un espacio PERSONAL por cuenta (solo su dueño).
 *
 * - No hay cuotas por persona: todos llenan el mismo total (capacidadBytes). Lo de la papelera también ocupa.
 * - Los permisos se comprueban aquí, en cada operación, con el espacio leído de la base: un espacio personal ajeno
 *   responde "no encontrado", igual que uno que no existe.
 * - La auditoría de lo personal no guarda nombres de archivos: solo que hubo una acción en un espacio personal.
 */
const crypto = require('crypto');
const db = require('../config/db');
const env = require('../config/env');
const { conAuditoria, registrarAuditoria } = require('./auditService');
const { withTransaction } = require('../shared/transaction');
const { HttpError, badRequest, notFound, conflict } = require('../shared/errors');
const { patronContiene } = require('../shared/sql');
const almacen = require('./nubeStorage');

const PROFUNDIDAD_MAXIMA = 64;
// Bloqueo global para las operaciones que cambian el espacio usado: dos subidas a la vez no pueden pasarse del total.
const BLOQUEO_ESPACIO = "SELECT id FROM nube_espacios WHERE tipo = 'COMPARTIDO' FOR UPDATE";
const NOMBRE_CORTO = (alias) =>
  `TRIM(CONCAT(SUBSTRING_INDEX(${alias}.nombres, ' ', 1), ' ', SUBSTRING_INDEX(${alias}.apellidos, ' ', 1)))`;

/** "1.2 GB", "350 KB"… con punto decimal, como el resto del sistema ($8,301.00). */
function formatoBytes(bytes) {
  const unidades = ['bytes', 'KB', 'MB', 'GB', 'TB'];
  let valor = Number(bytes) || 0;
  let i = 0;
  while (valor >= 1024 && i < unidades.length - 1) {
    valor /= 1024;
    i += 1;
  }
  const decimales = i === 0 || valor >= 100 ? 0 : 1;
  return `${valor.toLocaleString('en-US', { maximumFractionDigits: decimales, minimumFractionDigits: 0 })} ${unidades[i]}`;
}

const espacioInsuficiente = (libre, tamano) =>
  new HttpError(
    413,
    `La nube tiene ${formatoBytes(Math.max(0, libre))} libres y el archivo pesa ${formatoBytes(tamano)}. Vacíe la papelera o elimine archivos que ya no necesiten.`,
    { codigo: 'NUBE_LLENA' }
  );

/** Detalle para la auditoría: con nombres en el compartido; sin ellos en lo personal. */
function detalleAuditoria(espacio, datos) {
  return espacio.tipo === 'COMPARTIDO' ? { espacio: 'COMPARTIDO', ...datos } : { espacio: 'PERSONAL' };
}

// --- Espacios ----------------------------------------------------------------------------------------------------

async function asegurarEspacioPersonal(conexion, cuentaId) {
  await conexion.query("INSERT IGNORE INTO nube_espacios (tipo, cuenta_id) VALUES ('PERSONAL', ?)", [cuentaId]);
}

/** Espacio al que el usuario tiene acceso; un personal ajeno se trata como inexistente. */
async function espacioAccesible(conexion, espacioId, user) {
  const [[espacio]] = await conexion.query('SELECT id, tipo, cuenta_id FROM nube_espacios WHERE id = ?', [espacioId]);
  if (!espacio || (espacio.tipo === 'PERSONAL' && Number(espacio.cuenta_id) !== Number(user.cuentaId))) {
    throw notFound('Espacio no encontrado.');
  }
  return espacio;
}

/** El compartido y el personal del usuario (que se crea la primera vez). */
async function listarEspacios(user) {
  await asegurarEspacioPersonal(db, user.cuentaId);
  const [filas] = await db.query(
    "SELECT id, tipo FROM nube_espacios WHERE tipo = 'COMPARTIDO' OR cuenta_id = ? ORDER BY tipo = 'PERSONAL', id",
    [user.cuentaId]
  );
  return filas.map((e) => ({ id: e.id, tipo: e.tipo, nombre: e.tipo === 'COMPARTIDO' ? 'Compartido' : 'Mi espacio' }));
}

async function idsAccesibles(conexion, user) {
  await asegurarEspacioPersonal(conexion, user.cuentaId);
  const [filas] = await conexion.query("SELECT id FROM nube_espacios WHERE tipo = 'COMPARTIDO' OR cuenta_id = ?", [user.cuentaId]);
  return filas.map((f) => f.id);
}

// --- Espacio usado -----------------------------------------------------------------------------------------------

async function usadoTotal(conexion) {
  const [[{ usado }]] = await conexion.query('SELECT COALESCE(SUM(tamano_bytes), 0) AS usado FROM nube_archivos');
  return Number(usado);
}

/** Total, usado, libre y cuánto ocupa cada espacio (para la barra con el desglose por persona). */
async function almacenamiento(user) {
  await asegurarEspacioPersonal(db, user.cuentaId);
  const [capacidad, [desglose], [[{ papelera }]]] = await Promise.all([
    almacen.capacidadBytes(),
    db.query(
      `SELECT e.id, e.tipo, e.cuenta_id, COALESCE(SUM(a.tamano_bytes), 0) AS usado,
              ${NOMBRE_CORTO('p')} AS persona
       FROM nube_espacios e
       LEFT JOIN nube_archivos a ON a.espacio_id = e.id
       LEFT JOIN cuentas c ON c.id = e.cuenta_id
       LEFT JOIN personas p ON p.id = c.persona_id
       GROUP BY e.id, e.tipo, e.cuenta_id, persona
       ORDER BY e.tipo = 'PERSONAL', persona`
    ),
    db.query('SELECT COALESCE(SUM(tamano_bytes), 0) AS papelera FROM nube_archivos WHERE eliminado_en IS NOT NULL')
  ]);
  const usado = desglose.reduce((total, e) => total + Number(e.usado), 0);
  return {
    capacidad_bytes: capacidad,
    usado_bytes: usado,
    libre_bytes: Math.max(0, capacidad - usado),
    papelera_bytes: Number(papelera),
    max_archivo_bytes: env.NUBE_MAX_ARCHIVO_MB * almacen.MB,
    desglose: desglose
      .filter((e) => e.tipo === 'COMPARTIDO' || Number(e.usado) > 0 || Number(e.cuenta_id) === Number(user.cuentaId))
      .map((e) => ({
        espacio_id: e.id,
        tipo: e.tipo,
        nombre: e.tipo === 'COMPARTIDO' ? 'Compartido' : e.persona,
        propio: Number(e.cuenta_id) === Number(user.cuentaId),
        usado_bytes: Number(e.usado)
      }))
  };
}

/**
 * Comprobación rápida antes de recibir una subida, con el tamaño que anuncia el navegador: evita esperar a que suba
 * 1 GB para luego rechazarlo. La comprobación definitiva se hace con el tamaño real (subirArchivo).
 */
async function comprobarAntesDeSubir(contentLength) {
  const anunciado = Number(contentLength);
  if (!Number.isFinite(anunciado) || anunciado <= 0) return;
  const holgura = 64 * 1024; // cabeceras del formulario multipart
  const maximo = env.NUBE_MAX_ARCHIVO_MB * almacen.MB;
  if (anunciado - holgura > maximo) {
    throw new HttpError(413, `El archivo supera el tamaño máximo de ${formatoBytes(maximo)}.`);
  }
  const [capacidad, usado, enVolumen] = await Promise.all([almacen.capacidadBytes(), usadoTotal(db), almacen.libreEnVolumenBytes()]);
  const libre = Math.min(capacidad - usado, enVolumen);
  if (anunciado - holgura > libre) throw espacioInsuficiente(libre, anunciado - holgura);
}

// --- Carpetas y nombres ------------------------------------------------------------------------------------------

/** Carpeta activa del espacio (null = la raíz). */
async function carpetaActiva(conexion, espacioId, carpetaId) {
  if (carpetaId === null || carpetaId === undefined) return null;
  const [[carpeta]] = await conexion.query(
    'SELECT id, espacio_id, padre_id, nombre FROM nube_carpetas WHERE id = ? AND espacio_id = ? AND eliminado_en IS NULL',
    [carpetaId, espacioId]
  );
  if (!carpeta) throw notFound('Carpeta no encontrada.');
  return carpeta;
}

/** Migas de pan desde la raíz hasta la carpeta. */
async function rutaDe(conexion, carpeta) {
  const ruta = [];
  let actual = carpeta;
  while (actual && ruta.length < PROFUNDIDAD_MAXIMA) {
    ruta.unshift({ id: actual.id, nombre: actual.nombre });
    if (!actual.padre_id) break;
    [[actual]] = await conexion.query('SELECT id, padre_id, nombre FROM nube_carpetas WHERE id = ?', [actual.padre_id]);
  }
  return ruta;
}

/** ¿Hay un archivo o carpeta activo con ese nombre en esa carpeta? (sin distinguir mayúsculas ni tildes) */
async function nombreOcupado(conexion, espacioId, carpetaId, nombre, excluir = {}) {
  const clave = carpetaId ?? 0;
  const [filas] = await conexion.query(
    `SELECT 1 FROM nube_carpetas WHERE espacio_id = ? AND padre_clave = ? AND nombre_activo = ? AND id <> ?
     UNION ALL
     SELECT 1 FROM nube_archivos WHERE espacio_id = ? AND carpeta_clave = ? AND nombre_activo = ? AND id <> ?
     LIMIT 1`,
    [espacioId, clave, nombre, excluir.carpeta ?? 0, espacioId, clave, nombre, excluir.archivo ?? 0]
  );
  return filas.length > 0;
}

/** El nombre pedido, o "nombre (2)", "nombre (3)"… si ya está ocupado. */
async function nombreLibre(conexion, espacioId, carpetaId, nombre) {
  if (!(await nombreOcupado(conexion, espacioId, carpetaId, nombre))) return nombre;
  for (let n = 2; n < 1000; n += 1) {
    const candidato = almacen.nombreNumerado(nombre, n);
    if (!(await nombreOcupado(conexion, espacioId, carpetaId, candidato))) return candidato;
  }
  throw conflict(`Ya hay demasiados elementos llamados "${nombre}" en esta carpeta.`);
}

const nombreRepetido = (nombre) => conflict(`Ya existe un archivo o carpeta llamado "${nombre}" en ese lugar.`);

/** IDs de la carpeta y de todas sus subcarpetas (solo las activas, o todas). */
async function subcarpetas(conexion, raizId, { soloActivas }) {
  const todas = [raizId];
  let nivel = [raizId];
  for (let i = 0; nivel.length && i < PROFUNDIDAD_MAXIMA; i += 1) {
    const [filas] = await conexion.query(
      `SELECT id FROM nube_carpetas WHERE padre_id IN (?)${soloActivas ? ' AND eliminado_en IS NULL' : ''}`,
      [nivel]
    );
    nivel = filas.map((f) => f.id);
    todas.push(...nivel);
  }
  return todas;
}

const COLUMNAS_ARCHIVO = `a.id, a.espacio_id, a.carpeta_id, a.nombre, a.mime, a.tamano_bytes, a.created_at, a.updated_at,
  ${NOMBRE_CORTO('p')} AS subido_por`;
const JOIN_SUBIDO_POR = 'JOIN cuentas c ON c.id = a.subido_por_cuenta_id JOIN personas p ON p.id = c.persona_id';

const conVistaPrevia = (archivo) => ({ ...archivo, tamano_bytes: Number(archivo.tamano_bytes), vista_previa: almacen.tieneVistaPrevia(archivo.mime) });

/** Carpetas y archivos de una carpeta (o de la raíz), con las migas de pan. */
async function contenido(user, espacioId, carpetaId) {
  const espacio = await espacioAccesible(db, espacioId, user);
  const carpeta = await carpetaActiva(db, espacio.id, carpetaId);
  const padre = carpeta?.id ?? null;
  const [[carpetas], [archivos], ruta] = await Promise.all([
    db.query(
      `SELECT c.id, c.nombre, c.created_at, c.updated_at,
              (SELECT COUNT(*) FROM nube_carpetas h WHERE h.padre_id = c.id AND h.eliminado_en IS NULL)
            + (SELECT COUNT(*) FROM nube_archivos h WHERE h.carpeta_id = c.id AND h.eliminado_en IS NULL) AS elementos
       FROM nube_carpetas c
       WHERE c.espacio_id = ? AND c.padre_id <=> ? AND c.eliminado_en IS NULL
       ORDER BY c.nombre`,
      [espacio.id, padre]
    ),
    db.query(
      `SELECT ${COLUMNAS_ARCHIVO} FROM nube_archivos a ${JOIN_SUBIDO_POR}
       WHERE a.espacio_id = ? AND a.carpeta_id <=> ? AND a.eliminado_en IS NULL
       ORDER BY a.nombre`,
      [espacio.id, padre]
    ),
    carpeta ? rutaDe(db, carpeta) : []
  ]);
  return {
    espacio: { id: espacio.id, tipo: espacio.tipo },
    carpeta: carpeta ? { id: carpeta.id, nombre: carpeta.nombre, padre_id: carpeta.padre_id } : null,
    ruta,
    carpetas: carpetas.map((c) => ({ ...c, elementos: Number(c.elementos) })),
    archivos: archivos.map(conVistaPrevia)
  };
}

async function crearCarpeta(req, espacioId, { nombre, padre_id: padreId = null }) {
  const limpio = almacen.validarNombre(nombre, { que: 'El nombre de la carpeta' });
  let espacio;
  return conAuditoria(
    req,
    async (conexion) => {
      espacio = await espacioAccesible(conexion, espacioId, req.user);
      await carpetaActiva(conexion, espacio.id, padreId);
      if (await nombreOcupado(conexion, espacio.id, padreId, limpio)) throw nombreRepetido(limpio);
      const [r] = await conexion.query(
        'INSERT INTO nube_carpetas (espacio_id, padre_id, nombre, creado_por_cuenta_id) VALUES (?, ?, ?, ?)',
        [espacio.id, padreId, limpio, req.user.cuentaId]
      );
      return { id: r.insertId, espacio_id: espacio.id, padre_id: padreId, nombre: limpio };
    },
    (carpeta) => ({ accion: 'CREAR', entidad: 'nube_carpetas', entidadId: carpeta.id, detalle: detalleAuditoria(espacio, { nombre: limpio }) })
  );
}

// --- Archivos ----------------------------------------------------------------------------------------------------

/**
 * Registra un archivo recibido en tmp/: comprueba el total con su tamaño real (con bloqueo, para que dos subidas a la
 * vez no se pasen), le da un nombre libre y lo mueve a su lugar. Si algo falla no queda nada en disco.
 */
async function subirArchivo(req, espacioId, carpetaId, recibido) {
  const uuid = crypto.randomUUID();
  let movido = false;
  let espacio;
  try {
    return await conAuditoria(
      req,
      async (conexion) => {
        await conexion.query(BLOQUEO_ESPACIO);
        espacio = await espacioAccesible(conexion, espacioId, req.user);
        await carpetaActiva(conexion, espacio.id, carpetaId);
        const capacidad = await almacen.capacidadBytes();
        const usado = await usadoTotal(conexion);
        if (usado + recibido.size > capacidad) throw espacioInsuficiente(capacidad - usado, recibido.size);

        const nombre = await nombreLibre(conexion, espacio.id, carpetaId, recibido.nombre);
        const [r] = await conexion.query(
          `INSERT INTO nube_archivos (uuid, espacio_id, carpeta_id, nombre, mime, tamano_bytes, sha256, subido_por_cuenta_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [uuid, espacio.id, carpetaId, nombre, recibido.mime, recibido.size, recibido.sha256, req.user.cuentaId]
        );
        await almacen.guardarDefinitivo(recibido.rutaTemporal, uuid);
        movido = true;
        return {
          id: r.insertId,
          espacio_id: espacio.id,
          carpeta_id: carpetaId,
          nombre,
          mime: recibido.mime,
          tamano_bytes: recibido.size,
          vista_previa: almacen.tieneVistaPrevia(recibido.mime),
          renombrado: nombre !== recibido.nombre
        };
      },
      (archivo) => ({
        accion: 'SUBIR',
        entidad: 'nube_archivos',
        entidadId: archivo.id,
        detalle: detalleAuditoria(espacio, { nombre: archivo.nombre, tamano_bytes: archivo.tamano_bytes })
      })
    );
  } catch (error) {
    if (movido) await almacen.eliminarArchivo(uuid);
    else await almacen.eliminarTemporal(recibido.rutaTemporal);
    throw error;
  }
}

/** Archivo al que el usuario tiene acceso (por defecto, solo si no está en la papelera). */
async function archivoAccesible(conexion, archivoId, user, { incluirPapelera = false } = {}) {
  const [[archivo]] = await conexion.query(
    `SELECT a.id, a.uuid, a.espacio_id, a.carpeta_id, a.nombre, a.mime, a.tamano_bytes, a.eliminado_en,
            e.tipo AS espacio_tipo, e.cuenta_id AS espacio_cuenta_id
     FROM nube_archivos a JOIN nube_espacios e ON e.id = a.espacio_id
     WHERE a.id = ?`,
    [archivoId]
  );
  const ajeno = archivo && archivo.espacio_tipo === 'PERSONAL' && Number(archivo.espacio_cuenta_id) !== Number(user.cuentaId);
  if (!archivo || ajeno || (archivo.eliminado_en && !incluirPapelera)) throw notFound('Archivo no encontrado.');
  return { ...archivo, espacio: { id: archivo.espacio_id, tipo: archivo.espacio_tipo } };
}

/** Datos para enviar el archivo al navegador; registra la descarga en la auditoría. */
async function paraDescargar(req, archivoId, { vista = false } = {}) {
  const archivo = await archivoAccesible(db, archivoId, req.user);
  if (vista && !almacen.tieneVistaPrevia(archivo.mime)) throw badRequest('Este tipo de archivo no tiene vista previa. Descárguelo.');
  if (!vista) {
    await registrarAuditoria({
      cuentaId: req.user.cuentaId,
      ip: req.ip,
      accion: 'DESCARGAR',
      entidad: 'nube_archivos',
      entidadId: archivo.id,
      detalle: detalleAuditoria(archivo.espacio, { nombre: archivo.nombre })
    });
  }
  return { ruta: almacen.rutaArchivo(archivo.uuid), nombre: archivo.nombre, mime: archivo.mime };
}

/** Detalle de auditoría de un movimiento entre espacios: nombres solo si el resultado queda en el compartido. */
function detalleMovimiento(origen, destino, datos) {
  if (destino.tipo === 'COMPARTIDO') return { espacio: 'COMPARTIDO', ...datos, ...(origen.tipo === 'PERSONAL' ? { desde: 'PERSONAL' } : {}) };
  return { espacio: 'PERSONAL' };
}

/** Renombra o mueve un archivo (a otra carpeta o al otro espacio). */
async function actualizarArchivo(req, archivoId, cambios) {
  let origen;
  let destino;
  return conAuditoria(
    req,
    async (conexion) => {
      const archivo = await archivoAccesible(conexion, archivoId, req.user);
      origen = archivo.espacio;
      destino = cambios.espacio_id !== undefined ? await espacioAccesible(conexion, cambios.espacio_id, req.user) : origen;
      const otroEspacio = Number(destino.id) !== Number(origen.id);
      const carpetaId = cambios.carpeta_id !== undefined ? cambios.carpeta_id : otroEspacio ? null : archivo.carpeta_id;
      await carpetaActiva(conexion, destino.id, carpetaId);
      const nombre = cambios.nombre !== undefined ? almacen.validarNombre(cambios.nombre, { que: 'El nombre del archivo' }) : archivo.nombre;
      if (await nombreOcupado(conexion, destino.id, carpetaId, nombre, { archivo: archivo.id })) throw nombreRepetido(nombre);
      await conexion.query('UPDATE nube_archivos SET espacio_id = ?, carpeta_id = ?, nombre = ? WHERE id = ?', [destino.id, carpetaId, nombre, archivo.id]);
      return { id: archivo.id, espacio_id: destino.id, carpeta_id: carpetaId, nombre, anterior: archivo.nombre };
    },
    (r) => ({
      accion: 'MODIFICAR',
      entidad: 'nube_archivos',
      entidadId: r.id,
      detalle: detalleMovimiento(origen, destino, { nombre: r.nombre, ...(r.anterior !== r.nombre ? { nombre_anterior: r.anterior } : {}) })
    })
  ).then(({ anterior: _anterior, ...r }) => r);
}

/** Renombra o mueve una carpeta con todo su contenido. No puede quedar dentro de sí misma. */
async function actualizarCarpeta(req, carpetaId, cambios) {
  let origen;
  let destino;
  return conAuditoria(
    req,
    async (conexion) => {
      const [[fila]] = await conexion.query(
        `SELECT c.id, c.espacio_id, c.padre_id, c.nombre, e.tipo, e.cuenta_id
         FROM nube_carpetas c JOIN nube_espacios e ON e.id = c.espacio_id
         WHERE c.id = ? AND c.eliminado_en IS NULL`,
        [carpetaId]
      );
      if (!fila || (fila.tipo === 'PERSONAL' && Number(fila.cuenta_id) !== Number(req.user.cuentaId))) throw notFound('Carpeta no encontrada.');
      origen = { id: fila.espacio_id, tipo: fila.tipo };
      destino = cambios.espacio_id !== undefined ? await espacioAccesible(conexion, cambios.espacio_id, req.user) : origen;
      const otroEspacio = Number(destino.id) !== Number(origen.id);
      const padreId = cambios.padre_id !== undefined ? cambios.padre_id : otroEspacio ? null : fila.padre_id;

      // El destino no puede ser la propia carpeta ni una de sus subcarpetas.
      let ancestro = await carpetaActiva(conexion, destino.id, padreId);
      for (let i = 0; ancestro && i < PROFUNDIDAD_MAXIMA; i += 1) {
        if (Number(ancestro.id) === Number(fila.id)) throw badRequest('No se puede mover una carpeta dentro de sí misma.');
        if (!ancestro.padre_id) break;
        [[ancestro]] = await conexion.query('SELECT id, padre_id FROM nube_carpetas WHERE id = ?', [ancestro.padre_id]);
      }

      const nombre = cambios.nombre !== undefined ? almacen.validarNombre(cambios.nombre, { que: 'El nombre de la carpeta' }) : fila.nombre;
      if (await nombreOcupado(conexion, destino.id, padreId, nombre, { carpeta: fila.id })) throw nombreRepetido(nombre);
      await conexion.query('UPDATE nube_carpetas SET padre_id = ?, nombre = ? WHERE id = ?', [padreId, nombre, fila.id]);
      if (otroEspacio) {
        const ids = await subcarpetas(conexion, fila.id, { soloActivas: false });
        await conexion.query('UPDATE nube_carpetas SET espacio_id = ? WHERE id IN (?)', [destino.id, ids]);
        await conexion.query('UPDATE nube_archivos SET espacio_id = ? WHERE carpeta_id IN (?)', [destino.id, ids]);
      }
      return { id: fila.id, espacio_id: destino.id, padre_id: padreId, nombre, anterior: fila.nombre };
    },
    (r) => ({
      accion: 'MODIFICAR',
      entidad: 'nube_carpetas',
      entidadId: r.id,
      detalle: detalleMovimiento(origen, destino, { nombre: r.nombre, ...(r.anterior !== r.nombre ? { nombre_anterior: r.anterior } : {}) })
    })
  ).then(({ anterior: _anterior, ...r }) => r);
}

// --- Papelera ----------------------------------------------------------------------------------------------------

async function eliminarArchivo(req, archivoId) {
  let archivo;
  await conAuditoria(
    req,
    async (conexion) => {
      archivo = await archivoAccesible(conexion, archivoId, req.user);
      await conexion.query(
        `UPDATE nube_archivos SET eliminado_en = UTC_TIMESTAMP(), eliminado_por_cuenta_id = ?, papelera_grupo = ?, papelera_raiz = TRUE
         WHERE id = ?`,
        [req.user.cuentaId, crypto.randomUUID(), archivo.id]
      );
    },
    () => ({ accion: 'ELIMINAR', entidad: 'nube_archivos', entidadId: archivo.id, detalle: detalleAuditoria(archivo.espacio, { nombre: archivo.nombre }) })
  );
}

/** Envía una carpeta a la papelera con todo lo que contiene (un solo grupo: se restaura junta). */
async function eliminarCarpeta(req, carpetaId) {
  let fila;
  await conAuditoria(
    req,
    async (conexion) => {
      [[fila]] = await conexion.query(
        `SELECT c.id, c.nombre, e.id AS espacio_id, e.tipo, e.cuenta_id
         FROM nube_carpetas c JOIN nube_espacios e ON e.id = c.espacio_id
         WHERE c.id = ? AND c.eliminado_en IS NULL`,
        [carpetaId]
      );
      if (!fila || (fila.tipo === 'PERSONAL' && Number(fila.cuenta_id) !== Number(req.user.cuentaId))) throw notFound('Carpeta no encontrada.');
      const grupo = crypto.randomUUID();
      const ids = await subcarpetas(conexion, fila.id, { soloActivas: true });
      await conexion.query(
        `UPDATE nube_carpetas SET eliminado_en = UTC_TIMESTAMP(), eliminado_por_cuenta_id = ?, papelera_grupo = ?, papelera_raiz = (id = ?)
         WHERE id IN (?) AND eliminado_en IS NULL`,
        [req.user.cuentaId, grupo, fila.id, ids]
      );
      await conexion.query(
        `UPDATE nube_archivos SET eliminado_en = UTC_TIMESTAMP(), eliminado_por_cuenta_id = ?, papelera_grupo = ?, papelera_raiz = FALSE
         WHERE carpeta_id IN (?) AND eliminado_en IS NULL`,
        [req.user.cuentaId, grupo, ids]
      );
    },
    () => ({ accion: 'ELIMINAR', entidad: 'nube_carpetas', entidadId: fila.id, detalle: detalleAuditoria({ tipo: fila.tipo }, { nombre: fila.nombre }) })
  );
}

const TABLA = { archivo: 'nube_archivos', carpeta: 'nube_carpetas' };
const PADRE = { archivo: 'carpeta_id', carpeta: 'padre_id' };

/** Lo que la persona envió a la papelera (sin el contenido de las carpetas, que va con ellas). */
async function papelera(user, espacioId) {
  const espacio = await espacioAccesible(db, espacioId, user);
  const [filas] = await db.query(
    `SELECT 'carpeta' AS tipo, c.id, c.nombre, c.eliminado_en, ${NOMBRE_CORTO('p')} AS eliminado_por,
            (SELECT COALESCE(SUM(a.tamano_bytes), 0) FROM nube_archivos a WHERE a.papelera_grupo = c.papelera_grupo) AS tamano_bytes,
            NULL AS mime
     FROM nube_carpetas c LEFT JOIN cuentas u ON u.id = c.eliminado_por_cuenta_id LEFT JOIN personas p ON p.id = u.persona_id
     WHERE c.espacio_id = ? AND c.papelera_raiz AND c.eliminado_en IS NOT NULL
     UNION ALL
     SELECT 'archivo', a.id, a.nombre, a.eliminado_en, ${NOMBRE_CORTO('p')}, a.tamano_bytes, a.mime
     FROM nube_archivos a LEFT JOIN cuentas u ON u.id = a.eliminado_por_cuenta_id LEFT JOIN personas p ON p.id = u.persona_id
     WHERE a.espacio_id = ? AND a.papelera_raiz AND a.eliminado_en IS NOT NULL
     ORDER BY eliminado_en DESC`,
    [espacio.id, espacio.id]
  );
  const dias = env.NUBE_PAPELERA_DIAS * 24 * 60 * 60 * 1000;
  return {
    dias: env.NUBE_PAPELERA_DIAS,
    elementos: filas.map((f) => ({
      ...f,
      tamano_bytes: Number(f.tamano_bytes),
      se_borra_el: new Date(new Date(f.eliminado_en).getTime() + dias).toISOString()
    }))
  };
}

/** Elemento de la papelera (el que la persona eliminó) al que el usuario tiene acceso. */
async function elementoPapelera(conexion, tipo, id, user) {
  if (!TABLA[tipo]) throw notFound('Elemento no encontrado.');
  const [[fila]] = await conexion.query(
    `SELECT x.id, x.nombre, x.${PADRE[tipo]} AS padre_id, x.papelera_grupo, x.espacio_id, e.tipo AS espacio_tipo, e.cuenta_id
     FROM ${TABLA[tipo]} x JOIN nube_espacios e ON e.id = x.espacio_id
     WHERE x.id = ? AND x.papelera_raiz AND x.eliminado_en IS NOT NULL`,
    [id]
  );
  if (!fila || (fila.espacio_tipo === 'PERSONAL' && Number(fila.cuenta_id) !== Number(user.cuentaId))) {
    throw notFound('Elemento no encontrado en la papelera.');
  }
  return { ...fila, espacio: { id: fila.espacio_id, tipo: fila.espacio_tipo } };
}

/**
 * Restaura un elemento y todo lo que se eliminó con él. Vuelve a su carpeta si sigue existiendo; si no, a la raíz.
 * Si mientras tanto se creó otro con el mismo nombre, se restaura como "nombre (2)".
 */
async function restaurar(req, tipo, id) {
  let fila;
  return conAuditoria(
    req,
    async (conexion) => {
      fila = await elementoPapelera(conexion, tipo, id, req.user);
      let destino = fila.padre_id;
      if (destino) {
        const [[padre]] = await conexion.query('SELECT id FROM nube_carpetas WHERE id = ? AND espacio_id = ? AND eliminado_en IS NULL', [destino, fila.espacio_id]);
        if (!padre) destino = null;
      }
      const nombre = await nombreLibre(conexion, fila.espacio_id, destino, fila.nombre);
      await conexion.query(`UPDATE ${TABLA[tipo]} SET ${PADRE[tipo]} = ?, nombre = ? WHERE id = ?`, [destino, nombre, fila.id]);
      for (const tabla of Object.values(TABLA)) {
        await conexion.query(
          `UPDATE ${tabla} SET eliminado_en = NULL, eliminado_por_cuenta_id = NULL, papelera_grupo = NULL, papelera_raiz = FALSE
           WHERE papelera_grupo = ?`,
          [fila.papelera_grupo]
        );
      }
      return { tipo, id: fila.id, espacio_id: fila.espacio_id, [PADRE[tipo]]: destino, nombre };
    },
    (r) => ({ accion: 'RESTAURAR', entidad: TABLA[tipo], entidadId: r.id, detalle: detalleAuditoria(fila.espacio, { nombre: r.nombre }) })
  );
}

/** Borra de la base todo un grupo de la papelera y devuelve los UUID cuyo contenido hay que borrar del disco. */
async function purgarGrupo(conexion, grupo) {
  const [archivos] = await conexion.query('SELECT uuid FROM nube_archivos WHERE papelera_grupo = ?', [grupo]);
  await conexion.query('DELETE FROM nube_archivos WHERE papelera_grupo = ?', [grupo]);
  const [carpetas] = await conexion.query('SELECT id FROM nube_carpetas WHERE papelera_grupo = ?', [grupo]);
  if (carpetas.length) {
    const ids = carpetas.map((c) => c.id);
    // Lo que se eliminó antes por separado dentro de estas carpetas sigue en la papelera: queda sin carpeta y, si se
    // restaura, vuelve a la raíz. Soltar también los vínculos entre las carpetas del grupo permite borrarlas en cualquier orden.
    await conexion.query('UPDATE nube_archivos SET carpeta_id = NULL WHERE carpeta_id IN (?)', [ids]);
    await conexion.query('UPDATE nube_carpetas SET padre_id = NULL WHERE padre_id IN (?)', [ids]);
    await conexion.query('DELETE FROM nube_carpetas WHERE id IN (?)', [ids]);
  }
  return archivos.map((a) => a.uuid);
}

/** El disco se libera después de confirmar la transacción: si esta falla, nada se pierde. */
async function borrarContenidos(uuids) {
  for (const uuid of uuids) await almacen.eliminarArchivo(uuid);
}

async function eliminarDefinitivo(req, tipo, id) {
  let fila;
  const uuids = await conAuditoria(
    req,
    async (conexion) => {
      await conexion.query(BLOQUEO_ESPACIO);
      fila = await elementoPapelera(conexion, tipo, id, req.user);
      return purgarGrupo(conexion, fila.papelera_grupo);
    },
    (u) => ({ accion: 'ELIMINAR_DEFINITIVO', entidad: TABLA[tipo], entidadId: fila.id, detalle: detalleAuditoria(fila.espacio, { nombre: fila.nombre, archivos: u.length }) })
  );
  await borrarContenidos(uuids);
}

async function vaciarPapelera(req, espacioId) {
  let espacio;
  const uuids = await conAuditoria(
    req,
    async (conexion) => {
      await conexion.query(BLOQUEO_ESPACIO);
      espacio = await espacioAccesible(conexion, espacioId, req.user);
      const [grupos] = await conexion.query(
        `SELECT papelera_grupo FROM nube_carpetas WHERE espacio_id = ? AND papelera_raiz AND eliminado_en IS NOT NULL
         UNION SELECT papelera_grupo FROM nube_archivos WHERE espacio_id = ? AND papelera_raiz AND eliminado_en IS NOT NULL`,
        [espacio.id, espacio.id]
      );
      const todos = [];
      for (const { papelera_grupo: grupo } of grupos) todos.push(...(await purgarGrupo(conexion, grupo)));
      return todos;
    },
    (u) => ({ accion: 'VACIAR_PAPELERA', entidad: 'nube_espacios', entidadId: espacio.id, detalle: { espacio: espacio.tipo, archivos: u.length } })
  );
  await borrarContenidos(uuids);
  return { archivos_eliminados: uuids.length };
}

// --- Búsqueda y recientes ----------------------------------------------------------------------------------------

async function buscar(user, texto) {
  const ids = await idsAccesibles(db, user);
  const patron = patronContiene(texto);
  const [[carpetas], [archivos]] = await Promise.all([
    db.query(
      `SELECT c.id, c.espacio_id, c.padre_id, c.nombre, c.updated_at FROM nube_carpetas c
       WHERE c.espacio_id IN (?) AND c.eliminado_en IS NULL AND c.nombre LIKE ? ORDER BY c.nombre LIMIT 25`,
      [ids, patron]
    ),
    db.query(
      `SELECT ${COLUMNAS_ARCHIVO} FROM nube_archivos a ${JOIN_SUBIDO_POR}
       WHERE a.espacio_id IN (?) AND a.eliminado_en IS NULL AND a.nombre LIKE ? ORDER BY a.nombre LIMIT 50`,
      [ids, patron]
    )
  ]);
  return { carpetas, archivos: archivos.map(conVistaPrevia) };
}

/** Últimos archivos subidos al compartido (para el resumen general). */
async function recientes(limite) {
  const [archivos] = await db.query(
    `SELECT ${COLUMNAS_ARCHIVO} FROM nube_archivos a ${JOIN_SUBIDO_POR}
     JOIN nube_espacios e ON e.id = a.espacio_id
     WHERE e.tipo = 'COMPARTIDO' AND a.eliminado_en IS NULL
     ORDER BY a.created_at DESC, a.id DESC LIMIT ?`,
    [limite]
  );
  return archivos.map(conVistaPrevia);
}

// --- Mantenimiento -----------------------------------------------------------------------------------------------

/** Borra lo que lleva más de NUBE_PAPELERA_DIAS en la papelera, las subidas interrumpidas y el contenido huérfano. */
async function mantenimiento() {
  const [grupos] = await db.query(
    `SELECT papelera_grupo FROM nube_carpetas WHERE papelera_raiz AND eliminado_en < UTC_TIMESTAMP() - INTERVAL ? DAY
     UNION SELECT papelera_grupo FROM nube_archivos WHERE papelera_raiz AND eliminado_en < UTC_TIMESTAMP() - INTERVAL ? DAY`,
    [env.NUBE_PAPELERA_DIAS, env.NUBE_PAPELERA_DIAS]
  );
  let archivosPurgados = 0;
  for (const { papelera_grupo: grupo } of grupos) {
    const uuids = await withTransaction(async (conexion) => {
      await conexion.query(BLOQUEO_ESPACIO);
      return purgarGrupo(conexion, grupo);
    });
    await borrarContenidos(uuids);
    archivosPurgados += uuids.length;
  }
  const temporales = await almacen.limpiarTemporales();
  const huerfanos = await almacen.limpiarHuerfanos(async (uuids) => {
    const [filas] = await db.query('SELECT uuid FROM nube_archivos WHERE uuid IN (?)', [uuids]);
    return new Set(filas.map((f) => f.uuid));
  });
  return { grupos_purgados: grupos.length, archivos_purgados: archivosPurgados, temporales, huerfanos };
}

module.exports = {
  formatoBytes,
  listarEspacios,
  almacenamiento,
  comprobarAntesDeSubir,
  contenido,
  crearCarpeta,
  subirArchivo,
  paraDescargar,
  actualizarArchivo,
  actualizarCarpeta,
  eliminarArchivo,
  eliminarCarpeta,
  papelera,
  restaurar,
  eliminarDefinitivo,
  vaciarPapelera,
  buscar,
  recientes,
  mantenimiento
};
