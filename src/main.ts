// Completa el canje del authorization code (con code_verifier) al volver de Cognito.
import 'aws-amplify/auth/enable-oauth-listener';
import { Amplify } from 'aws-amplify';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { environment } from './environments/environment';

// Amplify se configura ANTES de arrancar Angular para que el listener OAuth
// pueda leer ?code=...&state=... de la URL de retorno.
Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: environment.cognito.userPoolId,
      userPoolClientId: environment.cognito.clientId,
      loginWith: {
        oauth: {
          domain: environment.cognito.domain,
          scopes: environment.scopes,
          redirectSignIn: [environment.cognito.redirect],
          redirectSignOut: [environment.cognito.redirect],
          responseType: 'code',
        },
      },
    },
  },
});

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
