import { Component, computed, input } from '@angular/core';
import { AlmacenamientoNube } from '../../../../core/services/nube.service';
import { formatearBytes } from '../../../../core/utils/archivos';

/** Colores del desglose (tokens del sistema): el compartido siempre es el azul de la marca. */
const COLORES = [
  'var(--nube-color-1)',
  'var(--nube-color-2)',
  'var(--nube-color-3)',
  'var(--nube-color-4)',
  'var(--nube-color-5)',
];

/**
 * Espacio usado de los 80 GB comunes, con el desglose por persona como el almacenamiento familiar de iCloud.
 * Ámbar desde el 80 % y rojo desde el 95 %.
 */
@Component({
  selector: 'app-barra-almacenamiento',
  standalone: true,
  template: `
    @let a = datos();
    <section
      class="nube-cuota"
      [class.nube-cuota--alerta]="nivel() === 'alerta'"
      [class.nube-cuota--critico]="nivel() === 'critico'"
      aria-labelledby="nube-cuota-titulo"
    >
      <div class="nube-cuota__head">
        <h2 class="nube-cuota__titulo" id="nube-cuota-titulo">
          <i class="ri-hard-drive-3-line" aria-hidden="true"></i> Almacenamiento de la directiva
        </h2>
        <p class="nube-cuota__total">
          <strong>{{ bytes(a.usado_bytes) }}</strong> de {{ bytes(a.capacidad_bytes) }}
          <span class="nube-cuota__libre">· {{ bytes(a.libre_bytes) }} libres</span>
        </p>
      </div>
      <div
        class="nube-cuota__barra"
        role="meter"
        aria-label="Espacio usado de la nube"
        aria-valuemin="0"
        aria-valuemax="100"
        [attr.aria-valuenow]="porcentaje()"
        [attr.aria-valuetext]="porcentaje() + ' % usado'"
      >
        @for (s of segmentos(); track s.espacio_id) {
          <span
            class="nube-cuota__segmento"
            [style.width.%]="s.ancho"
            [style.background]="s.color"
          ></span>
        }
      </div>
      <ul class="nube-cuota__leyenda">
        @for (s of segmentos(); track s.espacio_id) {
          <li>
            <span class="nube-cuota__punto" [style.background]="s.color" aria-hidden="true"></span>
            {{ s.nombre }}
            @if (s.propio) {
              <span class="nube-cuota__tu"> (usted)</span>
            }
            <span class="nube-cuota__valor">{{ bytes(s.usado_bytes) }}</span>
          </li>
        }
        @if (a.papelera_bytes > 0) {
          <li class="nube-cuota__papelera">
            <i class="ri-delete-bin-line" aria-hidden="true"></i> En la papelera
            <span class="nube-cuota__valor">{{ bytes(a.papelera_bytes) }}</span>
          </li>
        }
      </ul>
      @if (nivel() !== 'normal') {
        <p class="nube-cuota__aviso" role="status">
          <i class="ri-alert-line" aria-hidden="true"></i>
          {{
            nivel() === 'critico'
              ? 'La nube está casi llena. Vacíe la papelera o elimine archivos que ya no necesiten para poder seguir subiendo.'
              : 'La nube pasó el 80 % de su capacidad. Conviene revisar la papelera y los archivos que ya no se usan.'
          }}
        </p>
      }
    </section>
  `,
})
export class BarraAlmacenamientoComponent {
  readonly datos = input.required<AlmacenamientoNube>();

  readonly bytes = formatearBytes;

  readonly porcentaje = computed(() => {
    const a = this.datos();
    return a.capacidad_bytes
      ? Math.min(100, Math.round((a.usado_bytes / a.capacidad_bytes) * 100))
      : 0;
  });

  readonly nivel = computed(() =>
    this.porcentaje() >= 95 ? 'critico' : this.porcentaje() >= 80 ? 'alerta' : 'normal',
  );

  readonly segmentos = computed(() => {
    const a = this.datos();
    let personas = 0;
    return a.desglose.map((d) => ({
      ...d,
      color:
        d.tipo === 'COMPARTIDO' ? COLORES[0] : COLORES[1 + (personas++ % (COLORES.length - 1))],
      // Un mínimo visible para quien ocupa muy poco, sin pasar del total.
      ancho:
        a.capacidad_bytes && d.usado_bytes > 0
          ? Math.max(0.6, (d.usado_bytes / a.capacidad_bytes) * 100)
          : 0,
    }));
  });
}
