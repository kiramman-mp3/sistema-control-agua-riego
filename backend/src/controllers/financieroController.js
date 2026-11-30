/**
 * Rutas financieras. Validan la entrada (schemas/finanzas), delegan en finanzasService (escrituras)
 * y finanzasConsultas (lecturas), registran la auditoría y responden.
 * Toda escritura guarda su auditoría en la misma transacción: si la auditoría falla, nada se guarda.
 */
const db = require('../config/db');
const { conAuditoria } = require('../services/auditService');
const finanzas = require('../services/finanzasService');
const consultas = require('../services/finanzasConsultas');
const { personaFinancieraPermitida } = require('../shared/roles');
const { badRequest, notFound, conflict } = require('../shared/errors');
const { hoy } = require('../shared/dates');
const archivos = require('../services/documentStorage');
const s = require('../shared/schemas');
const {
  obligacionesQuery, porCedulaQuery, tarifaSchema, obligacionSchema, pagoSchema, motivoSchema, rangoFechas,
  egresosQuery, pagosQuery, egresoSchema,
  personaIdParam, generarAnualAguaSchema, resumenAnualAguaQuery
} = require('../schemas/finanzas');

/** Catálogo de conceptos con la tarifa vigente hoy. */
async function getConceptos(req, res) {
  return res.json({ status: 'OK', data: await consultas.listarConceptos(db) });
}

/** Historial de tarifas. */
async function getTarifas(req, res) {
  return res.json({ status: 'OK', data: await consultas.listarTarifas(db) });
}

/** Registrar una tarifa nueva; la anterior queda vigente hasta el día previo. */
async function createTarifa(req, res) {
  const datos = tarifaSchema.parse(req.body);
  const tarifaId = await conAuditoria(req, async (conexion) => {
    const [conceptos] = await conexion.query('SELECT id FROM conceptos_cobro WHERE id = ?', [datos.concepto_id]);
    if (!conceptos.length) throw notFound('Concepto de cobro no encontrado.');
    return finanzas.registrarTarifa(conexion, {
      conceptoId: datos.concepto_id, valor: datos.valor, vigenciaDesde: datos.vigencia_desde,
      vigenciaHasta: datos.vigencia_hasta, observacion: datos.observacion
    });
  }, (id) => ({ accion: 'CREAR', entidad: 'tarifas', entidadId: id, detalle: datos }));
  return res.status(201).json({ status: 'OK', message: 'Tarifa registrada correctamente.', tarifaId });
}

/** Cuentas por cobrar. Un usuario solo recibe las suyas. */
async function getObligaciones(req, res) {
  const filtros = obligacionesQuery.parse(req.query);
  const personaId = personaFinancieraPermitida(req.user, filtros.persona_id);
  return res.json({ status: 'OK', data: await consultas.listarObligaciones(db, { ...filtros, personaId }) });
}

/** Crear una obligación manual de un concepto de cobro vigente. */
async function createObligacionManual(req, res) {
  const datos = obligacionSchema.parse(req.body);
  const obligacionId = await conAuditoria(req, (conexion) => finanzas.crearObligacionManual(conexion, datos), (id) => ({
    accion: 'CREAR', entidad: 'obligaciones', entidadId: id,
    detalle: { persona_id: datos.persona_id, concepto_id: datos.concepto_id, valor: datos.valor }
  }));
  return res.status(201).json({ status: 'OK', message: 'Obligación creada exitosamente.', obligacionId });
}

/** Anular una obligación pendiente. */
async function anularObligacion(req, res) {
  const { id } = s.idParam.parse(req.params);
  const { motivo } = motivoSchema.parse(req.body);
  await conAuditoria(req, (conexion) => finanzas.anularObligacion(conexion, { obligacionId: id, motivo, cuentaId: req.user.cuentaId }),
    { accion: 'ANULAR', entidad: 'obligaciones', entidadId: id, detalle: { motivo } });
  return res.json({ status: 'OK', message: 'Obligación anulada correctamente.' });
}

/** Datos comunes de un cobro (pago general o anual) a partir del cuerpo validado. */
function datosDePago(req, datos) {
  return {
    personaId: datos.persona_id,
    obligacionesIds: datos.obligacionesIds,
    metodo: datos.metodo,
    referencia: datos.referencia,
    observacion: datos.observacion ?? datos.observaciones ?? null,
    cuentaId: req.user.cuentaId
  };
}

/**
 * Registrar el pago completo de obligaciones pendientes (sin pagos parciales).
 * El comprobante bancario es obligatorio y llega en la misma petición (multipart): si el pago falla, el archivo se borra.
 */
