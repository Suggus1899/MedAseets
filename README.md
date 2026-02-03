# Sistema de Inventario y Mantenimiento de Equipos Médicos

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

## Stack elegido (Full‑TypeScript / homogéneo)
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
