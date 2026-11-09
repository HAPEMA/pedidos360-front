import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../environments/environment';
import { PedidosService } from './pedidos.service';

describe('PedidosService', () => {
  let servicio: PedidosService;
  let control: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(PedidosService);
    control = TestBed.inject(HttpTestingController);
  });

  afterEach(() => control.verify());

  it('asignar hace POST a /pedidos/{id}/asignar', () => {
    servicio.asignar(5).subscribe();
    const req = control.expectOne(`${environment.apiUrl}/pedidos/5/asignar`);
    expect(req.request.method).toBe('POST');
    req.flush({});
  });

  it('confirmar hace POST a /pedidos/{id}/confirmar', () => {
    servicio.confirmar(5).subscribe();
    const req = control.expectOne(`${environment.apiUrl}/pedidos/5/confirmar`);
    expect(req.request.method).toBe('POST');
    req.flush({});
  });
});
