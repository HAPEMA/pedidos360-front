import { Component, input } from '@angular/core';
import { DatosFicha } from '../core/modelos';

/** Muestra la ficha de un animal (taxonomía, hábitat, dieta, velocidad, ubicaciones). */
@Component({
  selector: 'app-ficha',
  template: `
    <dl class="ficha">
      <dt>Nombre científico</dt>
      <dd>
        <em>{{ ficha().nombreCientifico ?? '—' }}</em>
      </dd>
      <dt>Hábitat</dt>
      <dd>{{ ficha().habitat ?? '—' }}</dd>
      <dt>Dieta</dt>
      <dd>{{ ficha().dieta ?? '—' }}</dd>
      <dt>Velocidad máxima</dt>
      <dd>{{ ficha().velocidadMaxima ?? '—' }}</dd>
      <dt>Esperanza de vida</dt>
      <dd>{{ ficha().esperanzaVida ?? '—' }}</dd>
      <dt>Ubicaciones</dt>
      <dd>{{ ficha().ubicaciones.length ? ficha().ubicaciones.join(', ') : '—' }}</dd>
    </dl>
  `,
  styles: `
    .ficha {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: 0.3rem 0.75rem;
      margin: 0;
      font-size: 0.95rem;
    }
    dt {
      font-weight: 600;
      color: var(--color-texto-suave);
    }
    dd {
      margin: 0;
    }
  `,
})
export class Ficha {
  readonly ficha = input.required<DatosFicha>();
}
