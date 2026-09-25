import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { from, switchMap } from 'rxjs';
import { environment } from '../../environments/environment';
import { SesionService } from './sesion.service';

/** true si la URL pertenece a la API de Pedidos360 (environment.apiUrl). */
export function esUrlDeLaApi(url: string): boolean {
  return (
    url === environment.apiUrl ||
    url.startsWith(`${environment.apiUrl}/`) ||
    url.startsWith(`${environment.apiUrl}?`)
  );
}

/**
 * Agrega "Authorization: Bearer <accessToken>" SOLO a las peticiones hacia
 * environment.apiUrl, para no filtrar el token a otros dominios.
 * Sin sesión la petición sale sin header y es el servidor quien responde 401.
 *
 * OJO: esto NO es seguridad. Es comodidad del cliente; la protección real la
 * hacen API Gateway (authorizer de Cognito) y Spring (validación del JWT,
 * scopes y grupos).
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!esUrlDeLaApi(req.url)) {
    return next(req);
  }
  const sesion = inject(SesionService);
  return from(sesion.obtenerAccessToken()).pipe(
    switchMap((token) =>
      next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req),
    ),
  );
};
