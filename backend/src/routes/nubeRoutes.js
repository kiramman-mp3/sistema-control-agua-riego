const express = require('express');
const { rateLimit } = require('express-rate-limit');
const nubeController = require('../controllers/nubeController');
const { soloAdmin } = require('../middlewares/authMiddleware');
const env = require('../config/env');

const router = express.Router();

// Toda la nube es de la directiva (ADMIN y TESORERO). Los permisos por espacio se comprueban en el servicio.
router.use(...soloAdmin);

/** Límite de subidas por cuenta: frena un script o un error que suba sin parar. */
const limiteSubidas = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: env.esTest ? 10000 : 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => `cuenta:${req.user.cuentaId}`,
  message: { status: 'ERROR', message: 'Demasiadas subidas en la última hora. Intente más tarde.' }
});

/**
 * @openapi
 * /nube/estado:
 *   get: { tags: [Nube], summary: Indica si la nube está habilitada en este servidor (directiva), security: [{ bearerAuth: [] }] }
 * /nube/almacenamiento:
 *   get: { tags: [Nube], summary: Capacidad total, espacio usado y desglose por persona, security: [{ bearerAuth: [] }] }
 * /nube/espacios:
 *   get: { tags: [Nube], summary: El espacio compartido y el personal de quien consulta, security: [{ bearerAuth: [] }] }
 * /nube/espacios/{espacioId}/contenido:
 *   get:
 *     tags: [Nube]
 *     summary: Carpetas y archivos de una carpeta (sin `carpeta`, la raíz) con las migas de pan
 *     parameters:
 *       - { in: query, name: carpeta, schema: { type: integer } }
 *     security: [{ bearerAuth: [] }]
 * /nube/espacios/{espacioId}/carpetas:
 *   post: { tags: [Nube], summary: Crear una carpeta (nombre, padre_id), security: [{ bearerAuth: [] }] }
 * /nube/espacios/{espacioId}/archivos:
 *   post:
 *     tags: [Nube]
 *     summary: Subir un archivo (multipart, campo `archivo`). Si el nombre existe se guarda como "nombre (2)"
 *     parameters:
 *       - { in: query, name: carpeta, schema: { type: integer } }
 *     security: [{ bearerAuth: [] }]
 * /nube/espacios/{espacioId}/papelera:
 *   get: { tags: [Nube], summary: Elementos en la papelera del espacio, security: [{ bearerAuth: [] }] }
 *   delete: { tags: [Nube], summary: Vaciar la papelera del espacio (definitivo), security: [{ bearerAuth: [] }] }
 * /nube/carpetas/{id}:
 *   patch: { tags: [Nube], summary: Renombrar o mover una carpeta (nombre, padre_id, espacio_id), security: [{ bearerAuth: [] }] }
 *   delete: { tags: [Nube], summary: Enviar una carpeta con su contenido a la papelera, security: [{ bearerAuth: [] }] }
 * /nube/archivos/{id}:
 *   patch: { tags: [Nube], summary: Renombrar o mover un archivo (nombre, carpeta_id, espacio_id), security: [{ bearerAuth: [] }] }
 *   delete: { tags: [Nube], summary: Enviar un archivo a la papelera, security: [{ bearerAuth: [] }] }
 * /nube/archivos/{id}/descargar:
 *   get: { tags: [Nube], summary: Descargar un archivo, security: [{ bearerAuth: [] }] }
 * /nube/archivos/{id}/vista:
 *   get: { tags: [Nube], summary: Ver un PDF o una imagen en el navegador, security: [{ bearerAuth: [] }] }
 * /nube/papelera/{tipo}/{id}/restaurar:
 *   post: { tags: [Nube], summary: Restaurar un archivo o carpeta (tipo archivo|carpeta), security: [{ bearerAuth: [] }] }
 * /nube/papelera/{tipo}/{id}:
 *   delete: { tags: [Nube], summary: Eliminar definitivamente un elemento de la papelera, security: [{ bearerAuth: [] }] }
 * /nube/buscar:
 *   get: { tags: [Nube], summary: Buscar por nombre en el compartido y en el espacio propio, security: [{ bearerAuth: [] }] }
 * /nube/recientes:
 *   get: { tags: [Nube], summary: Últimos archivos subidos al compartido, security: [{ bearerAuth: [] }] }
 */
router.get('/estado', nubeController.estado);

router.use(nubeController.exigirNube);
router.get('/almacenamiento', nubeController.almacenamiento);
router.get('/espacios', nubeController.espacios);
router.get('/espacios/:espacioId/contenido', nubeController.contenido);
router.post('/espacios/:espacioId/carpetas', nubeController.crearCarpeta);
router.post('/espacios/:espacioId/archivos', limiteSubidas, ...nubeController.subirArchivo);
router.get('/espacios/:espacioId/papelera', nubeController.papelera);
router.delete('/espacios/:espacioId/papelera', nubeController.vaciarPapelera);
router.patch('/carpetas/:id', nubeController.actualizarCarpeta);
router.delete('/carpetas/:id', nubeController.eliminarCarpeta);
router.get('/archivos/:id/descargar', nubeController.descargar);
router.get('/archivos/:id/vista', nubeController.vista);
router.patch('/archivos/:id', nubeController.actualizarArchivo);
router.delete('/archivos/:id', nubeController.eliminarArchivo);
router.post('/papelera/:tipo/:id/restaurar', nubeController.restaurar);
router.delete('/papelera/:tipo/:id', nubeController.eliminarDefinitivo);
router.get('/buscar', nubeController.buscar);
router.get('/recientes', nubeController.recientes);

module.exports = router;
