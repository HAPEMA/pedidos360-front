const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });
const fechaHora = new Intl.DateTimeFormat('es-CL', { dateStyle: 'short', timeStyle: 'short' });

export function formatearCLP(monto: number): string {
  return clp.format(monto);
}

export function formatearFecha(fecha: string | Date | null): string {
  if (fecha === null) {
    return '—';
  }
  const valor = typeof fecha === 'string' ? new Date(fecha) : fecha;
  return Number.isNaN(valor.getTime()) ? String(fecha) : fechaHora.format(valor);
}
