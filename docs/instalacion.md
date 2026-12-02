# Instalación y ejecución — Slide Draft

Esta guía explica cómo poner en marcha Slide Draft en tu computadora. Hay dos caminos: **local** (recomendado para desarrollar; es el que se ha verificado de principio a fin) y **Docker Compose**.

## 1. Requisitos

| Herramienta | Versión | Para qué |
| --- | --- | --- |
| Node.js | **24 o superior** | Lo exigen AdonisJS 7 y sus paquetes |
| npm | el que trae Node | Instalar dependencias |
| PostgreSQL | 16 (probado) | Base de datos principal |
| Redis | 7 (recomendado) | Adaptador de Socket.IO, caché del estado y presencia. Si no está disponible, el servidor sigue funcionando con memoria propia, válido solo para **una** instancia |
| Git | cualquiera | Clonar el repositorio |

Comprueba tu versión de Node con `node --version`.

## 2. Estructura del repositorio

```
.
├── api/               Backend (AdonisJS 7 + Socket.IO)
│   ├── app/           Controladores, modelos, servicios, validadores
│   ├── database/      Migraciones
│   ├── start/         Rutas (routes.ts) y WebSockets (ws.ts)
│   └── tests/         Pruebas con Japa
├── client/            Frontend (React 19 + Vite)
│   └── src/           App.tsx, componentes, hooks, páginas, utilidades
├── docs/              Esta documentación
└── docker-compose.yml Api, cliente, PostgreSQL y Redis
```

## 3. Instalación local (paso a paso)

### 3.1 Clonar

```bash
git clone https://github.com/Suggus1899/MedAseets.git
cd MedAseets
```

### 3.2 Preparar PostgreSQL y Redis

Crea la base de datos (ajusta usuario y contraseña a tu instalación):

```bash
psql -U postgres -c "CREATE DATABASE slidedraft_db;"
```

Asegúrate de que Redis escucha en `127.0.0.1:6379` (`redis-cli ping` debe responder `PONG`).

### 3.3 Configurar y arrancar la API

```bash
cd api
cp .env.example .env
```

Edita `api/.env`:

- `DB_HOST=127.0.0.1` y `REDIS_HOST=127.0.0.1` (el ejemplo trae `db` y `redis`, que son los nombres dentro de Docker).
- `DB_USER`, `DB_PASSWORD`, `DB_DATABASE` según tu PostgreSQL.
- `APP_KEY`: genera una con `node ace generate:key` (la escribe en el `.env`).
- `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`: son obligatorios para que la API arranque. Si no vas a usar el acceso con Google, deja los valores de ejemplo: el registro y el inicio de sesión con correo funcionan igual.

Instala, migra y arranca:

```bash
npm ci
node ace migration:run
npm run dev          # http://localhost:3333
```

### 3.4 Arrancar el cliente

En otra terminal:

```bash
cd client
cp .env.example .env     # VITE_API_URL=http://localhost:3333
npm ci
npm run dev              # http://localhost:5173
```

Abre <http://localhost:5173>, crea una cuenta y un mapa. Para probar la colaboración abre el enlace del mapa en otra ventana de incógnito con **otra** cuenta.

## 4. Variables de entorno de la API

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `NODE_ENV` | sí | `development`, `production` o `test` |
| `PORT`, `HOST` | sí | Puerto y dirección de escucha (`3333`, `0.0.0.0`) |
| `APP_KEY` | sí | Clave de la aplicación (`node ace generate:key`) |
| `LOG_LEVEL` | sí | Nivel de registro (`info`) |
| `SESSION_DRIVER` | sí | `cookie`, `memory` o `database` |
| `DB_CONNECTION` | sí | `pg` (o `sqlite`) |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_DATABASE` | sí (la contraseña es opcional) | Conexión a PostgreSQL |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` | sí (la contraseña es opcional) | Conexión a Redis |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | sí | Credenciales OAuth de Google |
| `FRONTEND_URL` | no | URL pública del cliente. En producción se usa para CORS y para volver tras el login con Google. Por defecto `http://localhost:5173` |

Variable del cliente: `VITE_API_URL` (URL de la API; por defecto `http://localhost:3333`).

## 5. Acceso con Google (opcional)

1. En Google Cloud Console crea unas credenciales **OAuth 2.0 → ID de cliente de aplicación web**.
2. Añade como URI de redirección autorizada: `http://localhost:3333/api/google/callback`.
3. Copia el ID y el secreto a `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`.
4. Reinicia la API. El botón **Continuar con Google** redirige a Google y, al volver, entra a tu panel.

> Estado: el flujo está implementado y su lógica se probó de forma aislada, pero **no se ha ejecutado de punta a punta con credenciales reales de Google**.

## 6. Instalación con Docker Compose

```bash
cp api/.env.example api/.env        # deja DB_HOST=db y REDIS_HOST=redis
cp client/.env.example client/.env
# completa APP_KEY y las credenciales de Google en api/.env
docker compose up --build
# en otra terminal:
docker compose exec api node ace migration:run
```

Abre <http://localhost:5173>. Servicios: `api` (3333), `client` (5173), `db` (`postgres:16-alpine`, 5432) y `redis` (7).

> Estado: el archivo `docker-compose.yml` y los `Dockerfile.dev` están revisados, pero **no se pudieron ejecutar** en el entorno donde se preparó este proyecto (sin demonio de Docker). Si algo falla, usa la instalación local.

## 7. Pruebas y verificación

```bash
# Base de datos de pruebas separada (una sola vez)
psql -U postgres -c "CREATE DATABASE slidedraft_test;"
cd api
DB_DATABASE=slidedraft_test node ace migration:run
DB_DATABASE=slidedraft_test node ace test     # 14 pruebas
npm run typecheck && npm run lint

cd ../client
npm run lint
npm run build                                 # tsc + vite
```

## 8. Compilar para producción

```bash
cd api    && npm run build     # genera build/
cd client && npm run build     # genera dist/ (archivos estáticos)
```

La API compilada se ejecuta con `node bin/server.js` desde `api/build` (con su `.env` y `npm ci --omit=dev` allí). El contenido de `client/dist` se sirve con cualquier servidor de estáticos, con `VITE_API_URL` apuntando a la API **antes** de compilar. Define `FRONTEND_URL` con la URL real del cliente y `NODE_ENV=production`.

> Estado: la compilación de ambos proyectos funciona; el despliegue completo en un servidor no se ha probado.

## 9. Solución de problemas

| Problema | Causa probable y solución |
| --- | --- |
| La API no arranca y menciona una variable | Falta una variable obligatoria del `.env` (por ejemplo `GOOGLE_CLIENT_ID`). Compara con `.env.example`. |
| `ECONNREFUSED 127.0.0.1:5432` | PostgreSQL no está corriendo o las credenciales no coinciden. |
| `relation "users" does not exist` | Faltan migraciones: `node ace migration:run`. |
| El editor muestra «Desconectado» | La API no corre, `VITE_API_URL` es incorrecta o el token caducó (cierra sesión y entra de nuevo). |
| Error de CORS en producción | `FRONTEND_URL` no coincide exactamente con el origen del cliente. |
| Dos procesos del servidor tras detener `npm run dev` | El proceso hijo `bin/server.ts` puede quedar vivo: termínalo con `pkill -f bin/server.ts`. |
| Mensaje sobre Redis al arrancar | Redis no responde; el servidor continúa con memoria propia (solo una instancia). |
