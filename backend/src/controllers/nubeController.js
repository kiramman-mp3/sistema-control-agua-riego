const multer = require('multer');
const env = require('../config/env');
const nube = require('../services/nubeService');
const almacen = require('../services/nubeStorage');
const { HttpError, badRequest } = require('../shared/errors');
const s = require('../shared/schemas');
const { z } = s;

const idOpcional = z.preprocess((v) => (v === '' || v === 'null' ? null : v), s.id.nullable().optional());
const espacioParam = z.object({ espacioId: s.id });
const carpetaQuery = z.object({ carpeta: idOpcional });
const papeleraParam = z.object({ tipo: z.enum(['archivo', 'carpeta']), id: s.id });

const crearCarpetaSchema = z.object({
  nombre: z.string({ error: 'El nombre de la carpeta es obligatorio.' }),
  padre_id: idOpcional
});

const cambiosArchivoSchema = z
  .object({
    nombre: z.string().optional(),
    carpeta_id: idOpcional,
    espacio_id: s.id.optional()
  })
  .refine((c) => c.nombre !== undefined || c.carpeta_id !== undefined || c.espacio_id !== undefined, 'Indique el nuevo nombre o el destino.');

const cambiosCarpetaSchema = z
  .object({
    nombre: z.string().optional(),
    padre_id: idOpcional,
    espacio_id: s.id.optional()
  })
  .refine((c) => c.nombre !== undefined || c.padre_id !== undefined || c.espacio_id !== undefined, 'Indique el nuevo nombre o el destino.');

const buscarSchema = z.object({ q: z.string().trim().min(2, 'Escriba al menos 2 letras para buscar.').max(100) });
const recientesSchema = z.object({ limite: z.coerce.number().int().min(1).max(20).default(5) });

/** Sin NUBE_DIR la nube está apagada: todo responde 503 salvo /estado. */
function exigirNube(req, res, next) {
  if (!almacen.habilitada()) return next(new HttpError(503, 'La nube no está habilitada en este servidor.'));
  next();
}

function estado(req, res) {
  res.json({ habilitada: almacen.habilitada() });
}

async function almacenamiento(req, res) {
  res.json(await nube.almacenamiento(req.user));
}

async function espacios(req, res) {
  res.json(await nube.listarEspacios(req.user));
}

async function contenido(req, res) {
  const { espacioId } = espacioParam.parse(req.params);
  const { carpeta } = carpetaQuery.parse(req.query);
  res.json(await nube.contenido(req.user, espacioId, carpeta ?? null));
}

async function crearCarpeta(req, res) {
  const { espacioId } = espacioParam.parse(req.params);
  const datos = crearCarpetaSchema.parse(req.body ?? {});
  res.status(201).json(await nube.crearCarpeta(req, espacioId, { nombre: datos.nombre, padre_id: datos.padre_id ?? null }));
}

async function actualizarCarpeta(req, res) {
  const { id } = s.idParam.parse(req.params);
  res.json(await nube.actualizarCarpeta(req, id, cambiosCarpetaSchema.parse(req.body ?? {})));
}

async function eliminarCarpeta(req, res) {
  const { id } = s.idParam.parse(req.params);
  await nube.eliminarCarpeta(req, id);
  res.status(204).end();
}

// --- Subida ------------------------------------------------------------------------------------------------------

const recibir = multer({
  storage: new almacen.AlmacenTemporal(),
  // Nombres con tildes y eñes: los navegadores los envían en UTF-8.
  defParamCharset: 'utf8',
  limits: { fileSize: env.NUBE_MAX_ARCHIVO_MB * almacen.MB, files: 1, fields: 5, parts: 6 }
}).single('archivo');

/**
 * Antes de aceptar el cuerpo: valida el destino y el tamaño anunciado, para no recibir 1 GB que luego se rechaza.
 * Luego recibe el archivo en flujo (multer) y lo registra.
 */
