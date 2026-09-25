import { HttpErrorResponse } from '@angular/common/http';
import { ErrorApi } from './modelos';

function esErrorApi(cuerpo: unknown): cuerpo is ErrorApi {
  return (
    typeof cuerpo === 'object' &&
    cuerpo !== null &&
    'error' in cuerpo &&
    typeof (cuerpo as { error: unknown }).error === 'string'
  );
}

/** Extrae el mensaje del backend ({ status, error, detalles? }) si viene. */
function mensajeDelBackend(cuerpo: unknown): string | null {
  if (!esErrorApi(cuerpo) || cuerpo.error.trim() === '') {
    return null;
  }
  const { detalles } = cuerpo;
  if (Array.isArray(detalles) && detalles.length > 0) {
    return `${cuerpo.error}: ${detalles.join(', ')}`;
  }
  if (detalles && !Array.isArray(detalles) && Object.keys(detalles).length > 0) {
    const texto = Object.entries(detalles)
      .map(([campo, msg]) => `${campo} ${msg}`)
      .join(', ');
    return `${cuerpo.error}: ${texto}`;
  }
  return cuerpo.error;
}

/** Traduce un error HTTP de la API a un mensaje para el usuario. */
export function mensajeDeError(error: HttpErrorResponse): string {
  const backend = mensajeDelBackend(error.error);
  switch (error.status) {
    case 0:
      return 'No se pudo conectar con la API (revisa CORS o tu conexión)';
    case 400:
      return backend ?? 'La solicitud no es válida';
    case 401:
      return 'Tu sesión expiró. Vuelve a iniciar sesión';
    case 403:
      return 'No tienes permisos para esta operación';
    case 404:
      return backend ?? 'No se encontró el recurso solicitado';
    case 409:
      return backend ?? 'La operación entra en conflicto con el estado actual';
    case 422:
      return backend ?? 'No se pudo procesar la solicitud';
    case 502:
      return 'El servicio de fichas no respondió. Intenta de nuevo';
    default:
      return backend ?? `Ocurrió un error inesperado (HTTP ${error.status})`;
  }
}

/** Igual que mensajeDeError, pero acepta cualquier valor capturado. */
export function mensajeDe(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    return mensajeDeError(error);
  }
  return 'Ocurrió un error inesperado';
}
