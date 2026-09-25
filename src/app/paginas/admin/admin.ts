import { Component, OnInit, inject, signal } from '@angular/core';
import { ClpPipe, FechaPipe } from '../../compartido/pipes';
import { mensajeDe } from '../../core/mensaje-error';
import { PedidoResponse } from '../../core/modelos';
import { PedidosService } from '../../core/pedidos.service';

@Component({
  selector: 'app-admin',
  imports: [ClpPipe, FechaPipe],
  template: `
    <div class="encabezado">
      <h1>Administración · Todos los pedidos</h1>
      <button
        type="button"
        class="boton boton--secundario"
        (click)="cargar()"
        [disabled]="cargando()"
      >
        Actualizar
      </button>
    </div>

    @if (exito()) {
      <p class="mensaje mensaje--exito" role="status">{{ exito() }}</p>
    }
    @if (errorEliminar()) {
      <p class="mensaje mensaje--error" role="alert">{{ errorEliminar() }}</p>
    }

    @if (cargando()) {
      <p class="cargando" role="status">Cargando pedidos…</p>
    } @else if (error()) {
      <p class="mensaje mensaje--error" role="alert">{{ error() }}</p>
    } @else if (pedidos().length === 0) {
      <p class="mensaje mensaje--info">No hay pedidos registrados.</p>
    } @else {
      <div class="tabla-scroll">
        <table>
          <caption class="visualmente-oculto">
            Todos los pedidos
          </caption>
          <thead>
            <tr>
              <th scope="col">N°</th>
              <th scope="col">Especie</th>
              <th scope="col" class="numero">Cantidad</th>
              <th scope="col" class="numero">Total</th>
              <th scope="col">Estado</th>
              <th scope="col">Creado por</th>
              <th scope="col">Fecha</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (pedido of pedidos(); track pedido.id) {
              <tr>
                <td>{{ pedido.id }}</td>
                <td>{{ pedido.especieNombre }}</td>
                <td class="numero">{{ pedido.cantidad }}</td>
                <td class="numero">{{ pedido.total | clp }}</td>
                <td>
                  <span class="badge" [class]="'badge--' + pedido.estado">{{ pedido.estado }}</span>
                </td>
                <td>{{ pedido.creadoPor }}</td>
                <td>{{ pedido.creadoEn | fecha }}</td>
                <td>
                  @if (porConfirmar() === pedido.id) {
                    <div
                      class="acciones"
                      role="group"
                      [attr.aria-label]="'Confirmar eliminación del pedido ' + pedido.id"
                    >
                      <span>¿Eliminar?</span>
                      <button
                        type="button"
                        class="boton boton--peligro"
                        (click)="eliminar(pedido)"
                        [disabled]="eliminando()"
                      >
                        {{ eliminando() ? 'Eliminando…' : 'Sí, eliminar' }}
                      </button>
                      <button
                        type="button"
                        class="boton boton--secundario"
                        (click)="porConfirmar.set(null)"
                        [disabled]="eliminando()"
                      >
                        Cancelar
                      </button>
                    </div>
                  } @else {
                    <button
                      type="button"
                      class="boton boton--secundario"
                      (click)="pedirConfirmacion(pedido.id)"
                      [attr.aria-label]="'Eliminar pedido ' + pedido.id"
                    >
                      Eliminar
                    </button>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: `
    .encabezado {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
    }
    .acciones {
      flex-wrap: nowrap;
    }
  `,
})
export class Admin implements OnInit {
  private readonly servicio = inject(PedidosService);

  protected readonly pedidos = signal<PedidoResponse[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly porConfirmar = signal<number | null>(null);
  protected readonly eliminando = signal(false);
  protected readonly exito = signal<string | null>(null);
  protected readonly errorEliminar = signal<string | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.error.set(null);
    this.servicio.listar().subscribe({
      next: (pedidos) => {
        this.pedidos.set(pedidos);
        this.cargando.set(false);
      },
      error: (err: unknown) => {
        this.error.set(mensajeDe(err));
        this.cargando.set(false);
      },
    });
  }

  protected pedirConfirmacion(id: number): void {
    this.porConfirmar.set(id);
    this.exito.set(null);
    this.errorEliminar.set(null);
  }

  protected eliminar(pedido: PedidoResponse): void {
    this.eliminando.set(true);
    this.servicio.eliminar(pedido.id).subscribe({
      next: () => {
        this.pedidos.update((lista) => lista.filter((p) => p.id !== pedido.id));
        this.exito.set(`Pedido #${pedido.id} eliminado.`);
        this.porConfirmar.set(null);
        this.eliminando.set(false);
      },
      error: (err: unknown) => {
        this.errorEliminar.set(mensajeDe(err));
        this.eliminando.set(false);
      },
    });
  }
}
