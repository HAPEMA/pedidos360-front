import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ContadorNotificaciones } from './compartido/contador-notificaciones';
import { SesionService } from './core/sesion.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ContadorNotificaciones],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly sesion = inject(SesionService);

  protected cerrarSesion(): void {
    void this.sesion.cerrarSesion();
  }

  /** Con rutas hash, "#contenido" se interpretaría como ruta: se enfoca <main> a mano. */
  protected saltarAlContenido(evento: Event): void {
    evento.preventDefault();
    document.getElementById('contenido')?.focus();
  }

  protected iniciarSesion(): void {
    void this.sesion.iniciarSesion();
  }
}
