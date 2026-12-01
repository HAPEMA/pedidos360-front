import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/guards';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  {
    path: 'inicio',
    title: 'Pedidos360 · Inicio',
    loadComponent: () => import('./paginas/inicio/inicio').then((m) => m.Inicio),
  },
  {
    path: 'buscar',
    title: 'Pedidos360 · Buscar especie',
    canActivate: [authGuard],
    loadComponent: () => import('./paginas/buscar/buscar').then((m) => m.Buscar),
  },
  {
    path: 'tienda',
    title: 'Pedidos360 · Tienda',
    canActivate: [authGuard],
    loadComponent: () => import('./paginas/tienda/tienda').then((m) => m.Tienda),
  },
  {
    path: 'mis-pedidos',
    title: 'Pedidos360 · Mis pedidos',
    canActivate: [authGuard],
    loadComponent: () => import('./paginas/mis-pedidos/mis-pedidos').then((m) => m.MisPedidos),
  },
  {
    path: 'notificaciones',
    title: 'Pedidos360 · Notificaciones',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./paginas/notificaciones/notificaciones').then((m) => m.Notificaciones),
  },
  {
    path: 'admin',
    title: 'Pedidos360 · Administración',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./paginas/admin/admin').then((m) => m.Admin),
  },
  {
    path: 'analitica',
    title: 'Pedidos360 · Analítica',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./paginas/analitica/analitica').then((m) => m.Analitica),
  },
  {
    path: 'sesion',
    title: 'Pedidos360 · Mi sesión',
    canActivate: [authGuard],
    loadComponent: () => import('./paginas/sesion/sesion').then((m) => m.Sesion),
  },
  { path: '**', redirectTo: 'inicio' },
];
