const env = require('./config/env');
const db = require('./config/db');
const app = require('./app');
const logger = require('./shared/logger');

const { purgarIntentosViejos } = require('./controllers/authController');
const nubeStorage = require('./services/nubeStorage');
const nubeService = require('./services/nubeService');

const server = app.listen(env.PORT, env.HOST, () => {
  logger.info('servidor iniciado', { url: `http://${env.HOST}:${env.PORT}/api`, entorno: env.NODE_ENV });
  if (!env.esProduccion) logger.info('documentación Swagger', { url: `http://localhost:${env.PORT}/api-docs` });
});

// Los intentos fallidos de inicio de sesión viejos se borran al arrancar y una vez al día.
async function purgar() {
  try {
    const borrados = await purgarIntentosViejos();
    if (borrados) logger.info('intentos de inicio de sesión viejos eliminados', { borrados });
  } catch (error) {
    logger.warn('no se pudieron purgar los intentos de inicio de sesión', { err: error });
  }
}
purgar();
setInterval(purgar, 24 * 60 * 60 * 1000).unref();

// Nube: las subidas grandes desde conexiones lentas necesitan más que los 5 minutos por petición de Node.
// Delante está el proxy (Caddy), que es quien corta las conexiones colgadas.
if (nubeStorage.habilitada()) {
  server.requestTimeout = 60 * 60 * 1000;
  logger.info('nube habilitada', { dir: env.NUBE_DIR });
}

// Nube: vacía la papelera vencida, las subidas interrumpidas y el contenido huérfano al arrancar y una vez al día.
async function mantenerNube() {
  if (!nubeStorage.habilitada()) return;
  try {
    const resultado = await nubeService.mantenimiento();
    if (Object.values(resultado).some(Boolean)) logger.info('mantenimiento de la nube', resultado);
  } catch (error) {
    logger.warn('no se pudo hacer el mantenimiento de la nube', { err: error });
  }
}
mantenerNube();
setInterval(mantenerNube, 24 * 60 * 60 * 1000).unref();

// Cierre ordenado: deja de aceptar conexiones, termina las peticiones en curso y libera el pool.
let cerrando = false;
async function apagar(senal, codigo = 0) {
  if (cerrando) return;
  cerrando = true;
  logger.info('cerrando servidor', { senal });
  const forzar = setTimeout(() => process.exit(1), 10000);
  forzar.unref();
  server.close(async () => {
    await db.end().catch(() => {});
    process.exit(codigo);
  });
}

process.on('SIGINT', () => apagar('SIGINT'));
process.on('SIGTERM', () => apagar('SIGTERM'));
process.on('unhandledRejection', (razon) => {
  logger.error('promesa rechazada sin manejar', { err: razon });
});
// Tras una excepción no capturada el estado del proceso es incierto: se registra, se cierra
// ordenadamente y se sale con error para que systemd, pm2 o Docker lo reinicien.
process.on('uncaughtException', (error) => {
  logger.error('excepción no capturada', { err: error });
  apagar('uncaughtException', 1);
});