async function registrarPago(req, res) {
  const datos = pagoSchema.parse(cuerpoDePagoAnual(req.body));
  if (!req.file) throw badRequest('Adjunte el comprobante bancario antes de registrar el pago.');
  const comprobante = await archivos.guardarDocumento(req.file.buffer, 'pago_comprobante');
  let resultado;
  try {
    resultado = await conAuditoria(req, (conexion) => finanzas.registrarPago(conexion, { ...datosDePago(req, datos), comprobanteUrl: comprobante.url }), (r) => ({
      accion: 'PAGO', entidad: 'pagos', entidadId: r.pagoId,
      detalle: { persona_id: datos.persona_id, valorTotal: r.valorTotal, obligacionesIds: datos.obligacionesIds, metodo: datos.metodo, comprobanteBancario: true }
    }));
  } catch (error) {
    await archivos.eliminarDocumento(comprobante.url);
    throw error;
  }
  return res.status(201).json({ status: 'OK', message: 'Pago registrado exitosamente.', ...resultado });
}

/** Pagos registrados. Un usuario solo recibe los suyos. */
async function getPagos(req, res) {
  const filtros = pagosQuery.parse(req.query);
  const personaId = personaFinancieraPermitida(req.user, filtros.persona_id);
  return res.json({ status: 'OK', data: await consultas.listarPagos(db, { ...filtros, personaId }) });
}

/** Detalle de un pago (para reimprimir el comprobante). */
async function getPagoById(req, res) {
  const { id } = s.idParam.parse(req.params);
  const pago = await consultas.detallePago(db, id);
  if (!pago || personaFinancieraPermitida(req.user, pago.persona_id) !== pago.persona_id) throw notFound('Pago no encontrado.');
  return res.json({ status: 'OK', data: pago });
}

/** Anular un pago y devolver sus obligaciones a PENDIENTE. */
async function anularPago(req, res) {
  const { id } = s.idParam.parse(req.params);
  const { motivo } = motivoSchema.parse(req.body);
  await conAuditoria(req, (conexion) => finanzas.anularPago(conexion, { pagoId: id, motivo, cuentaId: req.user.cuentaId }),
    ({ pago, obligaciones }) => ({ accion: 'ANULAR', entidad: 'pagos', entidadId: id, detalle: { motivo, valorTotal: pago.valor_total, obligaciones } }));
  return res.json({ status: 'OK', message: 'Pago anulado y obligaciones devueltas a estado PENDIENTE.' });
}

async function getEgresos(req, res) {
  return res.json({ status: 'OK', data: await consultas.listarEgresos(db, egresosQuery.parse(req.query)) });
}

/**
 * Registrar un egreso. La evidencia (factura, imagen o PDF) es obligatoria y llega en la misma petición
 * (multipart, campo `archivo`): si el egreso no se guarda, el archivo se borra.
 */
async function createEgreso(req, res) {
  const datos = egresoSchema.parse(req.body);
  if (!req.file) throw badRequest('Adjunte la evidencia del egreso (factura, imagen o PDF).');
  const evidencia = await archivos.guardarDocumento(req.file.buffer, 'egreso_evidencia');
  let egresoId;
  try {
    egresoId = await conAuditoria(req, (conexion) => finanzas.registrarEgreso(conexion, datos, req.user.cuentaId, evidencia.url), (id) => ({
      accion: 'CREAR', entidad: 'egresos', entidadId: id,
      detalle: { concepto: datos.concepto, valor: datos.valor, numero_factura: datos.numero_factura, evidencia: true }
    }));
  } catch (error) {
    await archivos.eliminarDocumento(evidencia.url);
    throw error;
  }
  return res.status(201).json({ status: 'OK', message: 'Egreso registrado exitosamente.', egresoId });
}

/** Adjuntar o reemplazar la evidencia de un egreso vigente (por ejemplo, los registrados antes de que fuera obligatoria). */
async function subirEvidenciaEgreso(req, res) {
  const { id } = s.idParam.parse(req.params);
  if (!req.file) throw badRequest('Adjunte la evidencia del egreso (factura, imagen o PDF).');
  const nueva = await archivos.guardarDocumento(req.file.buffer, 'egreso_evidencia');
  let anterior;
  try {
    await conAuditoria(req, async (conexion) => {
      const [[egreso]] = await conexion.query('SELECT estado, archivo_factura FROM egresos WHERE id = ? FOR UPDATE', [id]);
      if (!egreso) throw notFound('Egreso no encontrado.');
      if (egreso.estado !== 'VIGENTE') throw conflict('No se puede modificar la evidencia de un egreso anulado.');
      anterior = egreso.archivo_factura;
      await conexion.query('UPDATE egresos SET archivo_factura = ? WHERE id = ?', [nueva.url, id]);
    }, { accion: 'MODIFICAR', entidad: 'egresos', entidadId: id, detalle: { evidencia: true, reemplazada: false } });
  } catch (error) {
    await archivos.eliminarDocumento(nueva.url);
    throw error;
  }
  if (anterior) await archivos.eliminarDocumento(anterior);
  return res.json({ status: 'OK', message: 'Evidencia del egreso guardada.' });
}

