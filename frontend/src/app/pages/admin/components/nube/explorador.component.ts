import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable, Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ArchivoNube,
  CarpetaNube,
  ContenidoNube,
  NubeService,
  ResultadoBusqueda,
  TipoEspacio,
} from '../../../../core/services/nube.service';
import { DialogService } from '../../../../core/services/dialog.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { formatearBytes, iconoArchivo, problemaNombre } from '../../../../core/utils/archivos';
import { mensajeError } from '../../../../core/utils/errores';
import { FechaLocalPipe } from '../../../../shared/pipes/fecha-local.pipe';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state.component';
import { MenuComponent } from '../../../../shared/ui/menu.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton.component';
import { MoverDialogoComponent, ElementoAMover } from './mover-dialogo.component';
import { NubeEstadoService } from './nube-estado.service';
import { VistaPreviaComponent } from './vista-previa.component';

const CLAVE_VISTA = 'nube.vista';
type Vista = 'lista' | 'cuadricula';

/**
 * Explorador de un espacio de la nube (compartido o personal): carpetas con migas de pan, subir arrastrando,
 * buscar, renombrar, mover, pasar al compartido y enviar a la papelera. La carpeta va en la URL
 * (/admin/nube/compartido/12): el botón Atrás funciona y se puede compartir el enlace con la directiva.
 */
@Component({
  selector: 'app-nube-explorador',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    FechaLocalPipe,
    EmptyStateComponent,
    MenuComponent,
    SkeletonComponent,
    MoverDialogoComponent,
    VistaPreviaComponent,
  ],
  templateUrl: './explorador.component.html',
})
export class ExploradorComponent {
  private readonly nube = inject(NubeService);
  private readonly dialog = inject(DialogService);
  private readonly notify = inject(NotificationService);
  readonly estado = inject(NubeEstadoService);

  /** Del data de la ruta. */
  readonly tipo = input.required<TipoEspacio>();
  /** Parámetro :carpeta de la ruta (vacío en la raíz). */
  readonly carpeta = input<string>();

  readonly bytes = formatearBytes;
  readonly icono = iconoArchivo;
  /** Días que lo eliminado queda en la papelera (NUBE_PAPELERA_DIAS en el servidor). */
  readonly diasPapelera = 30;

  readonly espacio = computed(() => this.estado.espacioDe(this.tipo()));
  readonly carpetaId = computed(() => {
    const id = Number(this.carpeta());
    return Number.isInteger(id) && id > 0 ? id : null;
  });
  readonly rutaBase = computed(() =>
    this.tipo() === 'COMPARTIDO' ? '/admin/nube/compartido' : '/admin/nube/personal',
  );
  readonly nombreRaiz = computed(() =>
    this.tipo() === 'COMPARTIDO' ? 'Compartido' : 'Mi espacio',
  );
  readonly esCompartido = computed(() => this.tipo() === 'COMPARTIDO');

  readonly contenido = signal<ContenidoNube | null>(null);
  readonly cargando = signal(false);
  readonly error = signal('');
  readonly noEncontrada = signal(false);

  readonly vista = signal<Vista>(
    localStorage.getItem(CLAVE_VISTA) === 'cuadricula' ? 'cuadricula' : 'lista',
  );
  readonly busqueda = signal('');
  readonly resultados = signal<ResultadoBusqueda | null>(null);
  readonly buscando = signal(false);
  private readonly textoBusqueda = new Subject<string>();

  readonly arrastrando = signal(false);
  private profundidadArrastre = 0;

  readonly moviendo = signal<ElementoAMover | null>(null);
  readonly viendo = signal<ArchivoNube | null>(null);
  readonly ocupado = signal(false);

  readonly vacia = computed(() => {
    const c = this.contenido();
    return !!c && !c.carpetas.length && !c.archivos.length;
  });

  private carga: Subscription | null = null;

  constructor() {
    effect(() => {
      const espacio = this.espacio();
      const carpetaId = this.carpetaId();
      this.estado.cambios();
      if (espacio) untracked(() => this.cargar(espacio.id, carpetaId));
    });

    this.textoBusqueda
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((texto) => this.ejecutarBusqueda(texto));
  }

