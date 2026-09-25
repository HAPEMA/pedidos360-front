import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { authInterceptor } from './auth.interceptor';
import { SesionService } from './sesion.service';

/** Espera a que se resuelva la promesa del token dentro del interceptor. */
const esperar = () => new Promise<void>((resolve) => setTimeout(resolve));

describe('authInterceptor', () => {
  let http: HttpClient;
  let control: HttpTestingController;
  let token: string | null;

  beforeEach(() => {
    token = 'token-de-prueba';
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: SesionService, useValue: { obtenerAccessToken: () => Promise.resolve(token) } },
      ],
    });
    http = TestBed.inject(HttpClient);
    control = TestBed.inject(HttpTestingController);
  });

  afterEach(() => control.verify());

  it('agrega Authorization: Bearer a las llamadas a environment.apiUrl', async () => {
    const respuesta = firstValueFrom(http.get(`${environment.apiUrl}/especies`));
    await esperar();
    const req = control.expectOne(`${environment.apiUrl}/especies`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer token-de-prueba');
    req.flush([]);
    await respuesta;
  });

  it('NO agrega el header a otros dominios', async () => {
    const url = 'https://api.api-ninjas.com/v1/animals?name=lion';
    const respuesta = firstValueFrom(http.get(url));
    await esperar();
    const req = control.expectOne(url);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
    await respuesta;
  });

  it('NO agrega el header a una URL que solo comparte el prefijo', async () => {
    const url = `${environment.apiUrl}-falsa/especies`;
    const respuesta = firstValueFrom(http.get(url));
    await esperar();
    const req = control.expectOne(url);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
    await respuesta;
  });

  it('sin sesión la petición a la API sale sin header', async () => {
    token = null;
    const respuesta = firstValueFrom(http.get(`${environment.apiUrl}/pedidos`));
    await esperar();
    const req = control.expectOne(`${environment.apiUrl}/pedidos`);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
    await respuesta;
  });
});
