# Documentación técnica — Slide Draft

Documento para quien vaya a mantener o ampliar el proyecto. Todo lo que aquí se describe se comprobó leyendo el código del repositorio; los puntos que **no** se han podido verificar están marcados como tales.

## 1. Visión general

```
┌──────────────┐  HTTP (REST)   ┌──────────────────────┐        ┌────────────┐
│  Cliente     │ ─────────────▶ │  API  AdonisJS 7     │ ─────▶ │ PostgreSQL │
│  React +     │                │  (api/, :3333)       │        └────────────┘
│  React Flow  │  WebSocket     │                      │        ┌────────────┐
│  + Yjs       │ ◀────────────▶ │  Socket.IO (mismo    │ ─────▶ │   Redis    │
│  (:5173)     │  (Socket.IO)   │  servidor HTTP)      │        └────────────┘
└──────────────┘                └──────────────────────┘
```

- **REST** para cuentas, sesión y gestión de mapas (crear, listar, renombrar, eliminar).
- **Socket.IO** para la edición en tiempo real y la presencia.
- **Yjs** (CRDT) en el cliente mantiene el contenido del mapa; el servidor **no interpreta** los cambios: reenvía las actualizaciones binarias y guarda el estado.
- **PostgreSQL** guarda usuarios, sesiones y mapas. **Redis** acelera: adaptador de Socket.IO (varias instancias), caché del estado y presencia.

## 2. Stack

| Capa | Tecnologías |
| --- | --- |
| Cliente | React 19, TypeScript, Vite, `@xyflow/react` (React Flow), `yjs`, `socket.io-client`, React Router |
| API | AdonisJS 7, TypeScript, Lucid ORM, VineJS (validación), AdonisJS Ally (Google), access tokens de AdonisJS Auth |
| Tiempo real | Socket.IO, `@socket.io/redis-adapter`, `redis` |
| Datos | PostgreSQL 16 (`pg`), Redis 7 |
| Pruebas | Japa (API) |
| Infraestructura | Docker Compose (desarrollo) |

## 3. Modelo de datos

**`users`**: `id` (serial), `full_name`, `email` (único, 254), `password` (nulo si se registró con Google; con *hash*), `username` (único, 50), `google_id` (único), `avatar_url`, `created_at`, `updated_at`.

**`auth_access_tokens`**: tokens de sesión (`type`, `hash`, `abilities`, `last_used_at`, `expires_at`…) ligados a `users`. Solo se guarda el *hash*; el valor en claro se entrega una vez.

**`mind_maps`**: `id` (UUID, lo genera la API), `title`, `owner_id` (FK a `users`, `ON DELETE CASCADE`), `yjs_state` (binario: estado Yjs completo), `snapshot` (JSONB: nodos y aristas legibles + `updatedBy`/`updatedAt`), `created_at`, `updated_at`.

Migraciones en `api/database/migrations/`.

## 4. API REST

Prefijo `/api`. Las rutas protegidas exigen `Authorization: Bearer <token>`.

| Método y ruta | Auth | Descripción |
| --- | --- | --- |
| `POST /signup` | no | Crea cuenta. Cuerpo: `username`, `fullName`, `email`, `password`, `passwordConfirmation`. |
| `POST /login` | no | Cuerpo: `email`, `password`. |
| `GET /google/redirect` | no | Inicia OAuth con Google. |
| `GET /google/callback` | no | Crea o encuentra el usuario y redirige a `FRONTEND_URL/auth/callback#token=…&name=…` (el token va en el **fragmento**, que no viaja al servidor ni a los registros). |
| `GET /me` | sí | Perfil del usuario. |
| `POST /logout` | sí | Revoca el token actual. |
| `GET /maps` | sí | Mapas **creados por** el usuario, del más nuevo al más antiguo. |
| `POST /maps` | sí | Crea mapa (`title`; si falta o está vacío, «Mapa sin título»). |
| `GET /maps/:id` | sí | Datos del mapa (cualquier usuario autenticado que conozca el UUID). |
| `PUT /maps/:id` | sí, **dueño** | Renombra y notifica el cambio a la sala (`map-title-updated`). |
| `DELETE /maps/:id` | sí, **dueño** | Elimina el mapa. |

Notas de contrato:
- `signup` y `login` responden envueltos: `{ "data": { "user": {…}, "token": "…" } }`.
- Validación (`api/app/validators/user.ts`): usuario 3–50 caracteres `[a-zA-Z0-9_.]` único; correo válido, único, máx. 254; contraseña 8–128 caracteres.
- Los identificadores de mapa se validan como UUID; un valor inválido responde 404.

## 5. Tiempo real (Socket.IO)

