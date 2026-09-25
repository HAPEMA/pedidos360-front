import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Ficha } from '../../compartido/ficha';
import { CatalogoService } from '../../core/catalogo.service';
import { mensajeDe } from '../../core/mensaje-error';
import { EspecieResponse, FichaResponse } from '../../core/modelos';
import { SesionService } from '../../core/sesion.service';
import { PublicarForm } from './publicar-form';

@Component({
  selector: 'app-buscar',
  imports: [FormsModule, RouterLink, Ficha, PublicarForm],
  template: `
    <h1>Buscar especie</h1>
    <form class="buscador" role="search" (ngSubmit)="buscar()">
      <div class="campo">
        <label for="nombre-especie">Nombre de la especie</label>
        <input
          id="nombre-especie"
          name="nombre"
          type="search"
          [(ngModel)]="nombre"
          aria-describedby="ayuda-buscar"
          autocomplete="off"
          required
        />
      </div>
      <button type="submit" class="boton" [disabled]="cargando() || nombre().trim() === ''">
        Buscar
      </button>
    </form>
    <p id="ayuda-buscar" class="ayuda">Busca en inglés: cheetah, lion, red fox</p>

    @if (mensaje()) {
      <p class="mensaje mensaje--exito" role="status">
        {{ mensaje() }} <a routerLink="/tienda">Ver en la tienda</a>
      </p>
    }

    @if (cargando()) {
      <p class="cargando" role="status">Buscando fichas…</p>
    } @else if (error()) {
      <p class="mensaje mensaje--error" role="alert">{{ error() }}</p>
    } @else if (resultados(); as lista) {
      @if (lista.length === 0) {
        <p class="mensaje mensaje--info">
          No se encontraron especies para «{{ ultimaBusqueda() }}». Prueba con otro nombre en
          inglés.
        </p>
      } @else {
        <p class="ayuda" role="status">
          {{ lista.length }} resultado(s) para «{{ ultimaBusqueda() }}»
        </p>
        <ul class="rejilla">
          @for (ficha of lista; track ficha.nombre) {
            <li class="tarjeta">
              <h2>
                {{ ficha.nombre }}
                @if (ficha.enVenta) {
                  <span class="badge">En la tienda</span>
                }
              </h2>
              <app-ficha [ficha]="ficha" />
              @if (sesion.esAdmin() && !ficha.enVenta) {
                <div class="tarjeta__pie">
                  <app-publicar-form [ficha]="ficha" (publicado)="alPublicar(ficha, $event)" />
                </div>
              }
            </li>
          }
        </ul>
      }
    }
  `,
  styles: `
    .buscador {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 0.75rem;
    }
    .buscador .campo {
      flex: 1 1 16rem;
      max-width: 28rem;
    }
  `,
})
export class Buscar {
  private readonly catalogo = inject(CatalogoService);
  protected readonly sesion = inject(SesionService);

  protected readonly nombre = signal('');
  protected readonly ultimaBusqueda = signal('');
  protected readonly resultados = signal<FichaResponse[] | null>(null);
  protected readonly cargando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly mensaje = signal<string | null>(null);

  protected buscar(): void {
    const nombre = this.nombre().trim();
    if (nombre === '') {
      return;
    }
    this.cargando.set(true);
    this.error.set(null);
    this.mensaje.set(null);
    this.ultimaBusqueda.set(nombre);
    this.catalogo.buscar(nombre).subscribe({
      next: (fichas) => {
        this.resultados.set(fichas);
        this.cargando.set(false);
      },
      error: (err: unknown) => {
        this.resultados.set(null);
        this.error.set(mensajeDe(err));
        this.cargando.set(false);
      },
    });
  }

  protected alPublicar(ficha: FichaResponse, especie: EspecieResponse): void {
    this.resultados.update((lista) =>
      (lista ?? []).map((f) => (f === ficha ? { ...f, enVenta: true, especieId: especie.id } : f)),
    );
    this.mensaje.set(`«${especie.nombreEs}» quedó publicada en la tienda.`);
  }
}
