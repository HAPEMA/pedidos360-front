// Configuración de DESARROLLO (ng serve en http://localhost:4200).
// Reemplaza los valores REEMPLAZAR_* con los datos de tu User Pool de Cognito
// y de tu API Gateway (ver README).
export const environment = {
  production: false,
  apiUrl: 'https://REEMPLAZAR_API_ID.execute-api.us-east-1.amazonaws.com/prod/api',
  cognito: {
    userPoolId: 'us-east-1_REEMPLAZAR_USER_POOL_ID',
    clientId: 'REEMPLAZAR_CLIENT_ID',
    // Dominio de Managed Login, sin https:// (ej: pedidos360.auth.us-east-1.amazoncognito.com)
    domain: 'REEMPLAZAR_DOMINIO.auth.us-east-1.amazoncognito.com',
    redirect: 'http://localhost:4200',
  },
  scopes: ['openid', 'email', 'profile', 'pedidos360-api/read', 'pedidos360-api/write'],
};
