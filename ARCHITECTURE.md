# Arquitectura del Sistema - MedAssets

## Visión General

MedAssets es un sistema distribuido para la gestión de inventario y mantenimiento de equipos médicos, construido con arquitectura de microservicios.

## Diagrama de Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                        Cliente                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Web App    │  │  Mobile App  │  │   PWA App    │      │
│  │   (React)    │  │ (React Native)│  │   (Ionic)    │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
└─────────┼──────────────────┼──────────────────┼─────────────┘
          │                  │                  │
          └──────────────────┴──────────────────┘
                            │
                     ┌──────▼──────┐
                     │   API GW    │ (opcional)
                     │   (Nginx)   │
                     └──────┬──────┘
                            │
          ┌─────────────────┼─────────────────┐
          │                 │                 │
    ┌─────▼─────┐    ┌─────▼─────┐    ┌─────▼─────┐
    │  Backend  │    │  Worker   │    │   Auth    │
    │ (NestJS)  │    │ (BullMQ)  │    │(Keycloak) │
    └─────┬─────┘    └─────┬─────┘    └───────────┘
          │                │
          └────────┬───────┘
                   │
    ┌──────────────┼──────────────┐
    │              │              │
┌───▼───┐    ┌────▼────┐    ┌────▼────┐
│Postgres│   │  Redis  │    │  MinIO  │
│  (DB)  │   │ (Cache) │    │  (S3)   │
└────────┘   └─────────┘    └─────────┘
```

## Componentes Principales

### 1. Backend API (NestJS + Prisma)

**Responsabilidades:**
- API REST para todas las operaciones CRUD
- Validación de datos con DTOs
- Autenticación y autorización
- Lógica de negocio
- Auditoría de cambios

**Endpoints principales:**
- `/api/assets` - Gestión de activos médicos
- `/api/work-orders` - Gestión de órdenes de trabajo
- `/api/spare-parts` - Gestión de repuestos
- `/api/users` - Gestión de usuarios
- `/api/auth` - Autenticación

**Stack técnico:**
- NestJS (Framework)
- Prisma (ORM)
- PostgreSQL (Base de datos)
- Swagger (Documentación)
- JWT (Autenticación)

### 2. Frontend Web (React + Chakra UI)

**Responsabilidades:**
- Interfaz de usuario para administradores y personal
- Dashboard con métricas
- Formularios de gestión
- Visualización de datos
- Reportes

**Características:**
- Responsive design
- Autenticación con sesión persistente
- Estado global con Zustand
- Data fetching con React Query
- Routing con React Router

**Páginas principales:**
- Dashboard
- Gestión de Activos
- Órdenes de Trabajo
- Inventario de Repuestos
- Usuarios y Configuración

### 3. Worker Service (BullMQ + Redis)

**Responsabilidades:**
- Procesamiento asíncrono de tareas
- Generación automática de OTs preventivas
- Envío de notificaciones
- Generación de reportes
- Limpieza de datos

**Jobs implementados:**
- `preventive-maintenance`: Crea OTs según frecuencia configurada
- `notifications`: Envía emails/SMS
- `reports`: Genera reportes periódicos
- `cleanup`: Limpia datos temporales

**Stack técnico:**
- Node.js + TypeScript
- BullMQ (Queue system)
- Redis (Broker)
- Cron expressions para scheduling

### 4. Mobile/PWA (React Native / Ionic)

**Responsabilidades:**
- Interfaz móvil para técnicos en campo
- Escaneo de códigos QR
- Captura de fotos y evidencias
- Checklists de mantenimiento
- Modo offline con sincronización

**Características:**
- Funciona offline
- Sincronización automática
- Captura de fotos
- Geolocalización
- Push notifications

### 5. Base de Datos (PostgreSQL)

**Esquema principal:**
- `users` - Usuarios del sistema
- `assets` - Activos médicos
- `work_orders` - Órdenes de trabajo
- `spare_parts` - Inventario de repuestos
- `audit_logs` - Registro de auditoría

**Características:**
- Relaciones con foreign keys
- Índices en campos frecuentes
- Soft deletes donde aplique
- Timestamps automáticos
- Triggers para auditoría

### 6. Cache y Queue (Redis)

**Usos:**
- Cache de datos frecuentes
- Sesiones de usuario
- Cola de jobs (BullMQ)
- Rate limiting
- Pub/Sub para eventos

### 7. Almacenamiento de Archivos (MinIO)

**Contenido almacenado:**
- Fotos de equipos
- Documentos técnicos
- Manuales de usuario
- Reportes PDF
- Evidencias de mantenimiento

**Características:**
- Compatible con S3
- Signed URLs para acceso temporal
- Versionado de archivos
- Políticas de retención

## Flujos de Datos Principales

### Flujo 1: Crear Orden de Trabajo

```
Usuario Web → Backend API
              ↓
        Validación DTOs
              ↓
     Prisma → PostgreSQL (INSERT)
              ↓
        Audit Log (INSERT)
              ↓
      Worker → Notificación
              ↓
    Email/SMS a técnico
