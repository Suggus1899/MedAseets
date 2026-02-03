# Mobile/PWA - MedAssets

Aplicación móvil/PWA del sistema MedAssets para técnicos de campo.

## Tecnologías

- **Framework:** React Native / Ionic (PWA)
- **Language:** TypeScript
- **UI:** React Native Paper / Ionic Components
- **Autenticación:** Keycloak/Auth0 SDK
- **Offline Storage:** IndexedDB (PWA) / SQLite (Native)
- **Camera/QR:** Capacitor / Expo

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