const subirArchivo = [
  async (req, res, next) => {
    const { espacioId } = espacioParam.parse(req.params);
    const { carpeta } = carpetaQuery.parse(req.query);
    req.nubeDestino = { espacioId, carpetaId: carpeta ?? null };
    await nube.comprobarAntesDeSubir(req.headers['content-length']);
    next();
  },
  recibir,
  async (req, res) => {
    if (!req.file) throw badRequest('Debe adjuntar un archivo en el campo "archivo".');
    const { espacioId, carpetaId } = req.nubeDestino;
    res.status(201).json(await nube.subirArchivo(req, espacioId, carpetaId, req.file));
  }
];

// --- Descarga ----------------------------------------------------------------------------------------------------

function enviar(res, { ruta, nombre, mime }, disposicion) {
  const enLinea = disposicion === 'inline';
  res.set({
    'Content-Type': enLinea ? almacen.mimeParaVista(mime) : mime,
    'Content-Disposition': `${disposicion}; filename="${nombre.replace(/[^\x20-\x7e]|"/g, '_')}"; filename*=UTF-8''${encodeURIComponent(nombre)}`,
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  // Imágenes, videos, audios y textos se abren en un documento aislado: aunque trajeran algo raro, no corre nada.
  // El PDF queda fuera porque el visor de PDF del navegador no funciona dentro de un documento aislado.
  if (enLinea && mime !== 'application/pdf') {
    res.set('Content-Security-Policy', "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; sandbox");
  }
  res.sendFile(ruta, { dotfiles: 'deny' }, (error) => {
    if (error && !res.headersSent) res.status(404).json({ status: 'ERROR', message: 'Archivo no encontrado.' });
  });
}

async function descargar(req, res) {
  const { id } = s.idParam.parse(req.params);
  enviar(res, await nube.paraDescargar(req, id), 'attachment');
}

async function vista(req, res) {
  const { id } = s.idParam.parse(req.params);
  enviar(res, await nube.paraDescargar(req, id, { vista: true }), 'inline');
}

async function actualizarArchivo(req, res) {
  const { id } = s.idParam.parse(req.params);
  res.json(await nube.actualizarArchivo(req, id, cambiosArchivoSchema.parse(req.body ?? {})));
}

async function eliminarArchivo(req, res) {
  const { id } = s.idParam.parse(req.params);
  await nube.eliminarArchivo(req, id);
  res.status(204).end();
}

// --- Papelera ----------------------------------------------------------------------------------------------------

async function papelera(req, res) {
  const { espacioId } = espacioParam.parse(req.params);
  res.json(await nube.papelera(req.user, espacioId));
}

async function restaurar(req, res) {
  const { tipo, id } = papeleraParam.parse(req.params);
  res.json(await nube.restaurar(req, tipo, id));
}

async function eliminarDefinitivo(req, res) {
  const { tipo, id } = papeleraParam.parse(req.params);
  await nube.eliminarDefinitivo(req, tipo, id);
  res.status(204).end();
}

async function vaciarPapelera(req, res) {
  const { espacioId } = espacioParam.parse(req.params);
  res.json(await nube.vaciarPapelera(req, espacioId));
}

async function buscar(req, res) {
  const { q } = buscarSchema.parse(req.query);
  res.json(await nube.buscar(req.user, q));
}

async function recientes(req, res) {
  const { limite } = recientesSchema.parse(req.query);
  res.json(await nube.recientes(limite));
}

module.exports = {
  exigirNube,
  estado,
  almacenamiento,
  espacios,
  contenido,
  crearCarpeta,
  actualizarCarpeta,
  eliminarCarpeta,
  subirArchivo,
  descargar,
  vista,
  actualizarArchivo,
  eliminarArchivo,
  papelera,
  restaurar,
  eliminarDefinitivo,
  vaciarPapelera,
  buscar,
  recientes
};