```

### Flujo 2: Mantenimiento Preventivo Automático

```
Worker (Cron) → Redis (Job enqueued)
                  ↓
          Job Processor
                  ↓
    Query assets con maintenance due
                  ↓
     Prisma → PostgreSQL (INSERT work_order)
                  ↓
           Notificaciones
```

### Flujo 3: Técnico cierra OT desde Mobile

```
Mobile App (offline)
      ↓
Local storage (fotos, datos)
      ↓
Detecta conexión
      ↓
Upload fotos → MinIO
      ↓
PUT /work-orders/:id → Backend
      ↓
PostgreSQL UPDATE
      ↓
Audit Log
      ↓
Sync confirmation → Mobile
```

## Seguridad

### Autenticación
- JWT tokens con expiración
- Refresh tokens
- Session management
- Keycloak/Auth0 como IdP

### Autorización
- Role-Based Access Control (RBAC)
- Roles: Admin, Biomedical Manager, Technician, Provider
- Guards en endpoints
- Verificación a nivel de objeto

### Comunicación
- HTTPS/TLS en todas las comunicaciones
- CORS configurado
- Rate limiting
- Input sanitization

### Base de Datos
- Prepared statements (Prisma)
- Cifrado en reposo (PostgreSQL)
- Backups automáticos
- Audit logs inmutables

## Escalabilidad

### Horizontal
- Backend: Múltiples instancias detrás de load balancer
- Worker: Múltiples workers procesando queue
- Redis: Redis Cluster para alta disponibilidad

### Vertical
- PostgreSQL: Índices y optimización de queries
- Cache con Redis para reducir carga en DB
- CDN para assets estáticos (frontend)

### Performance
- Paginación en listados
- Lazy loading de imágenes
- Query optimization con Prisma
- Database connection pooling

## Monitoreo y Observabilidad

### Logs
- Application logs (Winston/Pino)
- Access logs (Nginx)
- Error logs
- Audit logs en DB

### Métricas (Prometheus)
- Request rate
- Response time
- Error rate
- Queue depth
- Database connections

### Dashboards (Grafana)
- System health
- API performance
- Work orders metrics
- Asset status overview

### Alertas
- API downtime
- High error rate
- Queue backlog
- Low disk space

## Deployment

### Desarrollo
```bash
docker-compose up
```

### Staging/Producción

**Opción 1: Docker Compose**
```bash
docker-compose -f docker-compose.prod.yml up -d
```

**Opción 2: Kubernetes**
- Helm charts para cada servicio
- Ingress para routing
- Persistent volumes para datos
- Horizontal Pod Autoscaler

### CI/CD Pipeline

```
Git Push → GitHub Actions
            ↓
      Lint & Test
            ↓
       Build Docker
            ↓
  Push to Container Registry
            ↓
    Deploy to Staging
            ↓
   Integration Tests
            ↓
   Manual Approval
            ↓
  Deploy to Production
```

## Backup y Recuperación

### Backups
- PostgreSQL: pg_dump diario + snapshots
- MinIO: Replicación o backup a S3
- Configuraciones: Git + secrets manager

### Recuperación
- RPO (Recovery Point Objective): 24 horas
- RTO (Recovery Time Objective): 4 horas
- Backups probados mensualmente
- Documentación de procedimientos

## Mejoras Futuras

### Corto Plazo
- [ ] Implementar Keycloak/Auth0
- [ ] Cache con Redis
- [ ] Tests e2e completos
- [ ] Monitoring con Prometheus

### Medio Plazo
- [ ] GraphQL API
- [ ] Real-time updates (WebSockets)
- [ ] Advanced analytics
- [ ] Mobile app nativa

### Largo Plazo
- [ ] Machine Learning para predicción de fallas
- [ ] IoT integration para monitoreo en tiempo real
- [ ] Multi-tenancy para múltiples hospitales
- [ ] Blockchain para trazabilidad

---

Para más detalles técnicos, consulta:
- [README del Backend](backend/README.md)
- [README del Frontend](frontend/README.md)
- [README del Worker](worker/README.md)
- [Guía de Desarrollo](GUÍA_DESARROLLO.md)
