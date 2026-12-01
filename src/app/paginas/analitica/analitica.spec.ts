import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { AnaliticaService, DatosAnalitica } from '../../core/analitica.service';
import { Analitica } from './analitica';

const DATOS: DatosAnalitica = {
  panel: {
    estado: {
      pedidos: 2,
      porEstado: { PENDIENTE: 2 },
      ejemplaresPorEspecie: { Perro: 3 },
      montoConfirmado: 0,
      montoEnCurso: 3000,
    },
    actividad: {
      desde: '2026-12-01T00:00:00Z',
      procesados: 2,
      duplicados: 0,
      porTipo: { PEDIDO_CREADO: 2 },
      porParticion: { '0': 2 },
    },
  },
  eventos: [],
  errores: [],
};

describe('Analitica', () => {
  async function crear(servicio: Partial<AnaliticaService>) {
    TestBed.configureTestingModule({
      imports: [Analitica],
      providers: [{ provide: AnaliticaService, useValue: servicio }],
    });
    const fixture = TestBed.createComponent(Analitica);
    fixture.detectChanges();
    await new Promise((resolver) => setTimeout(resolver, 20));
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra las cifras consumidas', async () => {
    const html = await crear({ cargar: () => of(DATOS) });
    expect(html.textContent).toContain('Pedidos vigentes');
    expect(html.textContent).toContain('Perro');
    expect(html.textContent).toContain('Partición 0');
  });

  it('muestra el error si la API falla', async () => {
    const html = await crear({ cargar: () => throwError(() => new Error('caída')) });
    expect(html.querySelector('[role="alert"]')).not.toBeNull();
  });
});
