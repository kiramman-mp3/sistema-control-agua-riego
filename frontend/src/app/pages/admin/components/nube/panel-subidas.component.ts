import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { formatearBytes, iconoArchivo } from '../../../../core/utils/archivos';
import { NubeEstadoService } from './nube-estado.service';

/**
 * Panel flotante con la cola de subidas: avance de cada archivo, cancelar y el motivo si falló.
 * Mientras haya subidas en curso, cerrar la pestaña pide confirmación.
 */
@Component({
  selector: 'app-panel-subidas',
  standalone: true,
  template: `
    @if (estado.subidas().length) {
      <section class="nube-subidas" aria-labelledby="nube-subidas-titulo">
        <header class="nube-subidas__head">
          <h2 id="nube-subidas-titulo" class="nube-subidas__titulo">
            @if (estado.subiendo()) {
              <span class="spinner" aria-hidden="true"></span> Subiendo {{ pendientes() }}
              {{ pendientes() === 1 ? 'archivo' : 'archivos' }}…
            } @else {
              <i class="ri-check-double-line" aria-hidden="true"></i> Subidas terminadas
            }
          </h2>
          <div class="nube-subidas__acciones">
            <button
              type="button"
              class="icon-btn"
              [attr.aria-label]="minimizado() ? 'Mostrar subidas' : 'Ocultar subidas'"
              [attr.aria-expanded]="!minimizado()"
              (click)="minimizado.set(!minimizado())"
            >
              <i
                [class]="minimizado() ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'"
                aria-hidden="true"
              ></i>
            </button>
            @if (!estado.subiendo()) {
              <button
                type="button"
                class="icon-btn"
                aria-label="Cerrar la lista de subidas"
                (click)="estado.limpiarTerminadas()"
              >
                <i class="ri-close-line" aria-hidden="true"></i>
              </button>
            }
          </div>
        </header>
        @if (!minimizado()) {
          <ul class="nube-subidas__lista">
            @for (s of estado.subidas(); track s.id) {
              <li class="nube-subidas__item" [class]="'nube-subidas__item--' + s.estado">
                <i [class]="icono(s.nombre)" class="nube-subidas__icono" aria-hidden="true"></i>
                <div class="nube-subidas__info">
                  <span class="nube-subidas__nombre" [title]="s.nombre">{{ s.nombre }}</span>
                  @if (s.estado === 'subiendo') {
                    <span
                      class="nube-subidas__progreso"
                      role="progressbar"
                      [attr.aria-label]="'Subiendo ' + s.nombre"
                      aria-valuemin="0"
                      aria-valuemax="100"
                      [attr.aria-valuenow]="porciento(s.fraccion)"
                      ><span [style.width.%]="porciento(s.fraccion)"></span
                    ></span>
                    <span class="nube-subidas__detalle"
                      >{{ porciento(s.fraccion) }} % de {{ bytes(s.tamano) }}</span
                    >
                  } @else if (s.estado === 'esperando') {
                    <span class="nube-subidas__detalle">En espera · {{ bytes(s.tamano) }}</span>
                  } @else if (s.estado === 'listo') {
                    <span class="nube-subidas__detalle">{{ s.mensaje || 'Subido' }}</span>
                  } @else {
                    <span class="nube-subidas__detalle">{{ s.mensaje }}</span>
                  }
                </div>
                @if (s.estado === 'subiendo' || s.estado === 'esperando') {
                  <button
                    type="button"
                    class="icon-btn"
                    [attr.aria-label]="'Cancelar ' + s.nombre"
                    (click)="estado.cancelar(s.id)"
                  >
                    <i class="ri-close-circle-line" aria-hidden="true"></i>
                  </button>
                } @else if (s.estado === 'listo') {
                  <i class="ri-checkbox-circle-fill nube-subidas__ok" aria-label="Subido"></i>
                } @else if (s.estado === 'error') {
                  <i class="ri-error-warning-fill nube-subidas__mal" aria-label="No se subió"></i>
                }
              </li>
            }
          </ul>
        }
      </section>
    }
  `,
})
export class PanelSubidasComponent {
  readonly estado = inject(NubeEstadoService);
  readonly minimizado = signal(false);
  readonly bytes = formatearBytes;
  readonly icono = iconoArchivo;

  readonly pendientes = computed(
    () =>
      this.estado.subidas().filter((s) => s.estado === 'subiendo' || s.estado === 'esperando')
        .length,
  );

  porciento(fraccion: number): number {
    return Math.floor(fraccion * 100);
  }

  @HostListener('window:beforeunload', ['$event'])
  alSalir(evento: BeforeUnloadEvent): void {
    if (this.estado.subiendo()) evento.preventDefault();
  }
}
