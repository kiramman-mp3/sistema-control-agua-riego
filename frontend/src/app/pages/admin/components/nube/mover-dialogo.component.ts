import { Component, computed, inject, input, OnInit, output, signal } from '@angular/core';
import { ContenidoNube, NubeService } from '../../../../core/services/nube.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { mensajeError } from '../../../../core/utils/errores';
import { ModalComponent } from '../../../../shared/ui/modal.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton.component';
import { NubeEstadoService } from './nube-estado.service';

export interface ElementoAMover {
  tipo: 'carpeta' | 'archivo';
  id: number;
  nombre: string;
  espacioId: number;
  carpetaActual: number | null;
}

/** Elige la carpeta de destino (en el mismo espacio o en el otro) navegando por las carpetas. */
@Component({
  selector: 'app-mover-dialogo',
  standalone: true,
  imports: [ModalComponent, SkeletonComponent],
  template: `
    <app-modal
      [titulo]="'Mover «' + elemento().nombre + '»'"
      subtitulo="Elija la carpeta de destino."
      icono="ri-folder-transfer-line"
      [bloqueado]="guardando()"
      (cerrar)="cerrar.emit()"
    >
      <div class="modal__body">
        <div class="nube-mover__espacios" role="group" aria-label="Espacio de destino">
          @for (e of estado.espacios(); track e.id) {
            <button
              type="button"
              class="chip"
              [class.chip--active]="e.id === espacioId()"
              [attr.aria-pressed]="e.id === espacioId()"
              (click)="irA(e.id, null)"
            >
              <i
                [class]="e.tipo === 'COMPARTIDO' ? 'ri-team-line' : 'ri-user-3-line'"
                aria-hidden="true"
              ></i>
              {{ e.nombre }}
            </button>
          }
        </div>

        <nav class="nube-migas nube-migas--compacta" aria-label="Carpeta de destino">
          <ol>
            <li>
              @if (contenido()?.ruta?.length) {
                <button type="button" class="link-btn" (click)="irA(espacioId(), null)">
                  {{ nombreEspacio() }}
                </button>
              } @else {
                <span aria-current="location">{{ nombreEspacio() }}</span>
              }
            </li>
            @for (paso of contenido()?.ruta ?? []; track paso.id; let ultimo = $last) {
              <li>
                <i class="ri-arrow-right-s-line" aria-hidden="true"></i>
                @if (ultimo) {
                  <span aria-current="location">{{ paso.nombre }}</span>
                } @else {
                  <button type="button" class="link-btn" (click)="irA(espacioId(), paso.id)">
                    {{ paso.nombre }}
                  </button>
                }
              </li>
            }
          </ol>
        </nav>

        @if (cargando()) {
          <app-skeleton [filas]="3" mensaje="Cargando carpetas…" />
        } @else {
          <ul class="nube-mover__lista">
            @for (c of carpetas(); track c.id) {
              <li>
                <button type="button" class="nube-mover__carpeta" (click)="irA(espacioId(), c.id)">
                  <i class="ri-folder-3-fill nube-icono--carpeta" aria-hidden="true"></i>
                  {{ c.nombre }}
                  <i class="ri-arrow-right-s-line nube-mover__entrar" aria-hidden="true"></i>
                </button>
              </li>
            } @empty {
              <li class="nube-mover__vacio">No hay subcarpetas aquí.</li>
            }
          </ul>
        }
      </div>
      <div class="modal__footer">
        <button type="button" class="btn btn--outline" [disabled]="guardando()" data-cancelar>
          Cancelar
        </button>
        <button
          type="button"
          class="btn btn--primary"
          [disabled]="guardando() || cargando() || mismoLugar()"
          (click)="moverAqui()"
        >
          {{ guardando() ? 'Moviendo…' : 'Mover aquí' }}
        </button>
      </div>
    </app-modal>
  `,
})
export class MoverDialogoComponent implements OnInit {
  private readonly nube = inject(NubeService);
  private readonly notify = inject(NotificationService);
  readonly estado = inject(NubeEstadoService);

  readonly elemento = input.required<ElementoAMover>();
  readonly cerrar = output<void>();
  readonly movido = output<void>();

  readonly espacioId = signal(0);
  readonly carpetaId = signal<number | null>(null);
  readonly contenido = signal<ContenidoNube | null>(null);
  readonly cargando = signal(true);
  readonly guardando = signal(false);

  readonly nombreEspacio = computed(
    () => this.estado.espacios().find((e) => e.id === this.espacioId())?.nombre ?? '',
  );

  /** Una carpeta no se ofrece como destino de sí misma. */
  readonly carpetas = computed(() => {
    const el = this.elemento();
    return (this.contenido()?.carpetas ?? []).filter(
      (c) => !(el.tipo === 'carpeta' && c.id === el.id),
    );
  });

  readonly mismoLugar = computed(() => {
    const el = this.elemento();
    return this.espacioId() === el.espacioId && this.carpetaId() === el.carpetaActual;
  });

  ngOnInit(): void {
    const el = this.elemento();
    this.irA(el.espacioId, el.carpetaActual);
  }

  irA(espacioId: number, carpetaId: number | null): void {
    this.espacioId.set(espacioId);
    this.carpetaId.set(carpetaId);
    this.cargando.set(true);
    this.nube.contenido(espacioId, carpetaId).subscribe({
      next: (c) => {
        this.contenido.set(c);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.notify.error(mensajeError(err, 'No se pudo abrir la carpeta.'));
      },
    });
  }

  moverAqui(): void {
    const el = this.elemento();
    const cambios = {
      ...(this.espacioId() !== el.espacioId ? { espacio_id: this.espacioId() } : {}),
    };
    const peticion =
      el.tipo === 'carpeta'
        ? this.nube.actualizarCarpeta(el.id, { ...cambios, padre_id: this.carpetaId() })
        : this.nube.actualizarArchivo(el.id, { ...cambios, carpeta_id: this.carpetaId() });
    this.guardando.set(true);
    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.notify.success(`«${el.nombre}» se movió.`);
        this.movido.emit();
      },
      error: (err) => {
        this.guardando.set(false);
        this.notify.error(mensajeError(err, 'No se pudo mover.'));
      },
    });
  }
}
