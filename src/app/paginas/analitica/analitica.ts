import { KeyValuePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, exhaustMap, of, timer } from 'rxjs';
import { ClpPipe, FechaPipe } from '../../compartido/pipes';
import {
  AnaliticaService,
  DatosAnalitica,
  INTERVALO_ANALITICA_MS,
} from '../../core/analitica.service';
import { mensajeDe } from '../../core/mensaje-error';

@Component({
  selector: 'app-analitica',
  imports: [ClpPipe, FechaPipe, KeyValuePipe],
  template: `
    <h1>Analítica en tiempo real</h1>
    <p class="ayuda">
      Datos consumidos desde Kafka. Se actualiza cada {{ intervalo / 1000 }} segundos.
    </p>

    @if (error()) {
      <p class="mensaje mensaje--error" role="alert">{{ error() }}</p>
    }

    @if (datos(); as d) {
      <ul class="rejilla cifras">
        <li class="tarjeta">
          <span class="ayuda">Pedidos vigentes</span><strong>{{ d.panel.estado.pedidos }}</strong>
        </li>
        <li class="tarjeta">
          <span class="ayuda">Monto confirmado</span
          ><strong>{{ d.panel.estado.montoConfirmado | clp }}</strong>
        </li>
        <li class="tarjeta">
          <span class="ayuda">Monto en curso</span
          ><strong>{{ d.panel.estado.montoEnCurso | clp }}</strong>
        </li>
        <li class="tarjeta">
          <span class="ayuda">Eventos procesados</span
          ><strong>{{ d.panel.actividad.procesados }}</strong>
        </li>
      </ul>

      <div class="rejilla">
        <section class="tarjeta">
          <h2>Pedidos por estado</h2>
          @for (e of d.panel.estado.porEstado | keyvalue; track e.key) {
            <div class="fila">
              <span class="badge" [class]="'badge--' + e.key">{{ e.key }}</span> {{ e.value }}
            </div>
          } @empty {
            <p class="ayuda">Sin pedidos todavía.</p>
          }
        </section>
        <section class="tarjeta">
          <h2>Ejemplares por especie</h2>
          @for (e of d.panel.estado.ejemplaresPorEspecie | keyvalue; track e.key) {
            <div class="fila">
              <span>{{ e.key }}</span> {{ e.value }}
            </div>
          } @empty {
            <p class="ayuda">Sin pedidos todavía.</p>
          }
        </section>
        <section class="tarjeta">
          <h2>Consumo por partición</h2>
          @for (p of d.panel.actividad.porParticion | keyvalue; track p.key) {
            <div class="fila">
              <span>Partición {{ p.key }}</span> {{ p.value }}
            </div>
          } @empty {
            <p class="ayuda">Aún no se han consumido eventos.</p>
          }
        </section>
      </div>

      <h2>Últimos eventos</h2>
      @if (d.eventos.length === 0) {
        <p class="mensaje mensaje--info">Crea un pedido y aparecerá aquí.</p>
      } @else {
        <div class="tabla-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Evento</th>
                <th scope="col" class="numero">Pedido</th>
                <th scope="col">Especie</th>
                <th scope="col" class="numero">Partición</th>
                <th scope="col" class="numero">Offset</th>
                <th scope="col" class="numero">Latencia</th>
                <th scope="col">Fecha</th>
              </tr>
            </thead>
            <tbody>
              @for (ev of d.eventos; track ev.particion + '-' + ev.offset) {
                <tr>
                  <td>{{ ev.tipo }}</td>
                  <td class="numero">{{ ev.pedidoId }}</td>
                  <td>{{ ev.especieNombre ?? '—' }}</td>
                  <td class="numero">{{ ev.particion }}</td>
                  <td class="numero">{{ ev.offset }}</td>
                  <td class="numero">{{ ev.latenciaMs }} ms</td>
                  <td>{{ ev.ocurridoEn | fecha }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <h2>Mensajes con error</h2>
      @if (d.errores.length === 0) {
        <p class="mensaje mensaje--info">Ningún mensaje ha terminado en el tópico de errores.</p>
      } @else {
        <ul class="errores">
          @for (m of d.errores; track m.particion + '-' + m.offset) {
            <li class="mensaje mensaje--error">
              <strong>{{ m.topicoOrigen }}</strong> · {{ m.recibidoEn | fecha }}<br />
              {{ m.causa }}<br />
              <code>{{ m.payload }}</code>
            </li>
          }
        </ul>
      }
    } @else if (!error()) {
      <p class="cargando" role="status">Cargando analítica…</p>
    }
  `,
  styles: `
    .cifras strong {
      font-size: 1.6rem;
    }
    .fila {
      display: flex;
      justify-content: space-between;
      gap: 0.5rem;
    }
    .errores {
      list-style: none;
      padding: 0;
    }
    code {
      overflow-wrap: anywhere;
    }
  `,
})
export class Analitica implements OnInit {
  private readonly servicio = inject(AnaliticaService);
  private readonly destruir = inject(DestroyRef);

  protected readonly intervalo = INTERVALO_ANALITICA_MS;
  protected readonly datos = signal<DatosAnalitica | null>(null);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    timer(0, INTERVALO_ANALITICA_MS)
      .pipe(
        exhaustMap(() =>
          this.servicio.cargar().pipe(
            catchError((err: unknown) => {
              this.error.set(mensajeDe(err));
              return of(null);
            }),
          ),
        ),
        takeUntilDestroyed(this.destruir),
      )
      .subscribe((datos) => {
        if (datos) {
          this.datos.set(datos);
          this.error.set(null);
        }
      });
  }
}
