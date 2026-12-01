# Pedidos360 · Frontend

Frontend de la evaluación **EP1 · DSY1107 Desarrollo Cloud Native I (DuocUC)**.
Pedidos360 es una tienda de fauna: el usuario busca una especie por su nombre en inglés, ve su ficha
(taxonomía, hábitat, dieta, velocidad, ubicaciones) y hace un pedido.

- **Angular 22** standalone (signals, `@if`/`@for`, rutas con `loadComponent`), sin SSR.
- **Identidad:** Amazon Cognito Managed Login con OAuth 2.0 **Authorization Code + PKCE**, gestionado por **AWS Amplify 6**.
- **API:** AWS API Gateway (REST) → `ms-catalogo` y `ms-pedidos` (Spring Boot), que validan el access token.
- **Despliegue:** build estático publicado en **S3** y servido por su **endpoint REST HTTPS**
  (`https://pedidos360-front-hapema.s3.us-east-1.amazonaws.com/index.html`), con **rutas hash** (`#/tienda`). El AWS Academy Learner Lab no permite CloudFront.

## Estructura

```
src/
├─ environments/                 environment.ts (producción) y environment.development.ts
├─ main.ts                       Amplify.configure(...) + enable-oauth-listener, luego bootstrap
└─ app/
   ├─ app.*                      barra de navegación + <router-outlet>
   ├─ app.routes.ts              rutas lazy y guards
   ├─ core/
   │  ├─ sesion.service.ts       ÚNICO lugar que usa Amplify (login, registro, logout, estado)
   │  ├─ auth.interceptor.ts     agrega Authorization: Bearer solo a environment.apiUrl
   │  ├─ guards.ts               authGuard y adminGuard
   │  ├─ mensaje-error.ts        mensajeDeError(HttpErrorResponse)
   │  ├─ catalogo.service.ts     buscar, especies, publicar
   │  ├─ pedidos.service.ts      listar, comprar, eliminar
   │  └─ modelos.ts              contratos de la API
   ├─ compartido/                ficha de un animal y pipes (CLP, fecha)
   └─ paginas/                   inicio, buscar, tienda, mis-pedidos, admin, sesion
```

| Ruta           | Acceso              | Qué hace                                                                                 |
| -------------- | ------------------- | ---------------------------------------------------------------------------------------- |
| `/inicio`      | pública             | Presentación, "Iniciar sesión" y "Crear cuenta"; con sesión, accesos a la tienda         |
| `/buscar`      | sesión              | Busca fichas (`GET /animales/buscar`); un ADMIN publica en la tienda (`POST /especies`) |
| `/tienda`      | sesión              | Especies a la venta, precio CLP, stock y compra de 1 a 5 unidades (`POST /pedidos`)      |
| `/mis-pedidos` | sesión              | Tabla de pedidos propios (`GET /pedidos`)                                               |
| `/admin`       | sesión + grupo ADMIN | Todos los pedidos y eliminación con confirmación (`DELETE /pedidos/{id}`)             |
| `/sesion`      | sesión              | Datos del token, payload decodificado y prueba de la API con y sin `Authorization`      |

> Los guards y el interceptor **no son seguridad**: solo mejoran la experiencia. La protección real
> está en API Gateway (authorizer de Cognito) y en Spring (validación del JWT, scopes y grupo ADMIN).

## 1. Configuración

Los valores están en **los dos** archivos de `src/environments/` (ninguno es secreto: el App Client es
público, sin client secret, y el flujo usa PKCE):

- `environment.development.ts` → se usa con `ng serve`.
- `environment.ts` → se usa en el build de producción (`npm run build`).

| Clave                  | Valor                                                                          |
| ---------------------- | ------------------------------------------------------------------------------ |
| Región                 | `us-east-1`                                                                    |
| `cognito.userPoolId`   | `<USER_POOL_ID>`                                                          |
| `cognito.clientId`     | `<APP_CLIENT_ID>`                                                   |
| `cognito.domain`       | `<COGNITO_DOMAIN>.auth.<region>.amazoncognito.com` (sin `https://`, así lo pide Amplify) |
| Issuer                 | `https://cognito-idp.us-east-1.amazonaws.com/<USER_POOL_ID>`             |
| `cognito.redirect`     | desarrollo: `http://localhost:4200` · producción: `https://pedidos360-front-hapema.s3.us-east-1.amazonaws.com/index.html` |
| `apiUrl`               | `https://<API_ID>.execute-api.us-east-1.amazonaws.com/prod/api` (API Gateway `<API_ID>`, stage `prod`)       |
| `scopes`               | `openid email profile pedidos360-api/read pedidos360-api/write`               |

`main.ts` (Amplify), `SesionService` (login, registro con `/signup`, logout) y el interceptor leen todo
desde `environment`; no hay valores escritos a mano en el código.

### Pendientes

- [x] **`apiUrl`**: API Gateway creado (`<API_ID>`, stage `prod`) → `https://<API_ID>.execute-api.us-east-1.amazonaws.com/prod/api`.
- [x] **Redirect de producción**: `https://pedidos360-front-hapema.s3.us-east-1.amazonaws.com/index.html` (endpoint REST HTTPS de S3).
      Debe estar en el App Client de Cognito (callback y sign-out) y su origen
      (`https://pedidos360-front-hapema.s3.us-east-1.amazonaws.com`) en `FRONT_ORIGIN` de ambos microservicios.

Configuración que tiene que coincidir en AWS:

