import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ArchivoNube, NubeService } from '../../../../core/services/nube.service';
import {
  decodificarTexto,
  formatearBytes,
  iconoArchivo,
  tipoVista,
} from '../../../../core/utils/archivos';
import { mensajeError } from '../../../../core/utils/errores';
import { ModalComponent } from '../../../../shared/ui/modal.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton.component';

/** De un texto se muestra hasta 1 MB: alcanza para cientos de páginas y no traba el navegador. */
const MAX_TEXTO_BYTES = 1024 * 1024;

/** Vista previa de un archivo de la nube (PDF, imagen, video, audio o texto) sin descargarlo. */
@Component({
  selector: 'app-vista-previa',
  standalone: true,
  imports: [ModalComponent, SkeletonComponent],
  template: `
    <app-modal
      [titulo]="archivo().nombre"
      [subtitulo]="bytes(archivo().tamano_bytes) + ' · subido por ' + archivo().subido_por"
      [icono]="icono()"
      tamano="xl"
      (cerrar)="cerrar.emit()"
    >
      <div
        class="modal__body nube-vista-previa"
        [class.nube-vista-previa--texto]="tipo() === 'texto'"
      >
        @switch (tipo()) {
          @case ('pdf') {
            <iframe
              class="nube-vista-previa__pdf"
              [src]="urlSegura()"
              [title]="'Vista previa de ' + archivo().nombre"
            ></iframe>
          }
          @case ('imagen') {
            <img class="nube-vista-previa__img" [src]="url()" [alt]="archivo().nombre" />
          }
          @case ('video') {
            @if (sinReproducir()) {
              <p class="nube-vista-previa__aviso">{{ avisoFormato }}</p>
            } @else {
              <video
                class="nube-vista-previa__video"
                [src]="url()"
                controls
                preload="metadata"
                (error)="sinReproducir.set(true)"
              >
                Su navegador no reproduce video.
              </video>
            }
          }
          @case ('audio') {
            @if (sinReproducir()) {
              <p class="nube-vista-previa__aviso">{{ avisoFormato }}</p>
            } @else {
              <div class="nube-vista-previa__audio">
                <i [class]="icono()" aria-hidden="true"></i>
                <audio [src]="url()" controls preload="metadata" (error)="sinReproducir.set(true)">
                  Su navegador no reproduce audio.
                </audio>
              </div>
            }
          }
          @default {
            @if (errorTexto()) {
              <p class="nube-vista-previa__aviso">{{ errorTexto() }}</p>
            } @else if (texto() === null) {
              <app-skeleton [filas]="6" mensaje="Cargando el texto…" />
            } @else {
              @if (cortado()) {
                <p class="nube-vista-previa__nota">
                  <i class="ri-information-line" aria-hidden="true"></i>
                  Se muestra el primer MB. Descárguelo para verlo completo.
                </p>
              }
              <pre class="nube-vista-previa__texto" tabindex="0">{{ texto() }}</pre>
            }
          }
        }
      </div>
      <div class="modal__footer nube-vista-previa__acciones">
        <div class="nube-vista-previa__gestion">
          <button type="button" class="btn btn--outline" (click)="renombrar.emit()">
            <i class="ri-edit-line" aria-hidden="true"></i> Renombrar
          </button>
          <button type="button" class="btn btn--outline nube-peligro" (click)="eliminar.emit()">
            <i class="ri-delete-bin-line" aria-hidden="true"></i> Eliminar
          </button>
        </div>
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
  readonly renombrar = output<void>();
  readonly eliminar = output<void>();

  readonly bytes = formatearBytes;
  readonly avisoFormato =
    'Su navegador no puede reproducir este formato (pasa con algunos videos de iPhone). Descárguelo para verlo.';

  readonly tipo = computed(() => tipoVista(this.archivo().mime));
  readonly icono = computed(() =>
    this.tipo() === 'pdf' ? 'ri-file-pdf-2-line' : iconoArchivo(this.archivo().nombre),
  );
  readonly url = computed(() => this.nube.urlVista(this.archivo().id));
  /** URL de la propia API (no un dato del usuario): se marca como segura para el iframe. */
  readonly urlSegura = computed(() => this.sanitizer.bypassSecurityTrustResourceUrl(this.url()));
  readonly cortado = computed(() => this.archivo().tamano_bytes > MAX_TEXTO_BYTES);

  readonly sinReproducir = signal(false);
  readonly texto = signal<string | null>(null);
  readonly errorTexto = signal<string | null>(null);

  constructor() {
    effect((onCleanup) => {
      const archivo = this.archivo();
      this.sinReproducir.set(false);
      this.texto.set(null);
      this.errorTexto.set(null);
      if (tipoVista(archivo.mime) !== 'texto') return;
      const sub = this.nube
        .leerInicio(archivo.id, Math.min(archivo.tamano_bytes, MAX_TEXTO_BYTES))
        .subscribe({
          next: (datos) =>
            this.texto.set(decodificarTexto(datos, archivo.tamano_bytes > MAX_TEXTO_BYTES)),
          error: (err) => this.errorTexto.set(mensajeError(err, 'No se pudo cargar el texto.')),
        });
      onCleanup(() => sub.unsubscribe());
    });
  }
}
