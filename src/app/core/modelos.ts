// Modelos TypeScript del contrato de la API Pedidos360 (base: environment.apiUrl).

/** GET /animales/buscar?nombre=... */
export interface FichaResponse {
  nombre: string;
  nombreCientifico: string | null;
  habitat: string | null;
  dieta: string | null;
  velocidadMaxima: string | null;
  esperanzaVida: string | null;
  ubicaciones: string[];
  /** Id de la especie en la tienda, o null si no está publicada. */
  especieId: number | null;
  enVenta: boolean;
}

/** GET /especies y respuesta de POST /especies */
export interface EspecieResponse {
  id: number;
  nombreApi: string;
  nombreEs: string;
  nombreCientifico: string | null;
  habitat: string | null;
  dieta: string | null;
  velocidadMaxima: string | null;
  esperanzaVida: string | null;
  ubicaciones: string[];
  precio: number;
  stock: number;
}

/** Body de POST /especies (solo ADMIN) */
export interface PublicarEspecieRequest {
  nombreApi: string;
  nombreEs: string;
  precio: number;
  stock: number;
}

export type EstadoPedido = 'PENDIENTE' | 'ASIGNADO' | 'CONFIRMADO' | 'CANCELADO';

/** GET /pedidos y respuesta de POST /pedidos */
export interface PedidoResponse {
  id: number;
  especieId: number;
  especieNombre: string;
  cantidad: number;
  precioUnitario: number;
  total: number;
  estado: EstadoPedido;
  creadoPor: string;
  /** Fecha ISO-8601 */
  creadoEn: string;
}

/** Body de POST /pedidos */
export interface CrearPedidoRequest {
  especieId: number;
  /** 1 a 5 */
  cantidad: number;
}

/** Cuerpo de error que devuelven los microservicios. */
export interface ErrorApi {
  status: number;
  error: string;
  detalles?: string[] | Record<string, string>;
}

/** Datos comunes que se muestran en la ficha de un animal. */
export type DatosFicha = Pick<
  FichaResponse,
  'nombreCientifico' | 'habitat' | 'dieta' | 'velocidadMaxima' | 'esperanzaVida' | 'ubicaciones'
>;

export const CANTIDAD_MINIMA = 1;
export const CANTIDAD_MAXIMA = 5;

export type TipoNotificacion = 'PEDIDO_CREADO' | 'ANIMAL_ASIGNADO';

/** GET /notificaciones y respuesta de PATCH /notificaciones/{id}/leida (solo las del usuario autenticado). */
export interface NotificacionResponse {
  id: number;
  tipo: TipoNotificacion;
  mensaje: string;
  /** TODO: hoy el backend envía el id del pedido; pasará a ser el de la adopción. */
  adopcionId: number | null;
  leida: boolean;
  /** Fecha ISO-8601 */
  creadaEn: string;
}

/** GET /notificaciones/no-leidas/count */
export interface ContadorNoLeidas {
  count: number;
}
