import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { NotificacionResponse } from '../../core/modelos';
import { NotificacionesService } from '../../core/notificaciones.service';
import { Notificaciones } from './notificaciones';

const nueva: NotificacionResponse = {
  id: 1,
  tipo: 'PEDIDO_CREADO',
  mensaje: 'Tu pedido #1 fue creado',
  adopcionId: 1,
  leida: false,
  creadaEn: '2026-11-09T10:00:00Z',
};

function crear(
  listar: () => Observable<NotificacionResponse[]>,
  marcarLeida?: () => Observable<NotificacionResponse>,
) {
  TestBed.configureTestingModule({
    providers: [
      {
        provide: NotificacionesService,
        useValue: {
          listar,
          marcarLeida: marcarLeida ?? (() => of(nueva)),
          refrescarContador: () => undefined,
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(Notificaciones);
  return fixture;
}

describe('Notificaciones', () => {
  it('muestra tipo, mensaje y fecha de cada notificación', async () => {
    const fixture = crear(() => of([nueva]));
    await fixture.whenStable();
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain('Pedido creado');
    expect(texto).toContain('Tu pedido #1 fue creado');
    expect(texto).toContain('Marcar como leída');
  });

  it('muestra el estado vacío', async () => {
    const fixture = crear(() => of([]));
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'No tienes notificaciones',
    );
  });

  it('muestra el error del backend con opción de reintentar', async () => {
    const fixture = crear(() =>
      throwError(() => new HttpErrorResponse({ status: 403, statusText: 'Forbidden' })),
    );
    await fixture.whenStable();
    const html = fixture.nativeElement as HTMLElement;
    expect(html.querySelector('[role="alert"]')?.textContent).toContain('No tienes permisos');
    expect(html.textContent).toContain('Reintentar');
  });

  it('al marcar como leída quita el botón y la marca "Nueva"', async () => {
    const fixture = crear(
      () => of([nueva]),
      () => of({ ...nueva, leida: true }),
    );
    await fixture.whenStable();
    const html = fixture.nativeElement as HTMLElement;
    const boton = Array.from(html.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Marcar como leída'),
    );
    boton?.click();
    await fixture.whenStable();
    expect(html.textContent).not.toContain('Marcar como leída');
    expect(html.textContent).not.toContain('Nueva');
  });
});
