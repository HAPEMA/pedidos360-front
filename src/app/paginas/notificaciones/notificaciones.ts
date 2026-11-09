import { Component, OnInit, inject, signal } from '@angular/core';
import { FechaPipe } from '../../compartido/pipes';
import { mensajeDe } from '../../core/mensaje-error';
import { NotificacionResponse, TipoNotificacion } from '../../core/modelos';
import { NotificacionesService } from '../../core/notificaciones.service';

const ETIQUETAS: Record<TipoNotificacion, string> = {
  PEDIDO_CREADO: 'Pedido creado',
  ANIMAL_ASIGNADO: 'Animal asignado',
};

@Component({
  selector: 'app-notificaciones',
  imports: [FechaPipe],
  template: `
    <div class="encabezado">
      <h1>Notificaciones</h1>
      <button
        type="button"
        class="boton boton--secundario"
        (click)="cargar()"
        [disabled]="cargando()"
      >
        Actualizar
      </button>
    </div>

    @if (errorAccion()) {
      <p class="mensaje mensaje--error" role="alert">{{ errorAccion() }}</p>
    }

    @if (cargando() && lista().length === 0) {
      <p class="cargando" role="status">Cargando notificaciones…</p>
    } @else if (error()) {
      <p class="mensaje mensaje--error" role="alert">
        {{ error() }}
        <button type="button" class="boton boton--secundario" (click)="cargar()">Reintentar</button>
      </p>
    } @else if (lista().length === 0) {
      <p class="mensaje mensaje--info">No tienes notificaciones por ahora.</p>
    } @else {
      <ul class="notificaciones">
        @for (n of lista(); track n.id) {
          <li class="notificacion" [class.notificacion--nueva]="!n.leida">
            <div class="notificacion__cabecera">
              <span class="badge" [class]="'badge--' + n.tipo">{{ etiqueta(n.tipo) }}</span>
              @if (!n.leida) {
                <span class="badge badge--admin">Nueva</span>
              }
              <time class="ayuda" [attr.datetime]="n.creadaEn">{{ n.creadaEn | fecha }}</time>
            </div>
            <p class="notificacion__mensaje">{{ n.mensaje }}</p>
            @if (!n.leida) {
              <button
                type="button"
                class="boton boton--secundario"
                (click)="marcarLeida(n)"
                [disabled]="marcando() === n.id"
              >
                {{ marcando() === n.id ? 'Marcando…' : 'Marcar como leída' }}
              </button>
            }
          </li>
        }
      </ul>
    }
  `,
  styles: `
    .encabezado {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    }
    .notificaciones {
      list-style: none;
      padding: 0;
      margin: 1rem 0 0;
      display: grid;
      gap: 0.75rem;
    }
    .notificacion {
      background: var(--color-superficie);
      border: 1px solid var(--color-borde);
      border-radius: var(--radio);
      padding: 0.9rem 1.1rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .notificacion--nueva {
      border-left: 5px solid var(--color-primario);
    }
    .notificacion__cabecera {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
    }
    .notificacion__cabecera time {
      margin: 0 0 0 auto;
    }
    .notificacion__mensaje {
      margin: 0;
    }
    .notificacion .boton {
      align-self: flex-start;
    }
    .badge--PEDIDO_CREADO {
      background: #fff4d6;
      color: #6b4d00;
    }
    .badge--ANIMAL_ASIGNADO {
      background: var(--color-exito-fondo);
      color: var(--color-exito);
    }
  `,
})
export class Notificaciones implements OnInit {
  private readonly servicio = inject(NotificacionesService);

  protected readonly lista = signal<NotificacionResponse[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);
  /** Error al marcar una notificación (no oculta la lista). */
  protected readonly errorAccion = signal<string | null>(null);
  /** Id de la notificación que se está marcando, para deshabilitar su botón. */
  protected readonly marcando = signal<number | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  protected etiqueta(tipo: TipoNotificacion): string {
    return ETIQUETAS[tipo] ?? tipo;
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.error.set(null);
    this.errorAccion.set(null);
    this.servicio.listar().subscribe({
      next: (notificaciones) => {
        this.lista.set(notificaciones);
        this.cargando.set(false);
        this.servicio.refrescarContador();
      },
      error: (err: unknown) => {
        this.error.set(mensajeDe(err));
        this.cargando.set(false);
      },
    });
  }

  protected marcarLeida(notificacion: NotificacionResponse): void {
    this.marcando.set(notificacion.id);
    this.errorAccion.set(null);
    this.servicio.marcarLeida(notificacion.id).subscribe({
      next: (actualizada) => {
        this.lista.update((l) => l.map((n) => (n.id === actualizada.id ? actualizada : n)));
        this.marcando.set(null);
      },
      error: (err: unknown) => {
        this.errorAccion.set(mensajeDe(err));
        this.marcando.set(null);
      },
    });
  }
}