### 5.1 Conexión
El cliente conecta con `auth: { token }` (o cabecera `Authorization: Bearer`). El *middleware* de `api/start/ws.ts` verifica el token, carga al usuario y rechaza con `Unauthorized` si falla.

### 5.2 Eventos

| Evento | Dirección | Datos | Descripción |
| --- | --- | --- | --- |
| `join-map` | C → S | `mapId` (UUID) | Une el socket a la sala del mapa. Responde con `load-state`, `map-ready`, y pide a los demás `request-state` y `presence-request`. |
| `load-state` | S → C | `Buffer` Yjs | Estado guardado (de Redis o, si no, de PostgreSQL). |
| `map-ready` | S → C | — | El estado guardado ya se envió. El cliente solo crea la idea central inicial si el mapa sigue vacío tras este evento. |
| `request-state` | S → C | — | Un compañero pide que reenvíes tu estado completo (`sync-update`). |
| `sync-update` | C ↔ S ↔ C | `mapId`, update binario | Cambio incremental de Yjs; el servidor lo reenvía al resto de la sala. |
| `save-state` | C → S | `mapId`, estado, `snapshot?` | Persiste en Redis y PostgreSQL; responde `state-saved` a la sala. |
| `room-users` | S → C | `PresenceUser[]` | Lista de conectados (id, nombre, iniciales, color). |
| `presence-update` | C → S | `mapId`, `{cursor, selectedNodeId, editingNodeId}` | Estado de presencia propio. |
| `presence` | S → C | `{socketId, user, cursor, selectedNodeId, editingNodeId}` | Presencia de otra persona. |
| `presence-request` | S → C | — | Pide a los presentes que reenvíen su presencia (para quien acaba de entrar). |
| `presence-left` | S → C | `{socketId}` | Alguien se desconectó. |
| `map-title-updated` | S → C | `{title}` | El título cambió por la API. |
| `map-error` | S → C | `{message}` | ID inválido, mapa inexistente o error al cargar. |

### 5.3 Presencia: reglas de seguridad
- La **identidad** (nombre, iniciales, color) la añade siempre el servidor a partir del usuario autenticado; nunca se confía en lo que envía el cliente.
- `sanitizePresence` (`api/app/services/presence.ts`) descarta cualquier valor inesperado: los IDs de nodo deben cumplir `^[\w-]{1,64}$` y las coordenadas deben ser números finitos limitados a ±1 000 000.
- Un socket solo puede emitir presencia o actualizaciones en salas a las que se unió.
- Límite de frecuencia: el cliente agrupa el cursor cada 50 ms (con un envío final); el servidor descarta cambios **solo de cursor** que lleguen con menos de 25 ms de diferencia, pero nunca un cambio de selección o de edición.

### 5.4 Cómo se detecta quién edita qué
El cliente (`client/src/hooks/usePresence.ts`) publica `selectedNodeId` al seleccionar un nodo y `editingNodeId` cuando un `input` o `textarea` dentro de un nodo recibe el foco (y lo limpia al perder el foco). `PresenceLayer.tsx` dibuja el contorno con el nombre y los cursores; `PresenceActivity` lista la actividad textual. Las etiquetas compensan el zoom hasta un factor de 1,6 para seguir siendo legibles sin tapar el mapa.

## 6. Modelo de colaboración (Yjs)

- Un `Y.Doc` por mapa con dos `Y.Map`: `nodes` y `edges`.
- Cada nodo se guarda **completo** bajo su `id`. Consecuencia: dos personas que editan **nodos distintos** a la vez se fusionan sin pérdidas; si editan el **mismo nodo**, gana la última escritura (granularidad de nodo, no de campo).
- Dos ramas creadas a la vez sobre el mismo padre calculan el mismo hueco. Al llegar la remota, la de `id` mayor se desplaza 90 px (desempate determinista, `separateCollidingBranches` en `App.tsx`).
- La idea central inicial se crea solo tras `map-ready` y si no llegaron nodos, para evitar duplicados cuando dos personas abren un mapa vacío a la vez.
- Guardado: tras 800 ms sin cambios el cliente envía `save-state` con el estado completo y un `snapshot` JSON.
- Las propiedades `measured` de React Flow no se guardan en Yjs; el auto-organizado las toma del estado local.

## 7. Autenticación y seguridad

- Contraseñas con *hash* de AdonisJS; el modelo no las serializa (`serializeAs: null`).
- Tokens de acceso (`DbAccessTokensProvider`) validados tanto en REST como en WebSocket; `POST /logout` los revoca.
- CORS: en desarrollo abierto; en producción restringido a `FRONTEND_URL` (REST y Socket.IO).
- El callback de Google entrega el token en el fragmento de la URL y el cliente lo lee una sola vez.

