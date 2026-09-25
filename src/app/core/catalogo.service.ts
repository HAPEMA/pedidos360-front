import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { EspecieResponse, FichaResponse, PublicarEspecieRequest } from './modelos';

/** Cliente de ms-catalogo (a través de API Gateway). */
@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  /** Busca fichas por nombre en inglés (ms-catalogo consulta api-ninjas por nosotros). */
  buscar(nombre: string): Observable<FichaResponse[]> {
    const params = new HttpParams().set('nombre', nombre);
    return this.http.get<FichaResponse[]>(`${this.base}/animales/buscar`, { params });
  }

  /** Especies publicadas en la tienda. */
  especies(): Observable<EspecieResponse[]> {
    return this.http.get<EspecieResponse[]>(`${this.base}/especies`);
  }

  /** Publica una especie en la tienda (solo ADMIN). */
  publicar(body: PublicarEspecieRequest): Observable<EspecieResponse> {
    return this.http.post<EspecieResponse>(`${this.base}/especies`, body);
  }
}
