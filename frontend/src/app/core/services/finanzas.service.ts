import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  BalanceRespuesta,
  UsuarioBusqueda,
  ConceptoCobro,
  Deudores,
  Egreso,
  GuardarHistorico,
  HistorialAnual,
  HistoricoUsuario,
  IngresoPrevio,
  NuevoIngresoPrevio,
  NuevaTarifa,
  NuevoEgreso,
  NuevoPago,
  ObligacionItem,
  Pago,
  PagoDetalle,
  PagoRegistrado,
  Respuesta,
  ResultadoObligacionesAnuales,
  ResumenAnualAgua,
  Tarifa,
  ObligacionAnualAgua,
  PagoAnual,
  PagoAnualDetalle,
  Recibo,
  TipoRecibo,
  ordenarRecibos,
  reciboDePago,
  reciboDePagoAnual,
} from '../models/finanzas';
import { Comprobante, comprobanteDePago, comprobanteDePagoAnual } from './comprobante-pdf.service';

/**
 * Filtros de los listados de pagos. Sin `persona_id`, la directiva recibe los de toda la Junta;
 * una pantalla personal (Mi cuenta) debe enviarlo para ver solo los suyos.
 */
export interface FiltrosPagos {
  desde?: string;
  hasta?: string;
  estado?: Pago['estado'];
  persona_id?: number;
}

/** Parámetros de consulta sin valores vacíos. */
function parametros(valores: object): HttpParams {
  let params = new HttpParams();
  for (const [clave, valor] of Object.entries(valores)) {
    if (valor !== null && valor !== undefined && valor !== '')
      params = params.set(clave, String(valor));
  }
  return params;
}