### Limitaciones conocidas (no resueltas)
1. **Modelo de acceso a mapas**: cualquier cuenta autenticada que conozca el UUID puede abrir y **editar** un mapa (no hay roles lector/editor ni lista de invitados). El panel solo lista los mapas propios.
2. **Sin límite de intentos de inicio de sesión** (requeriría una dependencia o un almacén de contadores).
3. **Cuenta de Google con correo ya registrado**: el inicio con Google vincula por correo (`firstOrCreate`); conviene verificar el correo antes de fiarse de cuentas creadas con contraseña.
4. **Granularidad por nodo** en conflictos (ver §6) y sin historial de versiones ni «deshacer» colaborativo.
5. **Presencia por conexión**: la misma persona en dos pestañas aparece dos veces.
6. **Docker Compose y el flujo real de Google** no se han ejecutado de punta a punta.

## 8. Estructura del código

### API (`api/`)
- `start/routes.ts`: rutas REST. `start/ws.ts`: Socket.IO (auth, salas, sincronización, presencia).
- `app/controllers/`: `new_account`, `access_tokens`, `profile`, `google_auths`, `mind_maps`.
- `app/services/ws.ts`: servidor Socket.IO, adaptador Redis, caché de estado (TTL 1 h) y presencia (TTL 2 h) con **respaldo en memoria** si Redis no está disponible. `app/services/presence.ts`: saneamiento de presencia.
- `app/models/`: `user.ts` (con `initials`), `mind_map.ts`. `app/validators/user.ts`.
- `config/cors.ts`, `start/env.ts` (esquema de variables de entorno).

### Cliente (`client/src/`)
- `App.tsx`: rutas, inicio de sesión, panel (`Dashboard`) y editor (`MapRoomCanvas`). Usa estilos en línea; las mejoras visuales viven en `polish.css`.
- `components/`: `MindMapNode`, `PresenceLayer`, `Dialogs` + `useDialogs` (diálogos y avisos propios sobre `<dialog>`), `SiteHeader`, `SiteFooter`, `AuthCard`.
- `hooks/usePresence.ts`: presencia de otras personas y publicación de la propia.
- `utils/mindMapLayout.ts`: auto-organizado radial equilibrado.
- `index.css` define los tokens de diseño `--sd-*` y las fuentes (Fraunces e Inter); `polish.css` añade microinteracciones, esqueletos, diálogos, avisos y adaptación a teléfono.

## 9. Diseño e interacción

- Paleta cálida (crema, durazno, verde, azul, terracota) y tipografías Fraunces (títulos) e Inter (texto).
- Microinteracciones: elevación y pulsación de botones, tarjetas que aparecen en cascada, esqueleto de carga en el panel, diálogos con entrada suave y avisos temporales.
- Accesibilidad: foco visible, diálogos nativos `<dialog>` (foco atrapado, `Esc` cancela), tarjetas operables con teclado, `role="status"` en avisos y actividad, y respeto de `prefers-reduced-motion`.
- Adaptación a teléfono (≤ 720 px y ≤ 640 px): cabecera compacta, barra de herramientas con desplazamiento horizontal y minimapa oculto.

## 10. Pruebas

14 pruebas Japa en `api/tests/`:
- `unit/presence.spec.ts` (5): saneamiento de presencia.
- `unit/user_initials.spec.ts` (3): iniciales del usuario.
- `functional/auth_and_maps.spec.ts` (6): registro, correo repetido, inicio de sesión válido e inválido, token obligatorio, listado de mapas solo para su propietario y 404 con ids inválidos.

No hay pruebas automáticas de `PUT`/`DELETE` de mapas ni de los eventos de Socket.IO; esos flujos se comprobaron con los guiones de extremo a extremo descritos abajo.

Además se ejecutaron guiones de extremo a extremo con Playwright (no incluidos en el repositorio): flujo completo de un usuario en la interfaz y un escenario de dos y tres navegadores simultáneos que comprueba presencia, edición en nodos distintos, ramas simultáneas, persistencia y limpieza al salir.

## 11. Extender el proyecto

- **Nuevo campo en un nodo**: añade la propiedad a `MindMapNodeData` y edítala con `data.onChange(id, { campo })`; se sincroniza sola por Yjs.
- **Nuevo evento de tiempo real**: regístralo en `start/ws.ts`, valida siempre que el socket pertenezca a la sala y sanea la carga recibida.
- **Roles por mapa**: el cambio natural es una tabla de miembros (`map_id`, `user_id`, `role`) y comprobarla en `join-map`, `sync-update`, `save-state` y `GET /maps/:id`.
