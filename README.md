# Slide Draft — Mapas Mentales Colaborativos

Aplicación web para crear y editar **mapas mentales colaborativos en tiempo real**, construida con React, React Flow, Yjs (CRDT), AdonisJS, Socket.IO, PostgreSQL y Redis.

## Características principales

- **Autenticación con Google (OAuth 2.0)** mediante AdonisJS Ally y tokens de acceso (`DbAccessTokensProvider`) tanto en REST como en WebSockets.
- **Gestión de mapas**: listar, crear, renombrar (también en línea desde el editor), compartir mediante enlace directo y eliminar mapas.
- **Editor visual de mapas mentales**:
  - Nodos con 4 puntos de conexión, paleta de colores por rama, 4 estilos (`Raíz`, `Tarjeta`, `Cápsula`, `Nota`), selector de íconos y notas/detalles.
  - Creación rápida de ramas hijas (`+ Rama` o tecla `Tab`), auto-organización radial balanceada (`Auto-organizar`), centrado de vista, minimapa y exportación a JSON.
  - Inspector de conexiones con etiquetas, tipos de trazo (`Curva`, `Ortogonal`, `Recta`), animación y color.
- **Colaboración en tiempo real y escalabilidad**:
  - Sincronización libre de conflictos con **Yjs** sobre **Socket.IO**.
  - Persistencia en **PostgreSQL** (`yjs_state` binario + `snapshot` JSONB).
  - **Redis** como adaptador pub/sub de Socket.IO, caché caliente del estado Yjs y presencia distribuida de colaboradores conectados.

## Stack tecnológico

- **Frontend (`client/`)**: React 19, TypeScript, Vite, `@xyflow/react`, `yjs`, `socket.io-client`.
- **Backend (`api/`)**: AdonisJS 7, TypeScript, Lucid ORM, Socket.IO, `@socket.io/redis-adapter`, `redis`, `pg`.
- **Infraestructura**: Docker Compose (`api`, `client`, `postgres:16-alpine`, `redis:7-alpine`).

## Inicio rápido con Docker

1. **Clonar el repositorio y configurar variables de entorno**:

   ```bash
   cp api/.env.example api/.env
   cp client/.env.example client/.env
   ```

2. **Completar credenciales en `api/.env`**:
   - Genera una `APP_KEY` (por ejemplo con `cd api && node ace generate:key`).
   - Configura `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` desde Google Cloud Console con la URI de redirección autorizada:
     `http://localhost:3333/api/google/callback`
   - Define `FRONTEND_URL` con la URL pública del frontend (por defecto `http://localhost:5173`). Se usa para CORS en producción y para redirigir tras el login con Google.

3. **Levantar los servicios**:

   ```bash
   docker compose up --build
   ```

4. **Ejecutar migraciones de base de datos** (en otra terminal):

   ```bash
   docker compose exec api node ace migration:run
   ```

5. Abrir la aplicación en [http://localhost:5173](http://localhost:5173).

## Scripts útiles

### Backend (`api/`)
- `npm run dev` — Servidor de desarrollo con HMR (`:3333`)
- `npm run typecheck` — Verificación de tipos TypeScript
- `npm run lint` — ESLint
- `npm run test` — Pruebas con Japa (requieren PostgreSQL; usa una base de datos aparte, por ejemplo `DB_DATABASE=slidedraft_test`, con las migraciones aplicadas)

> Requiere **Node.js 24 o superior** (lo exigen AdonisJS 7 y sus paquetes); las imágenes Docker de desarrollo ya usan `node:24-alpine`.

### Contrato de la API
Las respuestas de `POST /api/signup` y `POST /api/login` vienen envueltas: `{ "data": { "user": {...}, "token": "..." } }`.

### Frontend (`client/`)
- `npm run dev` — Servidor de desarrollo Vite (`:5173`)
- `npm run build` — Compilación TypeScript + Vite
- `npm run lint` — ESLint

## Documentación

Toda la documentación está en [`docs/`](docs/) (Markdown) y en PDF en [`docs/pdf/`](docs/pdf/):

- [Manual de usuario](docs/manual-usuario.md) — paso a paso.
- [Instalación y ejecución](docs/instalacion.md).
- [Documentación técnica](docs/documentacion-tecnica.md).
- [Guía rápida de usuario](docs/guia-rapida-usuario.md).
- [Informe de estado](docs/estado-del-proyecto.md) — módulos terminados y por desarrollar.
