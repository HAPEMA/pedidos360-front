import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { ClpPipe, FechaPipe } from '../../compartido/pipes';
import { mensajeDe } from '../../core/mensaje-error';
import { PedidoResponse } from '../../core/modelos';
import { PedidosService } from '../../core/pedidos.service';
import { SesionService } from '../../core/sesion.service';

@Component({
  selector: 'app-mis-pedidos',
  imports: [RouterLink, ClpPipe, FechaPipe],
  template: `
    <h1>Mis pedidos</h1>
    @if (sesion.esAdmin()) {
      <p class="ayuda">
        Como ADMIN la API te devuelve todos los pedidos; aquí se muestran solo los tuyos. Revisa
        todos en <a routerLink="/admin">Administración</a>.
      </p>
    }

    @if (aviso()) {
      <p class="mensaje mensaje--exito" role="status">{{ aviso() }}</p>
    }
    @if (errorAccion()) {
      <p class="mensaje mensaje--error" role="alert">{{ errorAccion() }}</p>
    }

    @if (cargando()) {
      <p class="cargando" role="status">Cargando pedidos…</p>
    } @else if (error()) {
      <p class="mensaje mensaje--error" role="alert">{{ error() }}</p>
    } @else if (misPedidos().length === 0) {
      <p class="mensaje mensaje--info">
        Aún no tienes pedidos. <a routerLink="/tienda">Ir a la tienda</a>
      </p>
    } @else {
      <div class="tabla-scroll">
        <table>
          <caption class="visualmente-oculto">
            Pedidos realizados
          </caption>
          <thead>
            <tr>
              <th scope="col">N°</th>
              <th scope="col">Especie</th>
              <th scope="col" class="numero">Cantidad</th>
              <th scope="col" class="numero">Precio unitario</th>
              <th scope="col" class="numero">Total</th>
              <th scope="col">Estado</th>
              <th scope="col">Fecha</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (pedido of misPedidos(); track pedido.id) {
              <tr>
                <td>{{ pedido.id }}</td>
                <td>{{ pedido.especieNombre }}</td>
                <td class="numero">{{ pedido.cantidad }}</td>
                <td class="numero">{{ pedido.precioUnitario | clp }}</td>
                <td class="numero">{{ pedido.total | clp }}</td>
                <td>
                  <span class="badge" [class]="'badge--' + pedido.estado">{{ pedido.estado }}</span>
                </td>
                <td>{{ pedido.creadoEn | fecha }}</td>
                <td>
                  @if (pedido.estado === 'PENDIENTE') {
                    <button type="button" class="boton" [disabled]="ocupado() === pedido.id"
                      (click)="asignar(pedido.id)">Asignar</button>
                  } @else if (pedido.estado === 'ASIGNADO') {
                    <button type="button" class="boton" [disabled]="ocupado() === pedido.id"
                      (click)="confirmar(pedido.id)">Confirmar adopción</button>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class MisPedidos implements OnInit {
  private readonly pedidos = inject(PedidosService);
  protected readonly sesion = inject(SesionService);

  private readonly todos = signal<PedidoResponse[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly ocupado = signal<number | null>(null);
  protected readonly aviso = signal<string | null>(null);
  protected readonly errorAccion = signal<string | null>(null);

  /** Un ADMIN recibe todos los pedidos: se filtran los creados por él. */
  protected readonly misPedidos = computed(() => {
    const lista = this.todos();
    if (!this.sesion.esAdmin()) {
      return lista;
    }
    const { usuario, email } = this.sesion.estado();
    const sub = this.sesion.payloadAccess()?.['sub'];
    const identidades = new Set([usuario, email, typeof sub === 'string' ? sub : null]);
    return lista.filter((p) => identidades.has(p.creadoPor));
  });

  protected asignar(id: number): void {
    this.ejecutar(id, this.pedidos.asignar(id), 'Animal asignado.');
  }

  protected confirmar(id: number): void {
    this.ejecutar(id, this.pedidos.confirmar(id), 'Adopción confirmada. Tu ticket ya se está generando.');
  }

  private ejecutar(id: number, op: Observable<PedidoResponse>, exito: string): void {
    this.ocupado.set(id);
    this.aviso.set(null);
    this.errorAccion.set(null);
    op.subscribe({
      next: (actualizado) => {
        this.todos.update((lista) => lista.map((p) => (p.id === actualizado.id ? actualizado : p)));
        this.aviso.set(exito);
        this.ocupado.set(null);
      },
      error: (err: unknown) => {
        this.errorAccion.set(mensajeDe(err));
        this.ocupado.set(null);
      },
    });
  }

  ngOnInit(): void {
    this.pedidos.listar().subscribe({
      next: (pedidos) => {
        this.todos.set(pedidos);
        this.cargando.set(false);
      },
      error: (err: unknown) => {
        this.error.set(mensajeDe(err));
        this.cargando.set(false);
      },
    });
  }
}
