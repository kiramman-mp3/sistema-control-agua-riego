import { Component, ViewEncapsulation, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PageHeaderComponent } from '../../../../shared/ui/page-header.component';
import { SectionNavComponent, SeccionNav } from '../../../../shared/ui/section-nav.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton.component';
import { BarraAlmacenamientoComponent } from './barra-almacenamiento.component';
import { NubeEstadoService } from './nube-estado.service';

/**
 * Nube de la directiva: el espacio compartido, el espacio personal de cada miembro y la papelera.
 * Todos llenan el mismo total; la barra muestra cuánto ocupa cada uno.
 */
@Component({
  selector: 'app-nube',
  standalone: true,
  imports: [
    RouterOutlet,
    PageHeaderComponent,
    SectionNavComponent,
    EmptyStateComponent,
    SkeletonComponent,
    BarraAlmacenamientoComponent,
  ],
  // Los estilos de la nube son para todos sus componentes (explorador, papelera, panel de subidas).
  encapsulation: ViewEncapsulation.None,
  styleUrl: './nube.component.scss',
  template: `
    <section class="module nube">
      <app-page-header
        titulo="Nube"
        subtitulo="Guarde y comparta los documentos de la Junta. Lo de «Mi espacio» solo lo ve usted."
        icono="ri-cloud-line"
      />

      @switch (estado.habilitada()) {
        @case (null) {
          <app-skeleton [filas]="4" mensaje="Cargando la nube…" />
        }
        @case (false) {
          <app-empty-state
            icono="ri-cloud-off-line"
            titulo="La nube todavía no está activada"
            mensaje="El administrador del servidor debe activarla. Mientras tanto, el resto del sistema funciona con normalidad."
          />
        }
        @default {
          @if (estado.almacenamiento(); as almacenamiento) {
            <app-barra-almacenamiento [datos]="almacenamiento" />
          }
          <app-section-nav [items]="secciones" etiqueta="Secciones de la nube" />
          <router-outlet />
          <p class="nube__nota">
            <i class="ri-information-line" aria-hidden="true"></i>
            La nube no tiene copia de seguridad. Guarde también en su computador los documentos
            importantes.
          </p>
        }
      }
    </section>
  `,
})
export class NubeComponent {
  readonly estado = inject(NubeEstadoService);

  readonly secciones: SeccionNav[] = [
    { ruta: '/admin/nube/compartido', etiqueta: 'Compartido', icono: 'ri-team-line' },
    { ruta: '/admin/nube/personal', etiqueta: 'Mi espacio', icono: 'ri-user-3-line' },
    { ruta: '/admin/nube/papelera', etiqueta: 'Papelera', icono: 'ri-delete-bin-line' },
  ];

  constructor() {
    this.estado.iniciar();
  }
}