  cargar(espacioId = this.espacio()?.id, carpetaId = this.carpetaId()): void {
    if (!espacioId) return;
    this.carga?.unsubscribe();
    this.cargando.set(true);
    this.error.set('');
    this.noEncontrada.set(false);
    this.carga = this.nube.contenido(espacioId, carpetaId).subscribe({
      next: (c) => {
        this.contenido.set(c);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.contenido.set(null);
        if (err?.status === 404) this.noEncontrada.set(true);
        else this.error.set(mensajeError(err, 'No se pudo abrir la carpeta.'));
      },
    });
  }

  cambiarVista(vista: Vista): void {
    this.vista.set(vista);
    localStorage.setItem(CLAVE_VISTA, vista);
  }

  // --- Búsqueda --------------------------------------------------------------------------------------------------

  alBuscar(texto: string): void {
    this.busqueda.set(texto);
    if (texto.trim().length < 2) {
      this.resultados.set(null);
      this.buscando.set(false);
    } else {
      this.buscando.set(true);
    }
    this.textoBusqueda.next(texto.trim());
  }

  private ejecutarBusqueda(texto: string): void {
    if (texto.length < 2) return;
    this.nube.buscar(texto).subscribe({
      next: (r) => {
        this.resultados.set(r);
        this.buscando.set(false);
      },
      error: (err) => {
        this.buscando.set(false);
        this.notify.error(mensajeError(err, 'No se pudo buscar.'));
      },
    });
  }

  limpiarBusqueda(): void {
    this.alBuscar('');
  }

  /** Ruta de la carpeta que contiene un resultado de búsqueda. */
  rutaDeResultado(espacioId: number, carpetaId: number | null): (string | number)[] {
    const tipo = this.estado.espacios().find((e) => e.id === espacioId)?.tipo;
    const base = tipo === 'PERSONAL' ? '/admin/nube/personal' : '/admin/nube/compartido';
    return carpetaId ? [base, carpetaId] : [base];
  }

  nombreEspacio(espacioId: number): string {
    return this.estado.espacios().find((e) => e.id === espacioId)?.nombre ?? '';
  }

  // --- Subir -----------------------------------------------------------------------------------------------------

  alElegirArchivos(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    this.encolar(Array.from(campo.files ?? []));
    campo.value = '';
  }

  private encolar(archivos: File[]): void {
    const espacio = this.espacio();
    if (!espacio || !archivos.length) return;
    this.estado.encolar(archivos, espacio.id, this.carpetaId());
  }

  alEntrarArrastre(evento: DragEvent): void {
    if (!this.traeArchivos(evento)) return;
    evento.preventDefault();
    this.profundidadArrastre += 1;
    this.arrastrando.set(true);
  }

  alArrastrar(evento: DragEvent): void {
    if (!this.traeArchivos(evento)) return;
    evento.preventDefault();
    if (evento.dataTransfer) evento.dataTransfer.dropEffect = 'copy';
  }

  alSalirArrastre(): void {
    this.profundidadArrastre = Math.max(0, this.profundidadArrastre - 1);
    if (!this.profundidadArrastre) this.arrastrando.set(false);
  }

  alSoltar(evento: DragEvent): void {
    if (!this.traeArchivos(evento)) return;
    evento.preventDefault();
    this.profundidadArrastre = 0;
    this.arrastrando.set(false);
    // Las carpetas arrastradas llegan como un archivo vacío sin tipo: se descartan con aviso.
    const archivos = Array.from(evento.dataTransfer?.files ?? []);
    const validos = archivos.filter((a) => a.size > 0 || a.type);
    if (validos.length < archivos.length) {
      this.notify.info('Las carpetas no se pueden arrastrar. Cree la carpeta y suba sus archivos.');
    }
    this.encolar(validos);
  }

  private traeArchivos(evento: DragEvent): boolean {
    return !!evento.dataTransfer?.types.includes('Files');
  }

  // --- Carpetas y archivos ---------------------------------------------------------------------------------------

  async nuevaCarpeta(): Promise<void> {
    const espacio = this.espacio();
    if (!espacio) return;
    const nombre = await this.dialog.solicitar({
      titulo: 'Nueva carpeta',
      mensaje: `Se creará dentro de «${this.ubicacionActual()}».`,
      placeholder: 'Ej. Actas 2026',
      textoConfirmar: 'Crear carpeta',
      validar: (v) => problemaNombre(v, 'El nombre de la carpeta'),
    });
    if (!nombre) return;
    this.ejecutar(
      this.nube.crearCarpeta(espacio.id, nombre.trim(), this.carpetaId()),
      'Carpeta creada.',
    );
  }

