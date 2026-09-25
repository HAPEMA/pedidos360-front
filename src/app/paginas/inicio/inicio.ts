import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SesionService } from '../../core/sesion.service';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink],
  template: `
    <section class="portada">
      <h1>Bienvenido a Pedidos360</h1>
      <p>
        La tienda de fauna: busca una especie por su nombre en inglés, revisa su ficha (taxonomía,
        hábitat, dieta, velocidad y ubicaciones) y haz tu pedido.
      </p>

      @if (sesion.autenticado()) {
        <p>
          Hola, <strong>{{ sesion.estado().usuario }}</strong
          >. ¿Qué quieres hacer hoy?
        </p>
        <div class="acciones">
          <a class="boton" routerLink="/tienda">Ir a la tienda</a>
          <a class="boton boton--secundario" routerLink="/buscar">Buscar una especie</a>
          <a class="boton boton--secundario" routerLink="/mis-pedidos">Ver mis pedidos</a>
        </div>
      } @else {
        <div class="acciones">
          <button type="button" class="boton" (click)="iniciarSesion()" [disabled]="redirigiendo()">
            Iniciar sesión
          </button>
          <button
            type="button"
            class="boton boton--secundario"
            (click)="registrarse()"
            [disabled]="redirigiendo()"
          >
            Crear cuenta
          </button>
        </div>
        @if (redirigiendo()) {
          <p class="cargando" role="status">Redirigiendo a Amazon Cognito…</p>
        }
        @if (error()) {
          <p class="mensaje mensaje--error" role="alert">{{ error() }}</p>
        }
        <p class="ayuda">
          El inicio de sesión se hace en Amazon Cognito (Managed Login) con OAuth 2.0 Authorization
          Code + PKCE.
        </p>
      }
    </section>
  `,
  styles: `
    .portada {
      max-width: 42rem;
      padding-block: 2rem;
    }
    h1 {
      font-size: clamp(1.8rem, 4vw, 2.6rem);
      margin-top: 0;
    }
  `,
})
export class Inicio {
  protected readonly sesion = inject(SesionService);
  protected readonly redirigiendo = signal(false);
  protected readonly error = signal<string | null>(null);

  protected async iniciarSesion(): Promise<void> {
    this.redirigiendo.set(true);
    this.error.set(null);
    try {
      await this.sesion.iniciarSesion();
    } catch {
      this.redirigiendo.set(false);
      this.error.set('No se pudo iniciar sesión. Revisa la configuración de Cognito.');
    }
  }

  protected registrarse(): void {
    this.redirigiendo.set(true);
    this.sesion.registrarse();
  }
}
