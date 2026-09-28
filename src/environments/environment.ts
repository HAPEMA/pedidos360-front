// Configuración de PRODUCCIÓN (build servido desde el endpoint REST HTTPS de S3, con rutas hash).
// Valores reales de Cognito (no son secretos: el App Client es público, sin client secret).
export const environment = {
  production: true,
  apiUrl: 'https://psyypn7f53.execute-api.us-east-1.amazonaws.com/prod/api',
  cognito: {
    userPoolId: 'us-east-1_yJTuOqej9',
    clientId: '55g18pciai9kmgp5818ta6ur28',
    // Dominio de Managed Login, sin https:// (así lo pide Amplify)
    domain: 'us-east-1yjtuoqej9.auth.us-east-1.amazoncognito.com',
    // Debe coincidir exactamente con las callback/sign-out URLs del App Client.
    redirect: 'https://pedidos360-front-hapema.s3.us-east-1.amazonaws.com/index.html',
  },
  scopes: ['openid', 'email', 'profile', 'pedidos360-api/read', 'pedidos360-api/write'],
};
