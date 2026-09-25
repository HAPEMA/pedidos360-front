import { Pipe, PipeTransform } from '@angular/core';
import { formatearCLP, formatearFecha } from '../core/formato';

/** Formatea un monto en pesos chilenos (Intl es-CL). */
@Pipe({ name: 'clp' })
export class ClpPipe implements PipeTransform {
  transform(monto: number): string {
    return formatearCLP(monto);
  }
}

/** Formatea una fecha con Intl es-CL. */
@Pipe({ name: 'fecha' })
export class FechaPipe implements PipeTransform {
  transform(fecha: string | Date | null): string {
    return formatearFecha(fecha);
  }
}
