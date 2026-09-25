import { TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { App } from './app';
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
    providers: [provideRouter([]), { provide: SesionService, useValue: sesionFalsa(estado) }],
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

  it('un ADMIN ve el link de Administración', async () => {
    const html = await crear({ autenticado: true, usuario: 'admin', grupos: ['ADMIN'] });
    expect(html.textContent).toContain('Administración');
  });
});
