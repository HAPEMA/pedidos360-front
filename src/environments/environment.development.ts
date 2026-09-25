// Configuración de DESARROLLO (ng serve en http://localhost:4200).
// Valores reales de Cognito (no son secretos: el App Client es público, sin client secret).
export const environment = {
  production: false,
  apiUrl: 'https://psyypn7f53.execute-api.us-east-1.amazonaws.com/prod/api',
  cognito: {
    userPoolId: 'us-east-1_yJTuOqej9',
    clientId: '55g18pciai9kmgp5818ta6ur28',
    // Dominio de Managed Login, sin https:// (así lo pide Amplify)
    domain: 'us-east-1yjtuoqej9.auth.us-east-1.amazoncognito.com',
    redirect: 'http://localhost:4200',
  },
  scopes: ['openid', 'email', 'profile', 'pedidos360-api/read', 'pedidos360-api/write'],
};
