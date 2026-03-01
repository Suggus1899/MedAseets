# Implementación de Autenticación OAuth2/OpenID Connect

## Estado Actual

Se ha implementado la base para la autenticación OAuth2/OpenID Connect con Keycloak/Auth0 en el backend de MedAssets. La implementación incluye:

- Nuevo módulo OAuth (`src/auth/controllers/oauth.controller.ts`)
- Estrategia OAuth2 (`src/auth/strategies/oauth.strategy.ts`)
- Servicio OAuth (`src/auth/oauth.service.ts`)
- Campo `providerId` en el modelo de usuario para asociar cuentas OAuth

## Pasos Pendientes

Para completar la implementación, se deben realizar los siguientes pasos:

### 1. Configuración de Variables de Entorno

Agregue las siguientes variables al archivo `.env` del backend:

```env
# Configuración OAuth2
OAUTH_AUTHORIZATION_URL=http://localhost:8080/realms/medassets/protocol/openid-connect/auth
OAUTH_TOKEN_URL=http://localhost:8080/realms/medassets/protocol/openid-connect/token
OAUTH_CLIENT_ID=medassets-client
OAUTH_CLIENT_SECRET=your-client-secret
OAUTH_CALLBACK_URL=http://localhost:3000/auth/oauth/callback

# URL del frontend para redirección
CLIENT_URL=http://localhost:5173
```

### 2. Configuración en Keycloak/Auth0

Configure una aplicación cliente en su proveedor de identidad:

#### Para Keycloak:
1. Cree un realm llamado `medassets`
2. Cree un cliente con:
   - Client ID: `medassets-client`
   - Client Protocol: `openid-connect`
   - Access Type: `confidential`
   - Valid Redirect URIs: `http://localhost:3000/auth/oauth/callback`

#### Para Auth0:
1. Cree una aplicación de tipo "Regular Web Applications"
2. Configure las URLs de redirección para incluir `http://localhost:3000/auth/oauth/callback`

### 3. Actualización del Frontend

El frontend debe ser actualizado para incluir:

1. Un botón de "Iniciar sesión con OAuth"
2. Manejo del token recibido en la URL
3. Almacenamiento seguro del token JWT

Ejemplo de componente React para iniciar sesión:

```jsx
const handleOAuthLogin = () => {
  window.location.href = 'http://localhost:3000/auth/oauth/login';
};

// En el componente principal, manejar el token recibido
useEffect(() => {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');
  
  if (token) {
    // Almacenar el token en localStorage o contexto
    localStorage.setItem('access_token', token);
    // Redirigir a la aplicación principal
    window.location.href = '/';
  }
}, []);
```

### 4. Consideraciones de Seguridad

- Asegúrese de que las URLs de callback estén correctamente configuradas para evitar ataques de redirección
- Implemente mecanismos de refresh token si es necesario
- Considere la implementación de PKCE para aplicaciones SPA

## Compatibilidad con SQLite

Debido a las limitaciones de SQLite con ciertos tipos de datos y enums, la migración completa del esquema de PostgreSQL a SQLite requiere modificaciones extensas. Para entornos de producción, se recomienda continuar usando PostgreSQL. Para desarrollo local, se puede usar SQLite con un esquema simplificado.

## Próximos Pasos

1. Completar la integración con el frontend
2. Implementar manejo de errores y mensajes de usuario
3. Añadir pruebas unitarias e integración
4. Documentar el uso de la API para clientes externos