# Backend - MedAssets

Backend del sistema MedAssets construido con NestJS, Prisma y PostgreSQL.

## Tecnologías

- **Framework:** NestJS (TypeScript)
- **ORM:** Prisma
- **Base de datos:** PostgreSQL
- **Autenticación:** Keycloak/Auth0
- **Jobs/Colas:** BullMQ + Redis
- **Testing:** Jest, Supertest

## Estructura

```
backend/
├── src/
│   ├── assets/          # Módulo de activos
│   ├── work-orders/     # Módulo de órdenes de trabajo
│   ├── users/           # Módulo de usuarios
│   ├── spare-parts/     # Módulo de repuestos
│   ├── auth/            # Módulo de autenticación
│   ├── audit/           # Módulo de auditoría
│   └── workers/         # Workers de BullMQ
├── prisma/
│   └── schema.prisma    # Esquema de base de datos
└── test/                # Tests e2e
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

3. Ejecutar migraciones:
```bash
npx prisma migrate dev
```

4. Iniciar servidor de desarrollo:
```bash
npm run start:dev
```

## Endpoints principales

- `/api/assets` - Gestión de activos médicos
- `/api/work-orders` - Gestión de órdenes de trabajo
- `/api/spare-parts` - Gestión de repuestos
- `/api/users` - Gestión de usuarios
- `/api/auth` - Autenticación y autorización

## Testing

```bash
# Tests unitarios
npm run test

# Tests e2e
npm run test:e2e

# Cobertura
npm run test:cov
```

## Docker

```bash
# Build
docker build -t medassets-backend .

# Run
docker run -p 3000:3000 medassets-backend
```
