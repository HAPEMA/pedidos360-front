import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { timer } from 'rxjs';
import { INTERVALO_CONTADOR_MS, NotificacionesService } from '../core/notificaciones.service';

/**
 * Globo con la cantidad de notificaciones sin leer. Vive solo mientras hay sesión (el navbar lo
 * dibuja dentro de @if autenticado): al crearse empieza el polling y al destruirse lo detiene.
 */
@Component({
  selector: 'app-contador-notificaciones',
  template: `
    @if (total() > 0) {
      <span class="contador" aria-hidden="true">{{ total() > 99 ? '99+' : total() }}</span>
      <span class="visualmente-oculto"> ({{ total() }} sin leer)</span>
    }
  `,
  styles: `
    .contador {
      display: inline-block;
      min-width: 1.35rem;
      margin-left: 0.3rem;
      padding: 0 0.4rem;
      border-radius: 999px;
      background: var(--color-foco);
      color: #2b1d00;
      font-size: 0.75rem;
      font-weight: 700;
      line-height: 1.35rem;
      text-align: center;
    }
  `,
})
export class ContadorNotificaciones {
  private readonly servicio = inject(NotificacionesService);
  protected readonly total = this.servicio.noLeidas;

  constructor() {
    // Primera consulta inmediata y luego cada 30 s; con la pestaña oculta no se consulta.
    timer(0, INTERVALO_CONTADOR_MS)
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        if (!document.hidden) {
          this.servicio.refrescarContador();
        }
      });
    inject(DestroyRef).onDestroy(() => this.servicio.limpiarContador());
  }
}
