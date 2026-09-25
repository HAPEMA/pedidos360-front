import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Ficha } from '../../compartido/ficha';
import { ClpPipe } from '../../compartido/pipes';
import { CatalogoService } from '../../core/catalogo.service';
import { formatearCLP } from '../../core/formato';
import { mensajeDe } from '../../core/mensaje-error';
import { CANTIDAD_MAXIMA, CANTIDAD_MINIMA, EspecieResponse } from '../../core/modelos';
import { PedidosService } from '../../core/pedidos.service';

@Component({
  selector: 'app-tienda',
  imports: [RouterLink, Ficha, ClpPipe],
  template: `
    <div class="encabezado">
      <h1>Tienda</h1>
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
      <p class="mensaje mensaje--exito" role="status">
        {{ exito() }} <a routerLink="/mis-pedidos">Ver mis pedidos</a>
      </p>
    }
    @if (errorCompra()) {
      <p class="mensaje mensaje--error" role="alert">{{ errorCompra() }}</p>
    }

    @if (cargando()) {
      <p class="cargando" role="status">Cargando especies…</p>
    } @else if (error()) {
      <p class="mensaje mensaje--error" role="alert">{{ error() }}</p>
    } @else if (especies().length === 0) {
      <p class="mensaje mensaje--info">
        Todavía no hay especies a la venta. Un administrador debe publicarlas desde
        <a routerLink="/buscar">Buscar</a>.
      </p>
    } @else {
      <ul class="rejilla">
        @for (especie of especies(); track especie.id) {
          <li class="tarjeta">
            <h2>{{ especie.nombreEs }}</h2>
            <p class="ayuda">{{ especie.nombreApi }}</p>
            <app-ficha [ficha]="especie" />
            <div class="tarjeta__pie">
              <p class="precio">
                <strong>{{ especie.precio | clp }}</strong>
                <span>
                  @if (especie.stock > 0) {
                    Stock: {{ especie.stock }}
                  } @else {
                    <span class="badge badge--CANCELADO">Agotado</span>
                  }
                </span>
              </p>
              @if (especie.stock > 0) {
                <div class="compra">
                  <div class="campo">
                    <label [for]="'cantidad-' + especie.id">Cantidad</label>
                    <select
                      [id]="'cantidad-' + especie.id"
                      [value]="cantidadDe(especie.id)"
                      (change)="cambiarCantidad(especie.id, $event)"
                    >
                      @for (n of opcionesCantidad(especie); track n) {
                        <option [value]="n">{{ n }}</option>
                      }
                    </select>
                  </div>
                  <button
                    type="button"
                    class="boton"
                    (click)="comprar(especie)"
                    [disabled]="comprando() === especie.id"
                  >
                    {{ comprando() === especie.id ? 'Comprando…' : 'Comprar' }}
                  </button>
                </div>
              }
            </div>
          </li>
        }
      </ul>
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
    .precio {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin: 0 0 0.75rem;
      font-size: 1.15rem;
    }
    .precio span {
      font-size: 0.95rem;
    }
    .compra {
      display: flex;
      align-items: flex-end;
      gap: 0.75rem;
    }
  `,
})
export class Tienda implements OnInit {
  private readonly catalogo = inject(CatalogoService);
  private readonly pedidos = inject(PedidosService);

  protected readonly especies = signal<EspecieResponse[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly cantidades = signal<Record<number, number>>({});
  protected readonly comprando = signal<number | null>(null);
  protected readonly exito = signal<string | null>(null);
  protected readonly errorCompra = signal<string | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.error.set(null);
    this.catalogo.especies().subscribe({
      next: (especies) => {
        this.especies.set(especies);
        this.cargando.set(false);
      },
      error: (err: unknown) => {
        this.error.set(mensajeDe(err));
        this.cargando.set(false);
      },
    });
  }

  protected opcionesCantidad(especie: EspecieResponse): number[] {
    const maximo = Math.min(CANTIDAD_MAXIMA, especie.stock);
    return Array.from({ length: maximo - CANTIDAD_MINIMA + 1 }, (_, i) => CANTIDAD_MINIMA + i);
  }

  protected cantidadDe(especieId: number): number {
    return this.cantidades()[especieId] ?? CANTIDAD_MINIMA;
  }

  protected cambiarCantidad(especieId: number, evento: Event): void {
    const valor = Number((evento.target as HTMLSelectElement).value);
    this.cantidades.update((c) => ({ ...c, [especieId]: valor }));
  }

  protected comprar(especie: EspecieResponse): void {
    const cantidad = this.cantidadDe(especie.id);
    if (cantidad < CANTIDAD_MINIMA || cantidad > CANTIDAD_MAXIMA) {
      this.errorCompra.set(`La cantidad debe estar entre ${CANTIDAD_MINIMA} y ${CANTIDAD_MAXIMA}.`);
      return;
    }
    this.comprando.set(especie.id);
    this.exito.set(null);
    this.errorCompra.set(null);
    this.pedidos.comprar({ especieId: especie.id, cantidad }).subscribe({
      next: (pedido) => {
        this.comprando.set(null);
        this.exito.set(
          `¡Pedido #${pedido.id} realizado! ${pedido.cantidad} × ${pedido.especieNombre}. ` +
            `Total: ${formatearCLP(pedido.total)}.`,
        );
        this.cantidades.update((c) => ({ ...c, [especie.id]: CANTIDAD_MINIMA }));
        this.cargar();
      },
      error: (err: unknown) => {
        this.comprando.set(null);
        this.errorCompra.set(mensajeDe(err));
      },
    });
  }
}
