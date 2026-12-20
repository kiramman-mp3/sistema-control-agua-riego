import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { COOKIE_CSRF, leerCookie } from '../auth/session';
import { mensajeAmigable } from '../utils/errores';

export type TipoEspacio = 'COMPARTIDO' | 'PERSONAL';

export interface EspacioNube {
  id: number;
  tipo: TipoEspacio;
  nombre: string;
}

export interface CarpetaNube {
  id: number;
  nombre: string;
  created_at: string;
  updated_at: string;
  /** Archivos y subcarpetas que contiene (sin contar la papelera). */
  elementos: number;
}

export interface ArchivoNube {
  id: number;
  espacio_id: number;
  carpeta_id: number | null;
  nombre: string;
  mime: string;
  tamano_bytes: number;
  created_at: string;
  updated_at: string;
  subido_por: string;
  vista_previa: boolean;
}

export interface ContenidoNube {
  espacio: { id: number; tipo: TipoEspacio };
  carpeta: { id: number; nombre: string; padre_id: number | null } | null;
  ruta: { id: number; nombre: string }[];
  carpetas: CarpetaNube[];
  archivos: ArchivoNube[];
}

export interface DesgloseNube {
  espacio_id: number;
  tipo: TipoEspacio;
  nombre: string;
  propio: boolean;
  usado_bytes: number;
}

export interface AlmacenamientoNube {
  capacidad_bytes: number;
  usado_bytes: number;
  libre_bytes: number;
  papelera_bytes: number;
  max_archivo_bytes: number;
  desglose: DesgloseNube[];
}

export interface ElementoPapelera {
  tipo: 'archivo' | 'carpeta';
  id: number;
  nombre: string;
  eliminado_en: string;
  eliminado_por: string | null;
  tamano_bytes: number;
  mime: string | null;
  /** Fecha (ISO) en que se borrará para siempre. */
  se_borra_el: string;
}

export interface PapeleraNube {
  dias: number;
  elementos: ElementoPapelera[];
}

export interface ResultadoBusqueda {
  carpetas: {
    id: number;
    espacio_id: number;
    padre_id: number | null;
    nombre: string;
    updated_at: string;
  }[];
  archivos: ArchivoNube[];
}

/** Evento de una subida: progreso (0 a 1) o el archivo ya guardado. */
export type EventoSubida =
  | { tipo: 'progreso'; fraccion: number }
  | { tipo: 'listo'; archivo: ArchivoNube & { renombrado: boolean } };

