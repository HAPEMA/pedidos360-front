import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from './sesion.service';

// Los guards solo mejoran la navegación (no mostrar pantallas inútiles).
// NO son seguridad: cualquiera puede saltárselos desde DevTools. La protección
// real está en API Gateway (authorizer de Cognito) y en los microservicios
// Spring, que validan el access token, sus scopes y el grupo ADMIN.

/** Requiere sesión iniciada; si no hay, envía a /inicio. */
export const authGuard: CanActivateFn = async () => {
  // inject() antes de cualquier await: después se pierde el contexto de inyección.
  const sesion = inject(SesionService);
  const router = inject(Router);
  const estado = await sesion.refrescar();
  return estado.autenticado ? true : router.createUrlTree(['/inicio']);
};

/** Requiere pertenecer al grupo ADMIN de Cognito; si no, envía a /tienda. */
export const adminGuard: CanActivateFn = async () => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  const estado = await sesion.refrescar();
  return estado.grupos.includes('ADMIN') ? true : router.createUrlTree(['/tienda']);
};
