import { Component, effect, inject, signal, untracked } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ElementoPapelera, EspacioNube, NubeService } from '../../../../core/services/nube.service';
import { DialogService } from '../../../../core/services/dialog.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { formatearBytes, iconoArchivo } from '../../../../core/utils/archivos';
import { mensajeError } from '../../../../core/utils/errores';
import { FechaLocalPipe } from '../../../../shared/pipes/fecha-local.pipe';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton.component';
import { NubeEstadoService } from './nube-estado.service';

interface Grupo {
  espacio: EspacioNube;
  elementos: ElementoPapelera[];
  tamano: number;
}

/**
 * Papelera del Compartido y de Mi espacio. Lo eliminado sigue ocupando espacio hasta vaciarla, y se borra solo
 * pasados los días de la papelera. La nube no tiene copia de seguridad: borrar de aquí es definitivo.
 */
@Component({
  selector: 'app-nube-papelera',
  standalone: true,
  imports: [FechaLocalPipe, EmptyStateComponent, SkeletonComponent],
  template: `
    @if (error()) {
      <app-empty-state
        tono="error"
        icono="ri-wifi-off-line"
        titulo="No se pudo abrir la papelera"
        [mensaje]="error()"
      >
        <button type="button" class="btn btn--outline btn--sm" (click)="cargar()">
          Reintentar
        </button>
      </app-empty-state>
    } @else if (cargando() && !grupos().length) {
      <app-skeleton [filas]="4" mensaje="Cargando la papelera…" />
    } @else {
      <p class="nube-papelera__ayuda">
        <i class="ri-time-line" aria-hidden="true"></i>
        Lo que se elimina queda aquí {{ dias() }} días y luego se borra solo. Mientras tanto sigue
        ocupando espacio en la nube.
      </p>
      @for (g of grupos(); track g.espacio.id) {
        <section class="nube-panel" [attr.aria-labelledby]="'papelera-' + g.espacio.id">
          <div class="nube-panel__head">
            <h3 class="nube-panel__titulo" [id]="'papelera-' + g.espacio.id">
              <i
                [class]="g.espacio.tipo === 'COMPARTIDO' ? 'ri-team-line' : 'ri-user-3-line'"
                aria-hidden="true"
              ></i>
              {{ g.espacio.nombre }}
              @if (g.elementos.length) {
                <span class="nube-panel__meta">· {{ bytes(g.tamano) }}</span>
              }
            </h3>
            @if (g.elementos.length) {
              <button
                type="button"
                class="btn btn--outline btn--sm nube-peligro"
                [disabled]="ocupado()"
                (click)="vaciar(g)"
              >
                <i class="ri-delete-bin-2-line" aria-hidden="true"></i> Vaciar papelera
              </button>
            }
          </div>
          @if (!g.elementos.length) {
            <app-empty-state icono="ri-delete-bin-line" titulo="La papelera está vacía" />
          } @else {
            <div
              class="table-scroll"
              tabindex="0"
              role="region"
              [attr.aria-label]="'Papelera de ' + g.espacio.nombre"
            >
              <table class="fin-table nube-tabla">
                <thead>
                  <tr>
                    <th scope="col">Nombre</th>
                    <th scope="col" class="num">Tamaño</th>
                    <th scope="col">Eliminado</th>
                    <th scope="col">Se borra el</th>
                    <th scope="col"><span class="sr-only">Acciones</span></th>
                  </tr>
                </thead>
                <tbody>
                  @for (e of g.elementos; track e.tipo + e.id) {
                    <tr>
                      <td>
                        <span class="nube-nombre nube-nombre--fijo">
                          <i
                            [class]="
                              e.tipo === 'carpeta'
                                ? 'ri-folder-3-fill nube-icono--carpeta'
                                : icono(e.nombre) + ' nube-icono'
                            "
                            aria-hidden="true"
                          ></i>
                          <span>{{ e.nombre }}</span>
                        </span>
                      </td>
                      <td class="num">{{ bytes(e.tamano_bytes) }}</td>
                      <td>
                        {{ e.eliminado_en | fechaLocal }}
                        @if (e.eliminado_por) {
                          <br /><span class="fin-table__muted">por {{ e.eliminado_por }}</span>
                        }
                      </td>
                      <td class="cell-nowrap">{{ e.se_borra_el | fechaLocal }}</td>
                      <td class="cell-actions">
                        <button
                          type="button"
                          class="btn btn--ghost btn--sm"
                          [disabled]="ocupado()"
                          [attr.aria-label]="'Restaurar ' + e.nombre"
                          (click)="restaurar(e)"
                        >
                          <i class="ri-arrow-go-back-line" aria-hidden="true"></i> Restaurar
                        </button>
                        <button
                          type="button"
                          class="icon-btn nube-peligro"
                          [disabled]="ocupado()"
                          [attr.aria-label]="'Eliminar para siempre ' + e.nombre"
                          title="Eliminar para siempre"
                          (click)="eliminar(e)"
                        >
                          <i class="ri-delete-bin-line" aria-hidden="true"></i>
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </section>
      }
    }
  `,
})
export class PapeleraComponent {
  private readonly nube = inject(NubeService);
  private readonly dialog = inject(DialogService);
  private readonly notify = inject(NotificationService);
  readonly estado = inject(NubeEstadoService);

