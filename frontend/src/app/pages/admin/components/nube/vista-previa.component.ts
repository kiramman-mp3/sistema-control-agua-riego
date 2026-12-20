import { Component, computed, inject, input, output } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ArchivoNube, NubeService } from '../../../../core/services/nube.service';
import { formatearBytes } from '../../../../core/utils/archivos';
import { ModalComponent } from '../../../../shared/ui/modal.component';

/** Vista previa de un PDF o una imagen de la nube, sin descargarlo. */
@Component({
  selector: 'app-vista-previa',
  standalone: true,
  imports: [ModalComponent],
  template: `
    <app-modal
      [titulo]="archivo().nombre"
      [subtitulo]="bytes(archivo().tamano_bytes) + ' · subido por ' + archivo().subido_por"
      [icono]="esPdf() ? 'ri-file-pdf-2-line' : 'ri-image-line'"
      tamano="xl"
      (cerrar)="cerrar.emit()"
    >
      <div class="modal__body nube-vista-previa">
        @if (esPdf()) {
          <iframe
            class="nube-vista-previa__pdf"
            [src]="urlSegura()"
            [title]="'Vista previa de ' + archivo().nombre"
          ></iframe>
        } @else {
          <img class="nube-vista-previa__img" [src]="url()" [alt]="archivo().nombre" />
        }
      </div>
      <div class="modal__footer">
        <a class="btn btn--outline" [href]="url()" target="_blank" rel="noopener">
          <i class="ri-external-link-line" aria-hidden="true"></i> Abrir en otra pestaña
        </a>
        <button type="button" class="btn btn--primary" (click)="descargar.emit()">
          <i class="ri-download-2-line" aria-hidden="true"></i> Descargar
        </button>
      </div>
    </app-modal>
  `,
})
export class VistaPreviaComponent {
  private readonly nube = inject(NubeService);
  private readonly sanitizer = inject(DomSanitizer);

  readonly archivo = input.required<ArchivoNube>();
  readonly cerrar = output<void>();
  readonly descargar = output<void>();

  readonly bytes = formatearBytes;
  readonly esPdf = computed(() => this.archivo().mime === 'application/pdf');
  readonly url = computed(() => this.nube.urlVista(this.archivo().id));
  /** URL de la propia API (no un dato del usuario): se marca como segura para el iframe. */
  readonly urlSegura = computed(() => this.sanitizer.bypassSecurityTrustResourceUrl(this.url()));
}
