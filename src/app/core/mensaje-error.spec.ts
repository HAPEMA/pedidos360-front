import { HttpErrorResponse } from '@angular/common/http';
import { mensajeDe, mensajeDeError } from './mensaje-error';

function error(status: number, cuerpo: unknown = null): HttpErrorResponse {
  return new HttpErrorResponse({ status, error: cuerpo });
}

describe('mensajeDeError', () => {
  it('status 0: problema de conexión o CORS', () => {
    expect(mensajeDeError(error(0))).toBe(
      'No se pudo conectar con la API (revisa CORS o tu conexión)',
    );
  });

  it('401: sesión expirada', () => {
    expect(mensajeDeError(error(401, { status: 401, error: 'Unauthorized' }))).toBe(
      'Tu sesión expiró. Vuelve a iniciar sesión',
    );
  });

  it('403: sin permisos', () => {
    expect(mensajeDeError(error(403))).toBe('No tienes permisos para esta operación');
  });

  it('404, 409 y 422 usan el mensaje del backend si viene', () => {
    expect(mensajeDeError(error(404, { status: 404, error: 'Especie no encontrada' }))).toBe(
      'Especie no encontrada',
    );
    expect(mensajeDeError(error(409, { status: 409, error: 'La especie ya está publicada' }))).toBe(
      'La especie ya está publicada',
    );
    expect(mensajeDeError(error(422, { status: 422, error: 'Stock insuficiente' }))).toBe(
      'Stock insuficiente',
    );
  });

  it('404, 409 y 422 tienen un mensaje por defecto sin cuerpo del backend', () => {
    expect(mensajeDeError(error(404))).toBe('No se encontró el recurso solicitado');
    expect(mensajeDeError(error(409, 'texto plano'))).toBe(
      'La operación entra en conflicto con el estado actual',
    );
    expect(mensajeDeError(error(422))).toBe('No se pudo procesar la solicitud');
  });

  it('incluye los detalles del backend', () => {
    const cuerpo = { status: 400, error: 'Datos inválidos', detalles: ['cantidad: máximo 5'] };
    expect(mensajeDeError(error(400, cuerpo))).toBe('Datos inválidos: cantidad: máximo 5');
  });

  it('502: servicio de fichas caído', () => {
    expect(mensajeDeError(error(502))).toBe('El servicio de fichas no respondió. Intenta de nuevo');
  });

  it('mensajeDe acepta errores que no son HTTP', () => {
    expect(mensajeDe(new Error('x'))).toBe('Ocurrió un error inesperado');
  });
});
