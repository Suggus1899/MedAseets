# Sistema de Inventario y Mantenimiento de Equipos Médicos

[![CI/CD Pipeline](https://github.com/Suggus1899/MedAseets/actions/workflows/ci.yml/badge.svg)](https://github.com/Suggus1899/MedAseets/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Alineación Regional
- Hospitales de Aragua y Carabobo
  - Ejemplo: Hospital Central de Maracay, Ciudad Hospitalaria Enrique Tejera

## Alineación Tecnológica
- Gestión de Activos
- Web
- Mantenimiento

---

## Planteamiento del Problema
El sistema público de salud ha incorporado equipos de alta tecnología (Rayos X, mamógrafos) gracias a convenios internacionales. Sin embargo, la gestión de su mantenimiento es crítica para evitar su inoperatividad. Se requiere un sistema centralizado que gestione las hojas de vida de los equipos, cronogramas de mantenimiento preventivo y control de repuestos, accesible desde las diversas sedes de VENSALUD y hospitales.

---

## Nombre
**MedAssets — Sistema de Inventario y Mantenimiento de Equipos Médicos**

---

## Ejecución del Proyecto

Puedes ejecutar el proyecto con Docker o de forma local (sin Docker).

### Opción 1: Docker (recomendado)
1. Asegúrate de tener Docker y Docker Compose instalados.
2. Desde la raíz del proyecto, ejecuta:
  ```
  npm run docker:up
  ```
3. Accede a:
  - Backend API: http://localhost:3000
  - Frontend: http://localhost
  - Swagger: http://localhost:3000/api/docs
  - MinIO Console: http://localhost:9001
  - Mailhog: http://localhost:8025

Para detener:
```
npm run docker:down
```

### Opción 2: Local (sin Docker)
1. Instala dependencias en todos los paquetes:
  ```
  npm install --workspaces
  ```
2. Configura variables locales:
  ```
  cp backend/.env.example backend/.env
  cp frontend/.env.example frontend/.env
  cp worker/.env.example worker/.env
  cp mobile/.env.example mobile/.env
  ```
3. Levanta servicios (backend, frontend, worker):
  ```
  npm run dev
  ```
4. Si deseas incluir la PWA móvil:
  ```
  npm run dev:all
  ```

Puertos locales:
- Backend API: http://localhost:3000
- Frontend web: http://localhost:3001
- PWA móvil: http://localhost:5174

> Consulta la guía de desarrollo para detalles de configuración y variables de entorno.

- **Backend:** NestJS (TypeScript)
- **ORM / DB client:** Prisma (Prisma Client + Prisma Migrate)
- **Base de datos:** PostgreSQL
- **Frontend web:** React (TypeScript) + Chakra UI o Material UI
- **Móvil / PWA:** React Native (nativo) o Ionic (PWA + app híbrida)
- **Jobs / colas / cron:** BullMQ + Redis
- **Autenticación y autorización:** Keycloak (self‑hosted) o Auth0 (SaaS) — usar OpenID Connect / OAuth2
- **Almacenamiento de archivos:** S3‑compatible (AWS S3, DigitalOcean Spaces) o MinIO (on‑prem)
- **Notificaciones:** SendGrid (email) + Twilio / WhatsApp API (SMS/instant messaging)
- **Contenedores / orquestación:** Docker (dev) + docker‑compose; Kubernetes (AKS/GKE/EKS/PKS) si se escala
- **Testing:** Jest (unit), Supertest (API), Playwright o Cypress (e2e / UI)
- **Observabilidad / Logs:** Prometheus + Grafana (métricas), ELK / Loki (logs)
- **CI/CD:** GitHub Actions / GitLab CI (tests, lint, build, deploy)

---

## Recomendaciones prácticas (qué y por qué)
### Por qué este stack
- Homogeneidad en TypeScript facilita compartir tipos entre backend y frontend.
- NestJS estructura el backend como en entornos empresariales y encaja bien con Prisma.
- Prisma mejora la DX (autocomplete, migrations seguras) y reduce errores de modelado.
- React + Chakra/Material permite construir interfaces limpias y accesibles rápido.
- Keycloak ofrece SSO, roles y RBAC robusto para entornos hospitalarios.

---

## MVP (alcance inicial recomendado)
- Registro/ficha de activos (hoja de vida básica: serie, modelo, ubicación, proveedor, fechas).
- Crear / listar / cerrar Órdenes de Trabajo (preventivas y correctivas).
- Programador automático de mantenimientos básicos (generar OTs por frecuencia).
- App PWA mínima para técnicos: escaneo QR, checklist, subir fotos y cerrar OT (offline básico).
- Control básico de repuestos (stock, movimientos IN/OUT).
- Autenticación + roles (Admin, Jefatura biomédica, Técnico, Proveedor).

---

## Arquitectura recomendada para el MVP
- API REST (o GraphQL si prefieres) con validación y Swagger/OpenAPI.
- Workers (BullMQ) para generación de OTs programadas y notificaciones.
- Storage de archivos en S3/MinIO con enlaces firmados.
- Redis para colas y caching si se requiere.
- Implementar auditoría en DB (AuditLog) y logs de aplicación.

---

## Seguridad y cumplimiento
- HTTPS/TLS en todas las comunicaciones.
- Autenticación centralizada (Keycloak) + RBAC por endpoints y por objeto cuando sea necesario.
- Auditoría inmutable de cambios (quién, cuándo, qué).
- Cifrado en reposo para backups y almacenamiento de archivos sensibles.
- Despliegue on‑premise o nube privada si las políticas del hospital lo requieren.

---

## Offline / movilidad
- PWA con IndexedDB para formularios offline y sincronización posterior.
- En React Native usar SQLite/Realm para sincronización si se necesita app nativa.
- Estrategia de resolución de conflictos: última actualización por timestamp + usuario, con revisión manual si hay discrepancias en datos críticos.

---

## Operaciones y despliegue
- Dockerize apps (backend, frontend, worker) y usar docker‑compose para dev.
- CI: ejecutar lint/tests, build y despliegue automático a staging.
- Backups programados de PostgreSQL (pg_dump + snapshots en S3).
- Monitorización de salud, métricas MTTR/MTBF y alertas para downtime.

---

## Desarrollo y buenas prácticas
- Compartir tipos (DTOs/Interfaces) entre backend y frontend (p. ej. paquete monorepo o workspace).
- Validación y pruebas automáticas (unit + integración).
- Documentación de API con OpenAPI/Swagger.
- Seeders y scripts para carga masiva (CSV/XLSX) de inventario inicial.
- Etiquetado físico: diseñar QR único por Asset.code; generar PDF/etiquetas desde backend.

---

## Prioridades para la entrega de grado
- Tener un MVP funcional (assets + OTs + PWA básico) y demo con datos reales de una sede piloto.
- Documentar arquitectura, ERD, endpoints y manuales de usuario.
- Medir KPIs básicos (por ejemplo % de mantenimientos preventivos realizados a tiempo, MTTR) con datos del piloto.
- Preparar pruebas, screenshots y video demo para la defensa.

---

## Estructura del Proyecto

```
MedAssets/
├── backend/              # API Backend (NestJS + Prisma + PostgreSQL)
│   ├── src/
│   │   ├── assets/      # Módulo de activos
│   │   ├── work-orders/ # Módulo de órdenes de trabajo
│   │   ├── spare-parts/ # Módulo de repuestos
│   │   ├── users/       # Módulo de usuarios
│   │   ├── auth/        # Autenticación y autorización
│   │   └── audit/       # Auditoría
│   ├── prisma/
│   │   └── schema.prisma
│   └── Dockerfile
│
├── frontend/            # Web App (React + TypeScript + Chakra UI)
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   └── services/
│   └── Dockerfile
│
├── worker/              # Worker Service (BullMQ + Redis)
│   ├── src/
│   │   ├── jobs/
│   │   └── processors/
│   └── Dockerfile
│
├── mobile/              # Mobile/PWA App (React Native / Ionic)
│   └── src/
│
├── docker-compose.yml   # Orquestación de servicios
└── .github/
    └── workflows/
        └── ci.yml       # CI/CD Pipeline
```

## Inicio Rápido

### Método 1: Script de Inicio Rápido (Recomendado)

```bash
git clone https://github.com/Suggus1899/MedAseets.git
cd MedAseets
chmod +x quick-start.sh
./quick-start.sh
```

El script te guiará por la configuración inicial.

### Método 2: Inicio Manual con Docker

### Prerrequisitos
- Node.js 18+ 
- Docker & Docker Compose
- PostgreSQL 15+ (o usar Docker)
- Redis 7+ (o usar Docker)

### Instalación con Docker

1. Clonar el repositorio:
```bash
git clone https://github.com/Suggus1899/MedAseets.git
cd MedAseets
```

2. Configurar variables de entorno:
```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env

# Worker
cp worker/.env.example worker/.env
```

3. Iniciar todos los servicios:
```bash
docker-compose up -d
```

4. Acceder a los servicios:
- **Frontend**: http://localhost
- **Backend API**: http://localhost:3000/api
- **API Docs**: http://localhost:3000/api/docs
- **MinIO Console**: http://localhost:9001
- **Mailhog**: http://localhost:8025

### Desarrollo Local

#### Backend
```bash
cd backend
npm install
npx prisma migrate dev
npm run start:dev
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

#### Worker
```bash
cd worker
npm install
npm run start:dev
```

## Documentación

### Guías Principales
- 📚 [**Guía de Instalación (SETUP.md)**](SETUP.md) - Instalación paso a paso con Docker y local
- 🏗️ [**Arquitectura del Sistema (ARCHITECTURE.md)**](ARCHITECTURE.md) - Diseño y componentes del sistema
- 📖 [**Guía de Desarrollo (GUÍA_DESARROLLO.md)**](GUÍA_DESARROLLO.md) - Desarrollo paso a paso del MVP
- 🤝 [**Guía de Contribución (CONTRIBUTING.md)**](CONTRIBUTING.md) - Cómo contribuir al proyecto
- 🔧 [**Solución de Problemas (TROUBLESHOOTING.md)**](TROUBLESHOOTING.md) - Problemas comunes y soluciones

### Documentación por Servicio
- [Backend README](backend/README.md) - API Backend NestJS
- [Frontend README](frontend/README.md) - Web App React
- [Worker README](worker/README.md) - Worker Service
- [Mobile README](mobile/README.md) - App Móvil/PWA

## Tecnologías

### Backend
- **NestJS** - Framework Node.js
- **Prisma** - ORM para PostgreSQL
- **PostgreSQL** - Base de datos
- **BullMQ + Redis** - Jobs y colas
- **Swagger** - Documentación API

### Frontend
- **React 18** - UI Framework
- **TypeScript** - Tipado estático
- **Chakra UI** - Componentes UI
- **React Query** - State management
- **Vite** - Build tool

### Worker
- **BullMQ** - Queue system
- **Redis** - Cache y broker
- **TypeScript** - Tipado estático

### DevOps
- **Docker** - Contenedores
- **GitHub Actions** - CI/CD
- **MinIO** - Almacenamiento S3-compatible

## Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.
