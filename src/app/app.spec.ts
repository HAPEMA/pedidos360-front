import { TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { NotificacionesService } from './core/notificaciones.service';
import { EstadoSesion, SesionService } from './core/sesion.service';

function sesionFalsa(estado: Partial<EstadoSesion>) {
  const e = signal<EstadoSesion>({
    autenticado: false,
    usuario: null,
    email: null,
    grupos: [],
    scopes: [],
    expira: null,
    ...estado,
  });
  return {
    estado: e,
    autenticado: computed(() => e().autenticado),
    esAdmin: computed(() => e().grupos.includes('ADMIN')),
    iniciarSesion: () => Promise.resolve(),
    cerrarSesion: () => Promise.resolve(),
  };
}

async function crear(estado: Partial<EstadoSesion>): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    imports: [App],
    providers: [
      provideRouter([]),
      { provide: SesionService, useValue: sesionFalsa(estado) },
      // Sin HTTP real: el contador del navbar usa este servicio falso.
      {
        provide: NotificacionesService,
        useValue: {
          noLeidas: signal(3),
          refrescarContador: () => undefined,
          limpiarContador: () => undefined,
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('App', () => {
  it('sin sesión muestra el botón "Iniciar sesión" y no los links privados', async () => {
    const html = await crear({});
    expect(html.textContent).toContain('Iniciar sesión');
    expect(html.textContent).not.toContain('Mis pedidos');
    expect(html.textContent).not.toContain('Cerrar sesión');
  });

  it('con sesión muestra usuario, links y "Cerrar sesión"', async () => {
    const html = await crear({ autenticado: true, usuario: 'ana' });
    expect(html.textContent).toContain('ana');
    expect(html.textContent).toContain('Mis pedidos');
    expect(html.textContent).toContain('Cerrar sesión');
    expect(html.textContent).not.toContain('Administración');
  });

  it('con sesión muestra el link Notificaciones con el contador de no leídas', async () => {
    const html = await crear({ autenticado: true, usuario: 'ana' });
    expect(html.textContent).toContain('Notificaciones');
    expect(html.querySelector('.contador')?.textContent?.trim()).toBe('3');
  });

  it('sin sesión no muestra Notificaciones', async () => {
    const html = await crear({});
    expect(html.textContent).not.toContain('Notificaciones');
  });

  it('un ADMIN ve el link de Administración', async () => {
    const html = await crear({ autenticado: true, usuario: 'admin', grupos: ['ADMIN'] });
    expect(html.textContent).toContain('Administración');
  });
});
