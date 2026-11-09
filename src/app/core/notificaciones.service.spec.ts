import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../environments/environment';
import { authInterceptor } from './auth.interceptor';
import { NotificacionesService } from './notificaciones.service';
import { SesionService } from './sesion.service';

const esperar = () => new Promise<void>((resolve) => setTimeout(resolve));
const base = `${environment.apiUrl}/notificaciones`;

describe('NotificacionesService', () => {
  let servicio: NotificacionesService;
  let control: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        {
          provide: SesionService,
          useValue: { obtenerAccessToken: () => Promise.resolve('jwt-de-prueba') },
        },
      ],
    });
    servicio = TestBed.inject(NotificacionesService);
    control = TestBed.inject(HttpTestingController);
  });

  afterEach(() => control.verify());

  it('listar hace GET a la API de Gateway con el Bearer del interceptor', async () => {
    servicio.listar().subscribe();
    await esperar();
    const req = control.expectOne(base);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe('Bearer jwt-de-prueba');
    req.flush([]);
  });

  it('marcarLeida hace PATCH y luego refresca el contador', async () => {
    servicio.marcarLeida(7).subscribe();
    await esperar();
    const patch = control.expectOne(`${base}/7/leida`);
    expect(patch.request.method).toBe('PATCH');
    patch.flush({ id: 7, leida: true });

    await esperar();
    control.expectOne(`${base}/no-leidas/count`).flush({ count: 2 });
    expect(servicio.noLeidas()).toBe(2);
  });

  it('refrescarContador actualiza el signal y conserva el valor si falla', async () => {
    servicio.refrescarContador();
    await esperar();
    control.expectOne(`${base}/no-leidas/count`).flush({ count: 5 });
    expect(servicio.noLeidas()).toBe(5);

    servicio.refrescarContador();
    await esperar();
    control
      .expectOne(`${base}/no-leidas/count`)
      .flush({ status: 502, error: 'x' }, { status: 502, statusText: 'Bad Gateway' });
    expect(servicio.noLeidas()).toBe(5);
  });

  it('limpiarContador vuelve a 0', async () => {
    servicio.refrescarContador();
    await esperar();
    control.expectOne(`${base}/no-leidas/count`).flush({ count: 4 });
    servicio.limpiarContador();
    expect(servicio.noLeidas()).toBe(0);
  });
});
