import { Injectable, computed, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import {
  AlmacenamientoNube,
  EspacioNube,
  ErrorSubida,
  NubeService,
  TipoEspacio,
} from '../../../../core/services/nube.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { extensionBloqueada, formatearBytes } from '../../../../core/utils/archivos';
import { mensajeError } from '../../../../core/utils/errores';

export type EstadoSubida = 'esperando' | 'subiendo' | 'listo' | 'error' | 'cancelado';

export interface Subida {
  id: number;
  nombre: string;
  tamano: number;
  espacioId: number;
  carpetaId: number | null;
  estado: EstadoSubida;
  /** Avance de 0 a 1. */
  fraccion: number;
  mensaje: string;
}

interface Pendiente {
  subida: Subida;
  archivo: File;
}

let siguienteId = 0;

/**
 * Estado compartido de la nube: espacios, almacenamiento y la cola de subidas.
 * Vive mientras dura la sesión, así una subida sigue aunque se cambie de carpeta o de sección.
 * Las subidas van de una en una: en el campo la conexión es lenta y así cada una avanza más rápido.
 */
@Injectable({ providedIn: 'root' })
export class NubeEstadoService {
  private readonly nube = inject(NubeService);
  private readonly notify = inject(NotificationService);

  readonly habilitada = signal<boolean | null>(null);
  readonly espacios = signal<EspacioNube[]>([]);
  readonly almacenamiento = signal<AlmacenamientoNube | null>(null);
  readonly subidas = signal<Subida[]>([]);
  /** Aumenta cada vez que cambia el contenido: las vistas abiertas se recargan. */
  readonly cambios = signal(0);

  private readonly archivos = new Map<number, File>();
  private enCurso: Subscription | null = null;

  readonly subiendo = computed(() =>
    this.subidas().some((s) => s.estado === 'subiendo' || s.estado === 'esperando'),
  );

  espacioDe(tipo: TipoEspacio): EspacioNube | undefined {
    return this.espacios().find((e) => e.tipo === tipo);
  }

  /** Comprueba si la nube está habilitada y carga los espacios y el almacenamiento. */
  iniciar(): void {
    this.nube.estado().subscribe({
      next: ({ habilitada }) => {
        this.habilitada.set(habilitada);
        if (!habilitada) return;
        this.nube.espacios().subscribe({ next: (e) => this.espacios.set(e) });
        this.cargarAlmacenamiento();
      },
      error: () => this.habilitada.set(false),
    });
  }

  cargarAlmacenamiento(): void {
    this.nube.almacenamiento().subscribe({ next: (a) => this.almacenamiento.set(a) });
  }

  /** Avisa a las vistas que el contenido cambió y actualiza el espacio usado. */
  huboCambios(): void {
    this.cambios.update((n) => n + 1);
    this.cargarAlmacenamiento();
  }

  // --- Subidas ---------------------------------------------------------------------------------------------------

  /** Agrega archivos a la cola. Los que no se pueden subir quedan marcados con el motivo. */
  encolar(archivos: File[], espacioId: number, carpetaId: number | null): void {
    const almacenamiento = this.almacenamiento();
    let libre = almacenamiento ? almacenamiento.libre_bytes - this.pendientesBytes() : Infinity;
    const nuevas: Pendiente[] = archivos.map((archivo) => {
      const subida: Subida = {
        id: ++siguienteId,
        nombre: archivo.name,
        tamano: archivo.size,
        espacioId,
        carpetaId,
        estado: 'esperando',
        fraccion: 0,
        mensaje: '',
      };
      const problema = this.problemaDe(archivo, almacenamiento, libre);
      if (problema) {
        subida.estado = 'error';
        subida.mensaje = problema;
      } else {
        libre -= archivo.size;
      }
      return { subida, archivo };
    });
    for (const { subida, archivo } of nuevas) {
      if (subida.estado === 'esperando') this.archivos.set(subida.id, archivo);
    }
    this.subidas.update((lista) => [...lista, ...nuevas.map((n) => n.subida)]);
    this.siguiente();
  }

  private problemaDe(
    archivo: File,
    almacenamiento: AlmacenamientoNube | null,
    libre: number,
  ): string {
    if (archivo.size === 0) return 'El archivo está vacío.';
    if (extensionBloqueada(archivo.name)) {
      return 'Por seguridad no se permiten programas, scripts ni páginas web.';
    }
    if (almacenamiento && archivo.size > almacenamiento.max_archivo_bytes) {
      return `Pesa ${formatearBytes(archivo.size)}; el máximo es ${formatearBytes(almacenamiento.max_archivo_bytes)}.`;
    }
    if (archivo.size > libre) {
      return `No cabe: la nube tiene ${formatearBytes(Math.max(0, libre))} libres. Vacíe la papelera o elimine archivos.`;
    }
    return '';
  }

  private pendientesBytes(): number {
    return this.subidas()
      .filter((s) => s.estado === 'esperando' || s.estado === 'subiendo')
      .reduce((total, s) => total + s.tamano * (1 - s.fraccion), 0);
  }

  cancelar(id: number): void {
    const subida = this.subidas().find((s) => s.id === id);
    if (!subida) return;
    if (subida.estado === 'subiendo') {
      this.enCurso?.unsubscribe();
      this.enCurso = null;
    }
    if (subida.estado === 'subiendo' || subida.estado === 'esperando') {
      this.archivos.delete(id);
      this.actualizar(id, { estado: 'cancelado', mensaje: 'Cancelado' });
      this.siguiente();
    }
  }

  /** Quita de la lista lo que ya terminó (bien, con error o cancelado). */
  limpiarTerminadas(): void {
    this.subidas.update((lista) =>
      lista.filter((s) => s.estado === 'esperando' || s.estado === 'subiendo'),
    );
  }

  private actualizar(id: number, cambios: Partial<Subida>): void {
    this.subidas.update((lista) => lista.map((s) => (s.id === id ? { ...s, ...cambios } : s)));
  }

  private siguiente(): void {
    if (this.enCurso) return;
    const subida = this.subidas().find((s) => s.estado === 'esperando');
    if (!subida) return;
    const archivo = this.archivos.get(subida.id);
    if (!archivo) return;

    this.actualizar(subida.id, { estado: 'subiendo' });
    this.enCurso = this.nube.subir(subida.espacioId, subida.carpetaId, archivo).subscribe({
      next: (evento) => {
        if (evento.tipo === 'progreso') {
          this.actualizar(subida.id, { fraccion: evento.fraccion });
          return;
        }
        const renombrado = evento.archivo.renombrado
          ? `Guardado como «${evento.archivo.nombre}»`
          : '';
        this.actualizar(subida.id, {
          estado: 'listo',
          fraccion: 1,
          nombre: evento.archivo.nombre,
          mensaje: renombrado,
        });
      },
      error: (error: unknown) => {
        const mensaje =
          error instanceof ErrorSubida ? error.message : mensajeError(error, 'No se pudo subir.');
        this.actualizar(subida.id, { estado: 'error', mensaje });
        this.terminar(subida.id);
      },
      complete: () => this.terminar(subida.id),
    });
  }

  private terminar(id: number): void {
    this.archivos.delete(id);
    this.enCurso = null;
    this.huboCambios();
    if (!this.subiendo()) {
      const lista = this.subidas();
      const listos = lista.filter((s) => s.estado === 'listo').length;
      const errores = lista.filter((s) => s.estado === 'error').length;
      if (listos && !errores) {
        this.notify.success(listos === 1 ? 'Archivo subido.' : `${listos} archivos subidos.`);
      } else if (errores) {
        this.notify.warning(
          errores === 1
            ? 'Un archivo no se pudo subir.'
            : `${errores} archivos no se pudieron subir.`,
        );
      }
    }
    this.siguiente();
  }
}