/** Cliente tipado del módulo financiero: cobros, pagos, egresos, tarifas y pago anual de agua. */
@Injectable({ providedIn: 'root' })
export class FinanzasService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/financiero`;

  /** Búsqueda de usuarios en el servidor (como máximo `limite` resultados). */
  buscarUsuarios(termino: string, limite = 8): Observable<Respuesta<UsuarioBusqueda[]>> {
    return this.http.get<Respuesta<UsuarioBusqueda[]>>(`${environment.apiUrl}/personas`, {
      params: parametros({ busqueda: termino.trim(), page: 1, limit: limite }),
    });
  }

  getBalance(desde?: string, hasta?: string): Observable<BalanceRespuesta> {
    return this.http.get<BalanceRespuesta>(`${this.url}/balance`, {
      params: parametros({ desde, hasta }),
    });
  }

  /** Ingresos, egresos y balance por año y mes, calculados en el backend. */
  getHistorialAnual(): Observable<Respuesta<HistorialAnual>> {
    return this.http.get<Respuesta<HistorialAnual>>(`${this.url}/historial`);
  }

  getObligaciones(filtros: {
    persona_id?: number;
    estado?: ObligacionItem['estado'];
    anio?: number;
  }): Observable<Respuesta<ObligacionItem[]>> {
    return this.http.get<Respuesta<ObligacionItem[]>>(`${this.url}/obligaciones`, {
      params: parametros(filtros),
    });
  }

  /** Registra el pago de multas y otros rubros (solo transferencia o depósito) con su comprobante bancario. */
  registrarPago(pago: NuevoPago, comprobante: File): Observable<PagoRegistrado> {
    return this.http.post<PagoRegistrado>(`${this.url}/pagos`, this.datosDePago(pago, comprobante));
  }

  private datosDePago(payload: NuevoPago, comprobante: File): FormData {
    const datos = new FormData();
    datos.append('persona_id', String(payload.persona_id));
    datos.append('obligacionesIds', JSON.stringify(payload.obligacionesIds));
    datos.append('metodo', payload.metodo);
    datos.append('referencia', payload.referencia ?? '');
    if (payload.observacion) datos.append('observacion', payload.observacion);
    datos.append('archivo', comprobante);
    return datos;
  }

  private rutaComprobante(tipo: TipoRecibo, id: number): string {
    return `${this.url}/${tipo === 'AGUA' ? 'agua-anual/pagos' : 'pagos'}/${id}/comprobante`;
  }

  subirComprobante(
    id: number,
    archivo: File,
    tipo: TipoRecibo = 'GENERAL',
  ): Observable<Respuesta<unknown>> {
    const datos = new FormData();
    datos.append('archivo', archivo);
    return this.http.post<Respuesta<unknown>>(this.rutaComprobante(tipo, id), datos);
  }

  descargarComprobante(id: number, tipo: TipoRecibo = 'GENERAL'): Observable<Blob> {
    return this.http.get(this.rutaComprobante(tipo, id), { responseType: 'blob' });
  }

  getPagos(filtros: FiltrosPagos = {}): Observable<Respuesta<Pago[]>> {
    return this.http.get<Respuesta<Pago[]>>(`${this.url}/pagos`, { params: parametros(filtros) });
  }

  getPago(id: number): Observable<Respuesta<PagoDetalle>> {
    return this.http.get<Respuesta<PagoDetalle>>(`${this.url}/pagos/${id}`);
  }

  anularPago(id: number, motivo: string): Observable<Respuesta<unknown>> {
    return this.http.post<Respuesta<unknown>>(`${this.url}/pagos/${id}/anular`, { motivo });
  }

  getEgresos(filtros: { desde?: string; hasta?: string } = {}): Observable<Respuesta<Egreso[]>> {
    return this.http.get<Respuesta<Egreso[]>>(`${this.url}/egresos`, {
      params: parametros(filtros),
    });
  }

  /** Registra un egreso con su evidencia (factura, imagen o PDF), que es obligatoria. */
  registrarEgreso(
    egreso: NuevoEgreso,
    evidencia: File,
  ): Observable<Respuesta<unknown> & { egresoId: number }> {
    const datos = new FormData();
    datos.append('fecha', egreso.fecha);
    datos.append('concepto', egreso.concepto);
    datos.append('valor', String(egreso.valor));
    if (egreso.proveedor) datos.append('proveedor', egreso.proveedor);
    if (egreso.ruc_proveedor) datos.append('ruc_proveedor', egreso.ruc_proveedor);
    if (egreso.numero_factura) datos.append('numero_factura', egreso.numero_factura);
    if (egreso.descripcion) datos.append('descripcion', egreso.descripcion);
    datos.append('archivo', evidencia);
    return this.http.post<Respuesta<unknown> & { egresoId: number }>(`${this.url}/egresos`, datos);
  }

  /** Adjunta o reemplaza la evidencia de un egreso (por ejemplo, de los registrados antes de que fuera obligatoria). */
  subirEvidenciaEgreso(id: number, archivo: File): Observable<Respuesta<unknown>> {
    const datos = new FormData();
    datos.append('archivo', archivo);
    return this.http.post<Respuesta<unknown>>(`${this.url}/egresos/${id}/evidencia`, datos);
  }

  descargarEvidenciaEgreso(id: number): Observable<Blob> {
    return this.http.get(`${this.url}/egresos/${id}/evidencia`, { responseType: 'blob' });
  }

  anularEgreso(id: number, motivo: string): Observable<Respuesta<unknown>> {
    return this.http.post<Respuesta<unknown>>(`${this.url}/egresos/${id}/anular`, { motivo });
  }

  getConceptos(): Observable<Respuesta<ConceptoCobro[]>> {
    return this.http.get<Respuesta<ConceptoCobro[]>>(`${this.url}/conceptos`);
  }

  getTarifas(): Observable<Respuesta<Tarifa[]>> {
    return this.http.get<Respuesta<Tarifa[]>>(`${this.url}/tarifas`);
  }

  registrarTarifa(tarifa: NuevaTarifa): Observable<Respuesta<unknown> & { tarifaId: number }> {
    return this.http.post<Respuesta<unknown> & { tarifaId: number }>(`${this.url}/tarifas`, tarifa);
  }

  /** Obligaciones anuales de agua emitidas, cobradas y pendientes de un año. */
  getResumenAnualAgua(anio: number): Observable<Respuesta<ResumenAnualAgua>> {
    return this.http.get<Respuesta<ResumenAnualAgua>>(`${this.url}/agua-anual/resumen`, {
      params: parametros({ anio }),
    });
  }

  /** Obligaciones anuales de agua pendientes de un usuario, de la más antigua a la más reciente. */
  getObligacionesAnualesAgua(personaId: number): Observable<Respuesta<ObligacionAnualAgua[]>> {
    return this.http.get<Respuesta<ObligacionAnualAgua[]>>(
      `${this.url}/agua-anual/obligaciones/${personaId}`,
    );
  }

  /** Pagos anuales de agua; un usuario recibe solo los suyos. */
  getPagosAnualesAgua(filtros: FiltrosPagos = {}): Observable<Respuesta<PagoAnual[]>> {
    return this.http.get<Respuesta<PagoAnual[]>>(`${this.url}/agua-anual/pagos`, {
      params: parametros(filtros),
    });
  }

  getPagoAnualAgua(id: number): Observable<Respuesta<PagoAnualDetalle>> {
    return this.http.get<Respuesta<PagoAnualDetalle>>(`${this.url}/agua-anual/pagos/${id}`);
  }

  anularPagoAnualAgua(id: number, motivo: string): Observable<Respuesta<unknown>> {
    return this.http.post<Respuesta<unknown>>(`${this.url}/agua-anual/pagos/${id}/anular`, {
      motivo,
    });
  }

  anularObligacionAnualAgua(id: number, motivo: string): Observable<Respuesta<unknown>> {
    return this.http.post<Respuesta<unknown>>(`${this.url}/agua-anual/obligaciones/${id}/anular`, {
      motivo,
    });
  }

  /** Estado del histórico (papel) de un usuario: sus lotes con la cuota del año y lo ya registrado. */
  getHistorico(personaId: number, anio?: number): Observable<Respuesta<HistoricoUsuario>> {
    return this.http.get<Respuesta<HistoricoUsuario>>(`${this.url}/historico/${personaId}`, {
      params: parametros({ anio }),
    });
  }

  guardarHistorico(
    personaId: number,
    datos: GuardarHistorico,
  ): Observable<Respuesta<{ lotes: number; montos: number }>> {
    return this.http.put<Respuesta<{ lotes: number; montos: number }>>(
      `${this.url}/historico/${personaId}`,
      datos,
    );
  }

  /** Deudores del agua y de las multas: resumen y detalle por usuario. */
  getDeudores(): Observable<Respuesta<Deudores>> {
    return this.http.get<Respuesta<Deudores>>(`${this.url}/deudores`);
  }

  getIngresosPrevios(): Observable<Respuesta<IngresoPrevio[]>> {
    return this.http.get<Respuesta<IngresoPrevio[]>>(`${this.url}/ingresos-previos`);
  }

  registrarIngresoPrevio(datos: NuevoIngresoPrevio): Observable<Respuesta<unknown>> {
    return this.http.post<Respuesta<unknown>>(`${this.url}/ingresos-previos`, datos);
  }

  anularIngresoPrevio(id: number, motivo: string): Observable<Respuesta<unknown>> {
    return this.http.post<Respuesta<unknown>>(`${this.url}/ingresos-previos/${id}/anular`, {
      motivo,
    });
  }

  /** Pagos generales y pagos anuales de agua juntos, del más reciente al más antiguo. */
  getRecibos(filtros: FiltrosPagos = {}): Observable<Recibo[]> {
    return forkJoin([this.getPagos(filtros), this.getPagosAnualesAgua(filtros)]).pipe(
      map(([generales, anuales]) =>
        ordenarRecibos([
          ...generales.data.map(reciboDePago),
          ...anuales.data.map(reciboDePagoAnual),
        ]),
      ),
    );
  }

  /** Comprobante listo para imprimir de un recibo de cualquier tipo. */
  getComprobante(tipo: TipoRecibo, id: number): Observable<Comprobante> {
    return tipo === 'AGUA'
      ? this.getPagoAnualAgua(id).pipe(map((res) => comprobanteDePagoAnual(res.data)))
      : this.getPago(id).pipe(map((res) => comprobanteDePago(res.data)));
  }

  /** Anula un recibo de cualquier tipo; sus obligaciones vuelven a estar pendientes. */
  anularRecibo(tipo: TipoRecibo, id: number, motivo: string): Observable<Respuesta<unknown>> {
    return tipo === 'AGUA' ? this.anularPagoAnualAgua(id, motivo) : this.anularPago(id, motivo);
  }

  /** Registra el pago de obligaciones anuales de agua (solo transferencia o depósito) con su comprobante bancario. */
  registrarPagoAnualAgua(payload: NuevoPago, comprobante: File): Observable<PagoRegistrado> {
    return this.http.post<PagoRegistrado>(
      `${this.url}/agua-anual/pagos`,
      this.datosDePago(payload, comprobante),
    );
  }

  /**
   * Emite la obligación anual de agua del año para los usuarios activos con lote; repetirlo no duplica.
   * La cuota de cada lote es el valor por hectárea por sus hectáreas. Con `simular` solo calcula lo que se
   * emitiría. Sin `valor_hectarea` usa la tarifa AGUA_ANUAL (por hectárea) del 1 de enero.
   */
  generarObligacionesAnualesAgua(payload: {
    anio: number;
    valor_hectarea?: number | null;
    simular?: boolean;
  }): Observable<Respuesta<ResultadoObligacionesAnuales>> {
    return this.http.post<Respuesta<ResultadoObligacionesAnuales>>(
      `${this.url}/agua-anual/obligaciones`,
      payload,
    );
  }
}
