# Mobile/PWA - MedAssets

Aplicación móvil/PWA del sistema MedAssets para técnicos de campo.

## Decisión de Tecnología: PWA vs React Native

### Recomendación Inicial: Progressive Web App (PWA)

Para el MVP, se recomienda comenzar con una **PWA** por las siguientes razones:

#### Ventajas de PWA:
✅ **Desarrollo más rápido** - Un solo código base para web y móvil
✅ **Sin app stores** - No requiere aprobación de Apple/Google
✅ **Actualizaciones instantáneas** - Los usuarios siempre tienen la última versión
✅ **Menor costo** - No se necesitan desarrolladores nativos especializados
✅ **Compartir código** con el frontend web
✅ **Funciona offline** con Service Workers e IndexedDB
✅ **Instalable** en dispositivos móviles

#### Desventajas de PWA:
⚠️ Acceso limitado a APIs nativas (especialmente en iOS)
⚠️ Experiencia de usuario ligeramente inferior a apps nativas
⚠️ Limitaciones en notificaciones push en iOS

#### Cuándo considerar React Native:
- Si se requieren funcionalidades nativas avanzadas (NFC, Bluetooth, etc.)
- Si la experiencia de usuario nativa es crítica
- Si el presupuesto y tiempo lo permiten
- Después del MVP, para mejorar la experiencia

## Tecnologías (PWA)

- **Framework:** React + TypeScript (reutilizando código del frontend)
- **Build:** Vite con PWA plugin
- **UI:** Chakra UI (consistente con la web)
- **Autenticación:** Keycloak/Auth0 SDK
- **Offline Storage:** IndexedDB + Service Workers
- **Camera/QR:** Browser APIs / Libraries como jsQR
- **Geolocalización:** Geolocation API

## Tecnologías (React Native - Alternativa)

- **Framework:** React Native / Expo
- **Language:** TypeScript
- **UI:** React Native Paper
- **Autenticación:** Keycloak/Auth0 SDK
- **Offline Storage:** SQLite / Realm
- **Camera/QR:** Expo Camera / React Native Camera

## Características principales

### Modo Offline
- Almacenamiento local de datos
- Sincronización automática al recuperar conexión
- Resolución de conflictos

### Escaneo QR
- Acceso rápido a ficha de activo
- Lectura de código único del equipo

### Gestión de OTs en campo
- Ver OTs asignadas
- Checklist de mantenimiento
- Captura de fotos
- Comentarios y observaciones
- Cierre de OT con evidencias

### Sincronización
- Upload de fotos a S3/MinIO
- Envío de datos al backend
- Descarga de OTs asignadas

## Estructura

```
mobile/
├── src/
│   ├── components/      # Componentes reutilizables
│   ├── screens/         # Pantallas
│   │   ├── Login/
│   │   ├── WorkOrders/
│   │   ├── AssetDetail/
│   │   └── QRScanner/
│   ├── services/        # API y storage
│   ├── store/           # State management
│   └── utils/           # Utilidades
└── assets/              # Assets estáticos
```

## Configuración

### PWA (Ionic)

1. Instalar dependencias:
```bash
npm install
```

2. Configurar variables de entorno:
```bash
cp .env.example .env
```

3. Iniciar en desarrollo:
```bash
npm run dev
```

4. Build para producción:
```bash
npm run build
```

### React Native

1. Instalar dependencias:
```bash
npm install
cd ios && pod install && cd ..
```

2. Iniciar Metro:
```bash
npm start
```

3. Run iOS:
```bash
npm run ios
```

4. Run Android:
```bash
npm run android
```

## Flujo de trabajo del técnico

1. **Login** - Autenticación con credenciales
2. **Ver OTs asignadas** - Lista de trabajos pendientes
3. **Escanear QR** - Acceso rápido al activo
4. **Completar checklist** - Marcar items realizados
5. **Capturar evidencias** - Fotos del trabajo realizado
6. **Agregar comentarios** - Observaciones del técnico
7. **Cerrar OT** - Finalizar y sincronizar

## Modo offline

La app almacena localmente:
- OTs asignadas
- Datos de activos relevantes
- Fotos capturadas (comprimidas)
- Cambios pendientes de sincronizar

Al recuperar conexión:
1. Sube fotos a S3/MinIO
2. Envía datos de OTs cerradas
3. Descarga nuevas OTs asignadas
4. Actualiza información de activos

## Testing

```bash
# Tests unitarios
npm run test

# Tests e2e
npm run test:e2e
```

## Build y Deploy

### PWA
```bash
npm run build
# Deploy a hosting estático (Netlify, Vercel, etc.)
```

### React Native
```bash
# iOS
npx react-native build-ios

# Android
cd android && ./gradlew assembleRelease
```
