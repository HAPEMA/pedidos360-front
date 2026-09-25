import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Hub } from 'aws-amplify/utils';
import { fetchAuthSession, signInWithRedirect, signOut } from 'aws-amplify/auth';
import { environment } from '../../environments/environment';

export interface EstadoSesion {
  autenticado: boolean;
  usuario: string | null;
  email: string | null;
  grupos: string[];
  scopes: string[];
  expira: Date | null;
}

export type PayloadToken = Record<string, unknown>;

const SIN_SESION: EstadoSesion = {
  autenticado: false,
  usuario: null,
  email: null,
  grupos: [],
  scopes: [],
  expira: null,
};

function texto(valor: unknown): string | null {
  return typeof valor === 'string' ? valor : null;
}

function listaDeTextos(valor: unknown): string[] {
  return Array.isArray(valor) ? valor.filter((v): v is string => typeof v === 'string') : [];
}

/**
 * Único punto de la aplicación que usa AWS Amplify.
 * Amplify implementa Authorization Code + PKCE contra Cognito Managed Login
 * y guarda/renueva los tokens.
 */
@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly router = inject(Router);

  private readonly _estado = signal<EstadoSesion>(SIN_SESION);
  private readonly _payloadAccess = signal<PayloadToken | null>(null);

  readonly estado = this._estado.asReadonly();
  /** Payload decodificado del access token (solo para mostrarlo en /sesion). */
  readonly payloadAccess = this._payloadAccess.asReadonly();
  readonly autenticado = computed(() => this._estado().autenticado);
  readonly esAdmin = computed(() => this._estado().grupos.includes('ADMIN'));

  constructor() {
    Hub.listen('auth', ({ payload }) => {
      switch (payload.event) {
        case 'signInWithRedirect':
          // Amplify terminó de canjear el code por tokens en /oauth2/token.
          void this.refrescar().then(() => this.router.navigateByUrl('/tienda'));
          break;
        case 'tokenRefresh':
          void this.refrescar();
          break;
        case 'signedOut':
        case 'tokenRefresh_failure':
          this.limpiar();
          break;
      }
    });
    void this.refrescar();
  }

  /**
   * Lee la sesión actual. fetchAuthSession espera un canje OAuth en curso y
   * renueva el access token con el refresh token cuando expiró.
   */
  async refrescar(forzar = false): Promise<EstadoSesion> {
    try {
      const sesion = await fetchAuthSession({ forceRefresh: forzar });
      const access = sesion.tokens?.accessToken;
      if (!access) {
        this.limpiar();
        return this._estado();
      }
      const payload: PayloadToken = { ...access.payload };
      const exp = typeof payload['exp'] === 'number' ? payload['exp'] : null;
      const scope = texto(payload['scope']);
      this._payloadAccess.set(payload);
      this._estado.set({
        autenticado: true,
        usuario: texto(payload['username']),
        email: texto(sesion.tokens?.idToken?.payload['email']),
        grupos: listaDeTextos(payload['cognito:groups']),
        scopes: scope ? scope.split(' ').filter((s) => s !== '') : [],
        expira: exp !== null ? new Date(exp * 1000) : null,
      });
    } catch {
      this.limpiar();
    }
    return this._estado();
  }

  /** Access token vigente (renovado si hace falta) o null si no hay sesión. */
  async obtenerAccessToken(): Promise<string | null> {
    try {
      const sesion = await fetchAuthSession();
      return sesion.tokens?.accessToken?.toString() ?? null;
    } catch {
      return null;
    }
  }

  /** Redirige a /oauth2/authorize de Cognito con code_challenge (S256) y state. */
  async iniciarSesion(): Promise<void> {
    try {
      await signInWithRedirect();
    } catch (error) {
      // Si ya había sesión, Amplify lanza UserAlreadyAuthenticatedException.
      if (error instanceof Error && error.name === 'UserAlreadyAuthenticatedException') {
        await this.refrescar();
        await this.router.navigateByUrl('/tienda');
        return;
      }
      throw error;
    }
  }

  /**
   * Abre la pantalla de registro de Managed Login. Tras confirmar la cuenta,
   * Cognito vuelve a la app y el usuario inicia sesión con PKCE.
   */
  registrarse(): void {
    const { domain, clientId, redirect } = environment.cognito;
    const params = new URLSearchParams({
      client_id: clientId,
      response_type: 'code',
      scope: environment.scopes.join(' '),
      redirect_uri: redirect,
    });
    window.location.assign(`https://${domain}/signup?${params.toString()}`);
  }

  /** Borra los tokens locales y cierra la sesión en Cognito (/logout). */
  async cerrarSesion(): Promise<void> {
    this.limpiar();
    await signOut();
  }

  private limpiar(): void {
    this._estado.set(SIN_SESION);
    this._payloadAccess.set(null);
  }
}