  async renombrar(elemento: CarpetaNube | ArchivoNube, tipo: 'carpeta' | 'archivo'): Promise<void> {
    const nombre = await this.dialog.solicitar({
      titulo: tipo === 'carpeta' ? 'Renombrar carpeta' : 'Renombrar archivo',
      mensaje: 'Escriba el nuevo nombre.',
      valorInicial: elemento.nombre,
      textoConfirmar: 'Guardar',
      validar: (v) => problemaNombre(v),
    });
    if (!nombre || nombre.trim() === elemento.nombre) return;
    const peticion =
      tipo === 'carpeta'
        ? this.nube.actualizarCarpeta(elemento.id, { nombre: nombre.trim() })
        : this.nube.actualizarArchivo(elemento.id, { nombre: nombre.trim() });
    this.ejecutar(peticion, 'Nombre cambiado.');
  }

  mover(elemento: CarpetaNube | ArchivoNube, tipo: 'carpeta' | 'archivo'): void {
    const espacio = this.espacio();
    if (!espacio) return;
    this.moviendo.set({
      tipo,
      id: elemento.id,
      nombre: elemento.nombre,
      espacioId: espacio.id,
      carpetaActual: this.carpetaId(),
    });
  }

  alMover(): void {
    this.moviendo.set(null);
    this.estado.huboCambios();
  }

  async pasarAlCompartido(
    elemento: CarpetaNube | ArchivoNube,
    tipo: 'carpeta' | 'archivo',
  ): Promise<void> {
    const compartido = this.estado.espacioDe('COMPARTIDO');
    if (!compartido) return;
    const ok = await this.dialog.confirmar({
      titulo: 'Pasar al compartido',
      mensaje: `«${elemento.nombre}» saldrá de su espacio y quedará en la raíz del Compartido, a la vista de toda la directiva.`,
      textoConfirmar: 'Pasar al compartido',
    });
    if (!ok) return;
    const peticion =
      tipo === 'carpeta'
        ? this.nube.actualizarCarpeta(elemento.id, { espacio_id: compartido.id })
        : this.nube.actualizarArchivo(elemento.id, { espacio_id: compartido.id });
    this.ejecutar(peticion, 'Ahora está en el Compartido.');
  }

  async eliminar(elemento: CarpetaNube | ArchivoNube, tipo: 'carpeta' | 'archivo'): Promise<void> {
    const contenido =
      tipo === 'carpeta' && (elemento as CarpetaNube).elementos ? ' con todo lo que contiene' : '';
    const ok = await this.dialog.confirmar({
      tipo: 'DANGER',
      titulo: '¿Enviar a la papelera?',
      mensaje: `«${elemento.nombre}»${contenido} irá a la papelera. Podrá restaurarlo durante ${this.diasPapelera} días.`,
      textoConfirmar: 'Enviar a la papelera',
    });
    if (!ok) return;
    const peticion =
      tipo === 'carpeta'
        ? this.nube.eliminarCarpeta(elemento.id)
        : this.nube.eliminarArchivo(elemento.id);
    this.ejecutar(peticion, 'Enviado a la papelera.');
  }

  abrirArchivo(archivo: ArchivoNube): void {
    if (archivo.vista_previa) {
      this.viendo.set(archivo);
      return;
    }
    this.descargar(archivo);
  }

  descargar(archivo: ArchivoNube): void {
    const enlace = document.createElement('a');
    enlace.href = this.nube.urlDescarga(archivo.id);
    enlace.download = archivo.nombre;
    enlace.rel = 'noopener';
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
  }

  private ubicacionActual(): string {
    const ruta = this.contenido()?.ruta ?? [];
    return ruta.length ? ruta[ruta.length - 1].nombre : this.nombreRaiz();
  }

  private ejecutar(peticion: Observable<unknown>, exito: string): void {
    this.ocupado.set(true);
    peticion.subscribe({
      next: () => {
        this.ocupado.set(false);
        this.notify.success(exito);
        this.estado.huboCambios();
      },
      error: (err) => {
        this.ocupado.set(false);
        this.notify.error(mensajeError(err, 'No se pudo completar la acción.'));
      },
    });
  }
}
