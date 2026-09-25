import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SesionService } from './core/sesion.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly sesion = inject(SesionService);

  protected cerrarSesion(): void {
    void this.sesion.cerrarSesion();
  }

  protected iniciarSesion(): void {
    void this.sesion.iniciarSesion();
  }
}