- **App client de Cognito:** flujo *Authorization code grant*, los 5 scopes anteriores habilitados,
  y en **Allowed callback URLs** y **Allowed sign-out URLs** exactamente `http://localhost:4200` y
  `https://pedidos360-front-hapema.s3.us-east-1.amazonaws.com/index.html` (exactamente igual que en los environments).
- **CORS en API Gateway:** permitir los orígenes `http://localhost:4200` y `https://pedidos360-front-hapema.s3.us-east-1.amazonaws.com`, el header
  `Authorization` y los métodos `GET, POST, DELETE, OPTIONS`. Agrega también las cabeceras CORS en las
  **Gateway Responses** `DEFAULT_4XX`/`DEFAULT_5XX`; si no, el navegador oculta el 401 y la app muestra
  "No se pudo conectar con la API (revisa CORS o tu conexión)".

## 2. Correr en local

Requisitos: Node.js **22.22.3+ o 24.15+** (lo exige Angular CLI 22) y npm.

```bash
npm install
npm start            # ng serve → http://localhost:4200
npm test             # ng test (Vitest)
```

## 3. Build y despliegue en S3 (endpoint REST HTTPS, rutas hash)

El Learner Lab de AWS Academy no permite crear distribuciones de CloudFront, y el *static website
hosting* de S3 solo sirve HTTP (Cognito exige HTTPS en las callback URLs salvo `localhost`). Por eso el
front se sirve directamente desde el **endpoint REST HTTPS de S3**:

```
https://pedidos360-front-hapema.s3.us-east-1.amazonaws.com/index.html
```

Ese endpoint no tiene documento de error ni reescritura a `index.html`: una recarga en `/tienda`
daría `404`. Por eso el router usa **rutas hash** (`provideRouter(routes, withHashLocation())`): las
URLs quedan como `.../index.html#/tienda`, el navegador siempre pide `index.html` y Angular resuelve la
ruta desde el `#`. Los enlaces internos usan `routerLink` (nunca `href="/..."`) para que generen el `#`.

```bash
npm run build        # producción: usa src/environments/environment.ts
aws s3 sync dist/pedidos360-front/browser s3://pedidos360-front-hapema --delete
```

El bucket necesita *Block Public Access* desactivado y una bucket policy que permita `s3:GetObject`
público sobre `arn:aws:s3:::pedidos360-front-hapema/*`. Al volver de Cognito la URL es
`.../index.html?code=...&state=...`; Amplify canjea el code y la app navega a `#/tienda`.

## 4. Evidencia para la demo (DevTools → Network)

1. **Iniciar sesión** → petición a `https://<dominio>/oauth2/authorize` con
   `response_type=code`, `code_challenge=...`, **`code_challenge_method=S256`** y **`state=...`**.
2. Al volver a la app con `?code=...&state=...`, Amplify hace `POST https://<dominio>/oauth2/token`:
   en *Payload* aparecen `grant_type=authorization_code`, `code` y **`code_verifier`** (no hay client secret).
3. Llamadas a la API (`.../prod/api/especies`, `/pedidos`, `/animales/buscar`) con el header
   **`Authorization: Bearer eyJ...`** (pestaña *Headers → Request Headers*).
4. **Ninguna llamada directa a `api-ninjas.com`**: filtra por `ninjas` en Network y no debe aparecer
   nada; las fichas llegan a través de `ms-catalogo`.
5. En **Mi sesión** (`/sesion`): payload decodificado del access token (`username`, `cognito:groups`,
   `scope`, `exp`) y los botones de prueba: `GET /especies` **con** Authorization → `200`,
   **sin** Authorization → `401`.
6. Opcional: un usuario sin grupo ADMIN no ve "Administración"; si fuerza `/admin` vuelve a `/tienda`,
   y aunque llame a la API directamente, `DELETE /pedidos/{id}` responde `403`.

## Notas

- "Crear cuenta" abre `https://<dominio>/signup` de Managed Login. Tras confirmar la cuenta, Cognito
  vuelve a la app; el usuario pulsa **Iniciar sesión** (la sesión de Cognito ya existe, así que entra
  directo) y el canje se hace con PKCE.
- Los tokens los guarda Amplify en `localStorage` y `fetchAuthSession` los renueva con el refresh token
  cuando expiran.

<!-- rabbitmq-docker -->
## Notificaciones (añadido)

- `NotificacionesService` (`src/app/core`) consume `${environment.apiUrl}/notificaciones` (`GET`, `PATCH /{id}/leida`, `GET /no-leidas/count`);
  el `authInterceptor` adjunta el Bearer. Requiere que API Gateway enrute `/api/notificaciones/*` hacia ms-notificaciones.
- Página `/notificaciones` (protegida con `authGuard`) con lista, "marcar como leída", estado vacío y de error.
- El navbar muestra el contador de no leídas y lo refresca por polling cada 30 s (`INTERVALO_CONTADOR_MS`) mientras hay sesión.
- **Compilar / probar:** `npm ci`, `npm run build`, `npm test -- --watch=false`; **ejecutar:** `npm start` (http://localhost:4200).
- Convenciones: componentes standalone con rutas lazy (no hay `NgModule`), señales para el estado, estilos globales en `src/styles.css`.

## Analítica en tiempo real (Kafka)

- Página `/analitica` (sesión + grupo `ADMIN`): estado actual de los pedidos, consumo por partición, últimos eventos y mensajes con error.
- `AnaliticaService` consulta `${environment.apiUrl}/analitica/{resumen,eventos,errores}` cada 3 s. Requiere que API Gateway enrute
  `/api/analitica/*` hacia ms-analitica.

