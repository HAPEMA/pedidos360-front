import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { ContadorNoLeidas, NotificacionResponse } from './modelos';

/** Cada cuánto se consulta el contador de no leídas (polling simple). */
export const INTERVALO_CONTADOR_MS = 30_000;

/**
 * Cliente de ms-notificaciones (a través de API Gateway). El token lo agrega authInterceptor.
 * Guarda el contador de no leídas en un signal para que el navbar y la página lo compartan.
 */
@Injectable({ providedIn: 'root' })
export class NotificacionesService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/notificaciones`;

  private readonly _noLeidas = signal(0);
  readonly noLeidas = this._noLeidas.asReadonly();

  /** Solo las del usuario autenticado (el servidor filtra por el claim sub). */
  listar(): Observable<NotificacionResponse[]> {
    return this.http.get<NotificacionResponse[]>(this.base);
  }

  /** Marca como leída y actualiza el contador. */
  marcarLeida(id: number): Observable<NotificacionResponse> {
    return this.http
      .patch<NotificacionResponse>(`${this.base}/${id}/leida`, {})
      .pipe(tap(() => this.refrescarContador()));
  }

  contarNoLeidas(): Observable<number> {
    return this.http
      .get<ContadorNoLeidas>(`${this.base}/no-leidas/count`)
      .pipe(map((r) => r.count));
  }

  /** Actualiza el signal; si falla conserva el último valor (el polling reintenta solo). */
  refrescarContador(): void {
    this.contarNoLeidas().subscribe({
      next: (cantidad) => this._noLeidas.set(cantidad),
      error: () => undefined,
    });
  }

  limpiarContador(): void {
    this._noLeidas.set(0);
  }
}
