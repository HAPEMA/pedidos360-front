import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CrearPedidoRequest, PedidoResponse } from './modelos';

/** Cliente de ms-pedidos (a través de API Gateway). */
@Injectable({ providedIn: 'root' })
export class PedidosService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/pedidos`;

  /** ADMIN recibe todos los pedidos; el resto, solo los propios. */
  listar(): Observable<PedidoResponse[]> {
    return this.http.get<PedidoResponse[]>(this.base);
  }

  comprar(body: CrearPedidoRequest): Observable<PedidoResponse> {
    return this.http.post<PedidoResponse>(this.base, body);
  }

  /** PENDIENTE → ASIGNADO. Solo el dueño del pedido o un ADMIN; 409 si el estado no corresponde. */
  asignar(id: number): Observable<PedidoResponse> {
    return this.http.post<PedidoResponse>(`${this.base}/${id}/asignar`, null);
  }

  /** ASIGNADO → CONFIRMADO (genera el ticket). Solo el dueño o un ADMIN; 409 si no está asignado. */
  confirmar(id: number): Observable<PedidoResponse> {
    return this.http.post<PedidoResponse>(`${this.base}/${id}/confirmar`, null);
  }

  /** Solo ADMIN. Responde 204. */
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
