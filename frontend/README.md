# Frontend - MedAssets

Frontend del sistema MedAssets construido con React, TypeScript y Chakra UI.

## Tecnologías

- **Framework:** React 18+ (TypeScript)
- **UI Library:** Chakra UI / Material UI
- **State Management:** React Query, Zustand
- **Autenticación:** Keycloak/Auth0 SDK
- **Testing:** Jest, React Testing Library, Playwright/Cypress

## Estructura

```
frontend/
├── src/
│   ├── components/      # Componentes reutilizables
│   ├── pages/           # Páginas de la aplicación
│   │   ├── Dashboard/   # Dashboard principal
│   │   ├── Assets/      # Gestión de activos
│   │   ├── WorkOrders/  # Gestión de OTs
│   │   └── SpareParts/  # Gestión de repuestos
│   ├── services/        # Servicios API
│   ├── hooks/           # Custom hooks
│   ├── context/         # Context providers
│   └── utils/           # Utilidades
└── public/              # Assets estáticos
```

## Configuración

1. Instalar dependencias:
```bash
npm install
```

2. Configurar variables de entorno:
```bash
cp .env.example .env
```

3. Iniciar servidor de desarrollo:
```bash
npm run dev
```

## Características principales

### Dashboard
- Resumen de activos y órdenes de trabajo
- Indicadores clave (KPIs)
- Alertas y notificaciones

### Gestión de Activos
- Listado con filtros y búsqueda
- Crear/editar/eliminar activos
- Hoja de vida del equipo
- Generación de QR para etiquetado

### Gestión de Órdenes de Trabajo
- Crear OTs preventivas y correctivas
- Asignar técnicos
- Seguimiento de estado
- Cerrar con evidencias (fotos, comentarios)

### Gestión de Repuestos
- Control de inventario
- Movimientos IN/OUT
- Alertas de stock bajo

### Roles y Permisos
- Admin
- Jefatura Biomédica
- Técnico
- Proveedor

## Testing

```bash
# Tests unitarios
npm run test

# Tests e2e
npm run test:e2e
```

## Build

```bash
# Producción
npm run build

# Preview
npm run preview
```

## Docker

```bash
# Build
docker build -t medassets-frontend .

# Run
docker run -p 80:80 medassets-frontend
```
