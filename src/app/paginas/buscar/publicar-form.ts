import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogoService } from '../../core/catalogo.service';
import { mensajeDe } from '../../core/mensaje-error';
import { EspecieResponse, FichaResponse } from '../../core/modelos';

/** Formulario (solo ADMIN) para publicar en la tienda una especie encontrada. */
@Component({
  selector: 'app-publicar-form',
  imports: [FormsModule],
  template: `
    <form class="publicar" (ngSubmit)="publicar()" #form="ngForm">
      <h3>Publicar en la tienda</h3>
      <div class="campo">
        <label [for]="id + '-nombre'">Nombre en español</label>
        <input
          [id]="id + '-nombre'"
          name="nombreEs"
          [(ngModel)]="nombreEs"
          required
          maxlength="100"
          autocomplete="off"
        />
      </div>
      <div class="publicar__fila">
        <div class="campo">
          <label [for]="id + '-precio'">Precio (CLP)</label>
          <input
            [id]="id + '-precio'"
            name="precio"
            type="number"
            [(ngModel)]="precio"
            required
            min="1"
            step="1"
          />
        </div>
        <div class="campo">
          <label [for]="id + '-stock'">Stock</label>
          <input
            [id]="id + '-stock'"
            name="stock"
            type="number"
            [(ngModel)]="stock"
            required
            min="0"
            step="1"
          />
        </div>
      </div>
      @if (error()) {
        <p class="mensaje mensaje--error" role="alert">{{ error() }}</p>
      }
      <button type="submit" class="boton" [disabled]="form.invalid || enviando()">
        {{ enviando() ? 'Publicando…' : 'Publicar en la tienda' }}
      </button>
    </form>
  `,
  styles: `
    .publicar {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }
    h3 {
      margin: 0;
      font-size: 1rem;
    }
    .publicar__fila {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.6rem;
    }
  `,
})
export class PublicarForm {
  private static contador = 0;
  private readonly catalogo = inject(CatalogoService);

  readonly ficha = input.required<FichaResponse>();
  readonly publicado = output<EspecieResponse>();

  protected readonly id = `publicar-${++PublicarForm.contador}`;
  protected readonly nombreEs = signal('');
  protected readonly precio = signal<number | null>(null);
  protected readonly stock = signal<number | null>(null);
  protected readonly enviando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected publicar(): void {
    const nombreEs = this.nombreEs().trim();
    const precio = this.precio();
    const stock = this.stock();
    if (nombreEs === '' || precio === null || stock === null || precio <= 0 || stock < 0) {
      this.error.set('Completa nombre, un precio mayor a 0 y un stock de 0 o más.');
      return;
    }
    this.enviando.set(true);
    this.error.set(null);
    this.catalogo.publicar({ nombreApi: this.ficha().nombre, nombreEs, precio, stock }).subscribe({
      next: (especie) => {
        this.enviando.set(false);
        this.publicado.emit(especie);
      },
      error: (err: unknown) => {
        this.enviando.set(false);
        this.error.set(mensajeDe(err));
      },
    });
  }
}
