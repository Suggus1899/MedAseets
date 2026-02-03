# Descripción del Repositorio

MedAssets es un sistema integral para la gestión de inventario y mantenimiento de equipos médicos en redes hospitalarias. Permite registrar activos, programar y controlar órdenes de trabajo (preventivas y correctivas), gestionar repuestos, y facilitar el trabajo de técnicos mediante una app web y móvil. El sistema está diseñado para ser seguro, escalable y accesible desde múltiples sedes, integrando autenticación robusta, notificaciones, almacenamiento de archivos y monitoreo de operaciones. Ideal para hospitales que buscan optimizar la disponibilidad y trazabilidad de sus equipos biomédicos.

# Guía de Desarrollo — MedAssets

Esta guía te orientará para abordar el desarrollo del sistema de forma modular y eficiente. Sigue los pasos y recomendaciones para avanzar ordenadamente y asegurar un MVP funcional.

## 1. Preparación y configuración inicial
1.1. Define la estructura del monorepo/workspace:
	- Crea carpetas para `/backend`, `/frontend`, `/worker`, `/mobile` o `/pwa`.
	- Añade archivos README.md en cada carpeta para documentar su propósito.
1.2. Configura Docker y docker-compose:
	- Escribe un `Dockerfile` para cada servicio (backend, frontend, worker).
	- Crea un `docker-compose.yml` que orqueste todos los servicios y la base de datos.
	- Prueba levantar todo con `docker-compose up`.
1.3. Prepara el repositorio con CI/CD básico:
	- Configura GitHub Actions o GitLab CI para ejecutar lint, tests y build en cada push.
	- Añade badges de estado en el README principal.
1.4. Configura la base de datos PostgreSQL y Prisma:
	- Instala PostgreSQL localmente o usa un contenedor.
	- Inicializa Prisma en el backend (`npx prisma init`).
	- Define el primer esquema y ejecuta migraciones iniciales (`npx prisma migrate dev`).

## 2. Backend (NestJS + Prisma)
2.1. Modelado de entidades principales:
	- Define modelos en Prisma: Activo, Orden de Trabajo, Usuario, Rol, Repuesto, AuditLog.
	- Relaciona entidades (por ejemplo, un Activo tiene muchas OTs).
	- Ejecuta migraciones y revisa la base de datos.
2.2. Implementación de endpoints:
	- Crea módulos y controladores en NestJS para cada entidad.
	- Implementa CRUD básico para activos y órdenes de trabajo.
	- Añade validaciones (DTOs, pipes) y manejo de errores.
2.3. Autenticación y autorización:
	- Integra Keycloak/Auth0 usando el módulo correspondiente de NestJS.
	- Protege rutas con guards y roles.
2.4. Lógica de generación automática de OTs:
	- Configura BullMQ y Redis.
	- Implementa workers para crear OTs preventivas según frecuencia.
2.5. Auditoría y logs:
	- Registra cambios críticos en AuditLog.
	- Añade logs de aplicación y errores.

## 3. Frontend Web (React + Chakra/Material)
3.1. Login y gestión de sesiones:
	- Integra autenticación con Keycloak/Auth0 (usando SDK o librería oficial).
	- Implementa almacenamiento seguro de tokens y refresco de sesión.
3.2. Dashboard y vistas de activos:
	- Crea una vista principal con resumen de activos y OTs.
	- Implementa tabla/listado de activos con filtros y búsqueda.
3.3. Gestión de órdenes de trabajo:
	- Formularios para crear y cerrar OTs.
	- Listado de OTs con estado y acciones rápidas.
3.4. Gestión básica de repuestos:
	- Vista de inventario de repuestos y movimientos IN/OUT.
3.5. Roles y permisos en la UI:
	- Oculta o muestra componentes según el rol del usuario.
	- Restringe acciones sensibles a roles autorizados.

## 4. Móvil / PWA (React Native o Ionic)
4.1. Login y flujo offline:
	- Integra autenticación (Keycloak/Auth0) y almacenamiento local de sesión.
	- Implementa almacenamiento offline (IndexedDB para PWA, SQLite/Realm para nativo).
4.2. Escaneo QR y ficha de activo:
	- Usa librería de escaneo QR para acceder a la ficha del activo.
	- Muestra información relevante y acciones disponibles.
4.3. Checklist y cierre de OT con fotos:
	- Formulario de checklist para técnicos.
	- Permite adjuntar fotos y comentarios.
	- Guarda datos offline si no hay conexión.
4.4. Sincronización offline/online:
	- Implementa lógica para sincronizar datos pendientes cuando vuelva la conexión.
	- Maneja conflictos con estrategia de "última actualización" y revisión manual si es necesario.

## 5. Integraciones y servicios
5.1. Almacenamiento de archivos:
	- Configura S3/MinIO y credenciales de acceso.
	- Implementa subida y descarga de archivos con enlaces firmados.
5.2. Notificaciones:
	- Integra SendGrid para emails y Twilio/WhatsApp para SMS/mensajería.
	- Crea plantillas de notificación para eventos clave (nueva OT, cierre, alerta de stock bajo).
5.3. Monitorización y métricas:
	- Instala Prometheus y Grafana para métricas de sistema y aplicación.
	- Añade dashboards para monitorear salud, OTs abiertas/cerradas, etc.
5.4. Backups automáticos:
	- Programa backups periódicos de PostgreSQL (pg_dump, snapshots en S3).
	- Documenta el proceso de restauración.

## 6. Testing y documentación
6.1. Pruebas unitarias y de integración:
	- Escribe tests para servicios, controladores y lógica de negocio.
	- Usa Jest (backend) y Testing Library/Playwright/Cypress (frontend).
6.2. Pruebas e2e:
	- Implementa pruebas de flujo completo (crear activo, OT, cierre, etc.).
6.3. Documentación de API:
	- Genera documentación Swagger/OpenAPI desde el backend.
	- Mantén la documentación actualizada con cada cambio.
6.4. Manuales de usuario y arquitectura:
	- Prepara guías para usuarios finales y técnicos.
	- Documenta la arquitectura, ERD y diagramas de flujo.

---

## Consejos prácticos
- Prioriza siempre el MVP: activos, órdenes de trabajo y flujo básico de técnicos.
- Comparte tipos (DTOs/interfaces) entre backend y frontend para evitar errores.
- Usa migraciones y seeders para poblar la base de datos en desarrollo.
- Automatiza pruebas y despliegues desde el inicio.
- Documenta cada módulo y endpoint conforme avances.

---

## Siguiente paso sugerido
Comienza por la preparación y configuración inicial. Una vez tengas la base lista, avanza al modelado de entidades y el backend.

---

¿Dudas? Consulta esta guía antes de avanzar a la siguiente etapa.