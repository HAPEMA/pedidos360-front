import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin } from 'rxjs';
import { environment } from '../../environments/environment';
import { EventoAnalitica, MensajeFallido, PanelAnalitica } from './modelos';

export interface DatosAnalitica {
  panel: PanelAnalitica;
  eventos: EventoAnalitica[];
  errores: MensajeFallido[];
}

/** Cada cuánto se refresca el panel en vivo. */
export const INTERVALO_ANALITICA_MS = 3_000;

/** Cliente de ms-analitica (consumidor Kafka) a través de API Gateway. Solo ADMIN. */
@Injectable({ providedIn: 'root' })
export class AnaliticaService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/analitica`;

  cargar(): Observable<DatosAnalitica> {
    return forkJoin({
      panel: this.http.get<PanelAnalitica>(`${this.base}/resumen`),
      eventos: this.http.get<EventoAnalitica[]>(`${this.base}/eventos`),
      errores: this.http.get<MensajeFallido[]>(`${this.base}/errores`),
    });
  }
}