  readonly bytes = formatearBytes;
  readonly icono = iconoArchivo;

  readonly grupos = signal<Grupo[]>([]);
  readonly dias = signal(30);
  readonly cargando = signal(false);
  readonly error = signal('');
  readonly ocupado = signal(false);

  constructor() {
    effect(() => {
      const espacios = this.estado.espacios();
      this.estado.cambios();
      if (espacios.length) untracked(() => this.cargar());
    });
  }

  cargar(): void {
    const espacios = this.estado.espacios();
    if (!espacios.length) return;
    this.cargando.set(true);
    this.error.set('');
    forkJoin(espacios.map((e) => this.nube.papelera(e.id))).subscribe({
      next: (papeleras) => {
        this.dias.set(papeleras[0]?.dias ?? 30);
        this.grupos.set(
          espacios.map((espacio, i) => ({
            espacio,
            elementos: papeleras[i].elementos,
            tamano: papeleras[i].elementos.reduce((t, e) => t + e.tamano_bytes, 0),
          })),
        );
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.error.set(mensajeError(err, 'No se pudo cargar la papelera.'));
      },
    });
  }

  restaurar(e: ElementoPapelera): void {
    this.ocupado.set(true);
    this.nube.restaurar(e.tipo, e.id).subscribe({
      next: (r) => {
        this.ocupado.set(false);
        this.notify.success(
          r.nombre !== e.nombre ? `Restaurado como «${r.nombre}».` : `«${e.nombre}» se restauró.`,
        );
        this.estado.huboCambios();
      },
      error: (err) => {
        this.ocupado.set(false);
        this.notify.error(mensajeError(err, 'No se pudo restaurar.'));
      },
    });
  }

  async eliminar(e: ElementoPapelera): Promise<void> {
    const ok = await this.dialog.confirmar({
      tipo: 'DANGER',
      titulo: '¿Eliminar para siempre?',
      mensaje: `«${e.nombre}»${e.tipo === 'carpeta' ? ' y todo lo que contiene' : ''} se borrará definitivamente. La nube no tiene copia de seguridad: no se podrá recuperar.`,
      textoConfirmar: 'Eliminar para siempre',
    });
    if (!ok) return;
    this.ocupado.set(true);
    this.nube.eliminarDefinitivo(e.tipo, e.id).subscribe({
      next: () => {
        this.ocupado.set(false);
        this.notify.success('Eliminado para siempre.');
        this.estado.huboCambios();
      },
      error: (err) => {
        this.ocupado.set(false);
        this.notify.error(mensajeError(err, 'No se pudo eliminar.'));
      },
    });
  }

  async vaciar(g: Grupo): Promise<void> {
    const texto = await this.dialog.solicitar({
      tipo: 'DANGER',
      titulo: `¿Vaciar la papelera de ${g.espacio.nombre}?`,
      mensaje: `Se borrarán para siempre ${g.elementos.length} ${g.elementos.length === 1 ? 'elemento' : 'elementos'} (${this.bytes(g.tamano)}). La nube no tiene copia de seguridad. Escriba VACIAR para confirmar.`,
      placeholder: 'VACIAR',
      textoConfirmar: 'Vaciar papelera',
      validar: (v) =>
        v.trim().toUpperCase() === 'VACIAR' ? null : 'Escriba VACIAR para confirmar.',
    });
    if (!texto) return;
    this.ocupado.set(true);
    this.nube.vaciarPapelera(g.espacio.id).subscribe({
      next: () => {
        this.ocupado.set(false);
        this.notify.success('Papelera vaciada.');
        this.estado.huboCambios();
      },
      error: (err) => {
        this.ocupado.set(false);
        this.notify.error(mensajeError(err, 'No se pudo vaciar la papelera.'));
      },
    });
  }
}