/** Error de una subida, con el mensaje para la persona y el estado HTTP (0 sin conexión). */
export class ErrorSubida extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** Nube de la directiva: espacio compartido, espacio personal y papelera. */
@Injectable({ providedIn: 'root' })
export class NubeService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/nube`;

  estado(): Observable<{ habilitada: boolean }> {
    return this.http.get<{ habilitada: boolean }>(`${this.api}/estado`);
  }

  almacenamiento(): Observable<AlmacenamientoNube> {
    return this.http.get<AlmacenamientoNube>(`${this.api}/almacenamiento`);
  }

  espacios(): Observable<EspacioNube[]> {
    return this.http.get<EspacioNube[]>(`${this.api}/espacios`);
  }

  contenido(espacioId: number, carpetaId: number | null): Observable<ContenidoNube> {
    const params = carpetaId ? new HttpParams().set('carpeta', carpetaId) : undefined;
    return this.http.get<ContenidoNube>(`${this.api}/espacios/${espacioId}/contenido`, { params });
  }

  buscar(texto: string): Observable<ResultadoBusqueda> {
    return this.http.get<ResultadoBusqueda>(`${this.api}/buscar`, {
      params: new HttpParams().set('q', texto),
    });
  }

  recientes(limite = 5): Observable<ArchivoNube[]> {
    return this.http.get<ArchivoNube[]>(`${this.api}/recientes`, {
      params: new HttpParams().set('limite', limite),
    });
  }

  crearCarpeta(espacioId: number, nombre: string, padreId: number | null): Observable<unknown> {
    return this.http.post(`${this.api}/espacios/${espacioId}/carpetas`, {
      nombre,
      padre_id: padreId,
    });
  }

  actualizarCarpeta(
    id: number,
    cambios: { nombre?: string; padre_id?: number | null; espacio_id?: number },
  ): Observable<unknown> {
    return this.http.patch(`${this.api}/carpetas/${id}`, cambios);
  }

  actualizarArchivo(
    id: number,
    cambios: { nombre?: string; carpeta_id?: number | null; espacio_id?: number },
  ): Observable<unknown> {
    return this.http.patch(`${this.api}/archivos/${id}`, cambios);
  }

  eliminarCarpeta(id: number): Observable<unknown> {
    return this.http.delete(`${this.api}/carpetas/${id}`);
  }

  eliminarArchivo(id: number): Observable<unknown> {
    return this.http.delete(`${this.api}/archivos/${id}`);
  }

  papelera(espacioId: number): Observable<PapeleraNube> {
    return this.http.get<PapeleraNube>(`${this.api}/espacios/${espacioId}/papelera`);
  }

  restaurar(tipo: 'archivo' | 'carpeta', id: number): Observable<{ nombre: string }> {
    return this.http.post<{ nombre: string }>(`${this.api}/papelera/${tipo}/${id}/restaurar`, {});
  }

  eliminarDefinitivo(tipo: 'archivo' | 'carpeta', id: number): Observable<unknown> {
    return this.http.delete(`${this.api}/papelera/${tipo}/${id}`);
  }

  vaciarPapelera(espacioId: number): Observable<{ archivos_eliminados: number }> {
    return this.http.delete<{ archivos_eliminados: number }>(
      `${this.api}/espacios/${espacioId}/papelera`,
    );
  }

  /** Enlace de descarga (la sesión viaja en la cookie; el servidor responde como adjunto). */
  urlDescarga(archivoId: number): string {
    return `${this.api}/archivos/${archivoId}/descargar`;
  }

  /** Enlace para ver un PDF o una imagen en el navegador. */
  urlVista(archivoId: number): string {
    return `${this.api}/archivos/${archivoId}/vista`;
  }

  /** Los primeros `bytes` de un archivo con vista previa: para mostrar un texto sin traerlo entero. */
  leerInicio(archivoId: number, bytes: number): Observable<ArrayBuffer> {
    return this.http.get(this.urlVista(archivoId), {
      responseType: 'arraybuffer',
      headers: { Range: `bytes=0-${bytes - 1}` },
    });
  }

  /**
   * Sube un archivo informando el progreso. Usa XMLHttpRequest porque HttpClient con fetch no informa el
   * avance de las subidas; por eso agrega aquí la cookie de sesión y la cabecera CSRF, como el interceptor.
   * Al cancelar la suscripción se aborta la subida.
   */
  subir(espacioId: number, carpetaId: number | null, archivo: File): Observable<EventoSubida> {
    return new Observable<EventoSubida>((observador) => {
      const xhr = new XMLHttpRequest();
      const consulta = carpetaId ? `?carpeta=${carpetaId}` : '';
      xhr.open('POST', `${this.api}/espacios/${espacioId}/archivos${consulta}`);
      xhr.withCredentials = true;
      xhr.responseType = 'json';
      const csrf = leerCookie(COOKIE_CSRF);
      if (csrf) xhr.setRequestHeader('X-CSRF-Token', csrf);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) observador.next({ tipo: 'progreso', fraccion: e.loaded / e.total });
      };
      xhr.onload = () => {
        const cuerpo = (xhr.response ?? {}) as { message?: string };
        if (xhr.status >= 200 && xhr.status < 300) {
          observador.next({ tipo: 'listo', archivo: xhr.response });
          observador.complete();
          return;
        }
        // 507: el disco de la nube se llenó; el servidor explica qué hacer.
        const mensaje =
          (xhr.status === 507 ? cuerpo.message : mensajeAmigable(xhr.status, cuerpo.message)) ??
          'No se pudo subir el archivo.';
        observador.error(new ErrorSubida(mensaje, xhr.status));
      };
      xhr.onerror = () =>
        observador.error(
          new ErrorSubida('Se perdió la conexión. Revise su internet e intente de nuevo.', 0),
        );

      const datos = new FormData();
      datos.append('archivo', archivo, archivo.name);
      xhr.send(datos);

      return () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) xhr.abort();
      };
    });
  }
}