/** Descargar la evidencia de un egreso (solo tesorería). */
async function descargarEvidenciaEgreso(req, res) {
  const { id } = s.idParam.parse(req.params);
  const [[egreso]] = await db.query('SELECT archivo_factura FROM egresos WHERE id = ?', [id]);
  const nombre = archivos.nombreDesdeUrl(egreso?.archivo_factura);
  const ruta = archivos.rutaSegura(nombre);
  if (!ruta) throw notFound('Este egreso no tiene evidencia adjunta.');
  res.set({
    'Content-Type': archivos.mimeDe(nombre),
    'Content-Disposition': `inline; filename="Egreso_${id}.${nombre.split('.').pop()}"`,
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  return res.sendFile(ruta, (error) => {
    if (error && !res.headersSent) res.status(404).json({ status: 'ERROR', message: 'Archivo no encontrado.' });
  });
}

async function anularEgreso(req, res) {
  const { id } = s.idParam.parse(req.params);
  const { motivo } = motivoSchema.parse(req.body);
  await conAuditoria(
    req,
    (conexion) => finanzas.anularEgreso(conexion, { egresoId: id, motivo, cuentaId: req.user.cuentaId }),
    ({ egreso }) => ({ accion: 'ANULAR', entidad: 'egresos', entidadId: id, detalle: { motivo, valor: egreso.valor, concepto: egreso.concepto } })
  );
  return res.json({ status: 'OK', message: 'Egreso anulado exitosamente.' });
}

/** Balance del período: ingresos, egresos, cartera, resumen mensual y cartera por concepto. */
async function getBalanceReport(req, res) {
  const reporte = await consultas.balance(db, rangoFechas.parse(req.query));
  return res.json({ status: 'OK', ...reporte });
}

/** Historial anual: ingresos, egresos y balance por año y por mes. */
async function getHistorialAnual(req, res) {
  return res.json({ status: 'OK', data: await consultas.historialAnual(db) });
}

/** Multas y otros cobros de un usuario, buscado por cédula (el agua se cobra aparte, una vez al año). */
async function getObligacionesMultas(req, res) {
  const filtros = porCedulaQuery.parse(req.query);
  return res.json({ status: 'OK', data: await consultas.obligacionesPorCedula(db, filtros) });
}

/**
 * Emitir (o simular) la obligación del pago anual de agua de un año para los usuarios activos con lote.
 * No se emiten años futuros: la obligación de un año se genera cuando ese año ya empezó.
 */
async function generarObligacionesAnualesAgua(req, res) {
  const { anio, valor_hectarea: valorHectarea, simular } = generarAnualAguaSchema.parse(req.body);
  if (anio > Number(hoy().slice(0, 4))) throw badRequest('No se pueden emitir obligaciones de años futuros.');

  const resultado = await conAuditoria(req, (conexion) => finanzas.generarObligacionesAnualesAgua(conexion, { anio, valorHectarea, simular }),
    (r) => (simular || !r.generadas ? null : {
      accion: 'CREAR', entidad: 'obligacion_anual_agua',
      detalle: { anio, valorHectarea: r.valorHectarea, hectareas: r.hectareas, generadas: r.generadas, existentes: r.existentes, total: r.total }
    }));
  const message = simular
    ? `Se emitirían ${resultado.generadas} obligaciones por ${resultado.hectareas} ha a $${resultado.valorHectarea.toFixed(2)} por hectárea (total $${resultado.total.toFixed(2)}).`
    : `Se generaron ${resultado.generadas} obligaciones del ${anio}; ${resultado.existentes} ya existían.`;
  return res.status(simular ? 200 : 201).json({ status: 'OK', message, data: resultado });
}

/** Estado del pago anual de agua de un año (por defecto, el actual). */
async function getResumenAnualAgua(req, res) {
  const { anio } = resumenAnualAguaQuery.parse(req.query);
  const data = await finanzas.resumenAnualAgua(db, anio ?? Number(hoy().slice(0, 4)));
  return res.json({ status: 'OK', data });
}

/** Obligaciones anuales de agua pendientes de un usuario. */
async function getObligacionesAnualesAgua(req, res) {
  const { personaId } = personaIdParam.parse(req.params);
  return res.json({ status: 'OK', data: await finanzas.obligacionesAnualesPendientes(db, personaId) });
}

/** Pagos anuales de agua. Un usuario solo recibe los suyos. */
async function getPagosAnualesAgua(req, res) {
  const filtros = pagosQuery.parse(req.query);
  const personaId = personaFinancieraPermitida(req.user, filtros.persona_id);
  return res.json({ status: 'OK', data: await consultas.listarPagosAnuales(db, { ...filtros, personaId }) });
}

/** Detalle de un pago anual de agua (para reimprimir el comprobante): su dueño o la directiva. */
async function getPagoAnualAguaById(req, res) {
  const { id } = s.idParam.parse(req.params);
  const pago = await consultas.detallePagoAnual(db, id);
  if (!pago || personaFinancieraPermitida(req.user, pago.persona_id) !== pago.persona_id) throw notFound('Pago anual de agua no encontrado.');
  return res.json({ status: 'OK', data: pago });
}

/** Anular un pago anual de agua y devolver sus obligaciones a PENDIENTE. */
async function anularPagoAnualAgua(req, res) {
  const { id } = s.idParam.parse(req.params);
  const { motivo } = motivoSchema.parse(req.body);
  await conAuditoria(req, (conexion) => finanzas.anularPagoAnualAgua(conexion, { pagoId: id, motivo, cuentaId: req.user.cuentaId }),
    ({ pago, obligaciones }) => ({ accion: 'ANULAR', entidad: 'pago_anual_agua', entidadId: id, detalle: { motivo, valorTotal: pago.valor_total, obligaciones } }));
  return res.json({ status: 'OK', message: 'Pago anual anulado y obligaciones devueltas a estado PENDIENTE.' });
}

/** Anular una obligación anual de agua pendiente (exoneración). */
async function anularObligacionAnualAgua(req, res) {
  const { id } = s.idParam.parse(req.params);
  const { motivo } = motivoSchema.parse(req.body);
  await conAuditoria(req, (conexion) => finanzas.anularObligacionAnualAgua(conexion, { obligacionId: id, motivo, cuentaId: req.user.cuentaId }),
    { accion: 'ANULAR', entidad: 'obligacion_anual_agua', entidadId: id, detalle: { motivo } });
  return res.json({ status: 'OK', message: 'Obligación anual anulada correctamente.' });
}

/** En multipart la lista de obligaciones viaja como texto JSON. */
function cuerpoDePagoAnual(body) {
  if (typeof body?.obligacionesIds !== 'string') return body;
  try {
    return { ...body, obligacionesIds: JSON.parse(body.obligacionesIds) };
  } catch {
    return body;
  }
}

/**
 * Registrar el pago de obligaciones anuales de agua pendientes.
 * El comprobante bancario es obligatorio y llega en la misma petición: si el pago falla, el archivo se borra.
 */
async function registrarPagoAnualAgua(req, res) {
  const datos = pagoSchema.parse(cuerpoDePagoAnual(req.body));
  if (!req.file) throw badRequest('Adjunte el comprobante bancario antes de registrar el pago.');
  const comprobante = await archivos.guardarDocumento(req.file.buffer, 'pago_comprobante');
  let resultado;
  try {
    resultado = await conAuditoria(req, (conexion) => finanzas.registrarPagoAnualAgua(conexion, { ...datosDePago(req, datos), comprobanteUrl: comprobante.url }), (r) => ({
      accion: 'PAGO', entidad: 'pago_anual_agua', entidadId: r.pagoId,
      detalle: { persona_id: datos.persona_id, valorTotal: r.valorTotal, obligacionesIds: datos.obligacionesIds, metodo: datos.metodo, comprobanteBancario: true }
    }));
  } catch (error) {
    await archivos.eliminarDocumento(comprobante.url);
    throw error;
  }
  return res.status(201).json({ status: 'OK', message: 'Pago anual de agua registrado exitosamente.', ...resultado });
}

module.exports = {
  getConceptos,
  getTarifas,
  createTarifa,
  getObligaciones,
  createObligacionManual,
  anularObligacion,
  registrarPago,
  anularPago,
  getPagos,
  getPagoById,
  getEgresos,
  createEgreso,
  subirEvidenciaEgreso,
  descargarEvidenciaEgreso,
  anularEgreso,
  getBalanceReport,
  getHistorialAnual,
  getObligacionesMultas,
  generarObligacionesAnualesAgua,
  getResumenAnualAgua,
  getObligacionesAnualesAgua,
  registrarPagoAnualAgua,
  getPagosAnualesAgua,
  getPagoAnualAguaById,
  anularPagoAnualAgua,
  anularObligacionAnualAgua
};
