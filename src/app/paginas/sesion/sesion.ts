import { Component, computed, inject, signal } from '@angular/core';
import { FechaPipe } from '../../compartido/pipes';
import { SesionService } from '../../core/sesion.service';
import { environment } from '../../../environments/environment';

interface ResultadoPrueba {
  cargando: boolean;
  texto: string | null;
  ok: boolean;
}

const PRUEBA_INICIAL: ResultadoPrueba = { cargando: false, texto: null, ok: false };

@Component({
  selector: 'app-sesion',
  imports: [FechaPipe],
  template: `
    <h1>Mi sesión</h1>
    @let e = sesion.estado();
    <div class="tarjeta">
      <dl class="datos">
        <dt>Usuario</dt>
        <dd>{{ e.usuario ?? '—' }}</dd>
        <dt>Email</dt>
        <dd>{{ e.email ?? '—' }}</dd>
        <dt>Grupos</dt>
        <dd>{{ e.grupos.length ? e.grupos.join(', ') : '(ninguno)' }}</dd>
        <dt>Scopes</dt>
        <dd>
          @for (s of e.scopes; track s) {
            <code>{{ s }}</code
            >{{ $last ? '' : ' ' }}
          } @empty {
            —
          }
        </dd>
        <dt>Expira</dt>
        <dd>{{ e.expira | fecha }}</dd>
      </dl>
      <div class="acciones">
        <button
          type="button"
          class="boton boton--secundario"
          (click)="refrescar()"
          [disabled]="refrescando()"
        >
          {{ refrescando() ? 'Renovando…' : 'Renovar token' }}
        </button>
      </div>
    </div>

    <h2>Prueba contra la API</h2>
    <p class="ayuda">
      Llama a <code>GET {{ urlEspecies }}</code> con <code>fetch</code> manual (sin el interceptor):
      con el header Authorization debería responder 200; sin él, 401.
    </p>
    <div class="pruebas">
      <div class="tarjeta">
        <button type="button" class="boton" (click)="probar(true)" [disabled]="conToken().cargando">
          GET /especies con Authorization
        </button>
        <p aria-live="polite" [class.ok]="conToken().ok" class="resultado">
          {{ conToken().cargando ? 'Llamando…' : (conToken().texto ?? 'Sin ejecutar') }}
        </p>
      </div>
      <div class="tarjeta">
        <button
          type="button"
          class="boton"
          (click)="probar(false)"
          [disabled]="sinToken().cargando"
        >
          GET /especies sin Authorization
        </button>
        <p aria-live="polite" [class.ok]="sinToken().ok" class="resultado">
          {{ sinToken().cargando ? 'Llamando…' : (sinToken().texto ?? 'Sin ejecutar') }}
        </p>
      </div>
    </div>

    <h2>Payload del access token</h2>
    <pre tabindex="0" aria-label="Payload decodificado del access token">{{ payloadJson() }}</pre>
  `,
  styles: `
    .datos {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: 0.4rem 1rem;
      margin: 0;
    }
    dt {
      font-weight: 600;
    }
    dd {
      margin: 0;
      overflow-wrap: anywhere;
    }
    .pruebas {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 1rem;
    }
    .resultado {
      margin: 0;
      font-weight: 700;
      color: var(--color-error);
    }
    .resultado.ok {
      color: var(--color-exito);
    }
  `,
})
export class Sesion {
  protected readonly sesion = inject(SesionService);
  protected readonly urlEspecies = `${environment.apiUrl}/especies`;

  protected readonly refrescando = signal(false);
  protected readonly conToken = signal<ResultadoPrueba>(PRUEBA_INICIAL);
  protected readonly sinToken = signal<ResultadoPrueba>(PRUEBA_INICIAL);
  protected readonly payloadJson = computed(() =>
    JSON.stringify(this.sesion.payloadAccess() ?? {}, null, 2),
  );

  protected async refrescar(): Promise<void> {
    this.refrescando.set(true);
    await this.sesion.refrescar(true);
    this.refrescando.set(false);
  }

  /** Evidencia para la demo: la misma llamada con y sin "Authorization: Bearer". */
  protected async probar(conAuthorization: boolean): Promise<void> {
    const destino = conAuthorization ? this.conToken : this.sinToken;
    destino.set({ cargando: true, texto: null, ok: false });
    const headers: Record<string, string> = {};
    if (conAuthorization) {
      const token = await this.sesion.obtenerAccessToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    try {
      const respuesta = await fetch(this.urlEspecies, { headers });
      destino.set({
        cargando: false,
        texto: `HTTP ${respuesta.status} ${respuesta.statusText}`.trim(),
        ok: respuesta.ok,
      });
    } catch {
      // El navegador oculta el status si la respuesta no trae cabeceras CORS
      // (por ejemplo, un 401 de API Gateway sin Gateway Responses con CORS).
      destino.set({
        cargando: false,
        texto: 'Sin respuesta legible (status 0): error de red o CORS',
        ok: false,
      });
    }
  }
}
