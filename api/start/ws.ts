import app from '@adonisjs/core/services/app'
import logger from '@adonisjs/core/services/logger'
import { Secret } from '@adonisjs/core/helpers'
import ws, { type PresenceUser } from '#services/ws'
import MindMap from '#models/mind_map'
import User from '#models/user'
import { sanitizePresence } from '#services/presence'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const USER_COLORS = ['#557a54', '#5574a1', '#5f8f96', '#b07a2a', '#c86869', '#b44c71', '#7a9a6f']

function buildPresenceUser(user: User): PresenceUser {
  return {
    id: user.id,
    name: user.fullName || user.email,
    initials: user.initials,
    color: USER_COLORS[user.id % USER_COLORS.length],
  }
}

app.ready(async () => {
  await ws.boot()

  if (!ws.io) return

  ws.io.use(async (socket, next) => {
    try {
      const authHeader = socket.handshake.headers.authorization
      const bearerToken =
        typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
          ? authHeader.slice(7)
          : undefined
      const rawToken =
        typeof socket.handshake.auth?.token === 'string' ? socket.handshake.auth.token : bearerToken

      if (!rawToken) {
        return next(new Error('Unauthorized'))
      }

      const accessToken = await User.accessTokens.verify(new Secret(rawToken))
      if (!accessToken || accessToken.isExpired()) {
        return next(new Error('Unauthorized'))
      }

      const user = await User.find(accessToken.tokenableId)
      if (!user) {
        return next(new Error('Unauthorized'))
      }

      socket.data.user = user
      socket.data.joinedMaps = new Set<string>()
      return next()
    } catch (err) {
      logger.warn({ err }, 'Socket.IO authentication error')
      return next(new Error('Unauthorized'))
    }
  })

  ws.io.on('connection', (socket) => {
    const user = socket.data.user as User
    const joinedMaps = (socket.data.joinedMaps as Set<string>) ?? new Set<string>()
    logger.info(`Cliente conectado: ${socket.id} (${user?.email ?? 'desconocido'})`)

    socket.on('join-map', async (mapId: unknown) => {
      if (typeof mapId !== 'string' || !UUID_REGEX.test(mapId)) {
        socket.emit('map-error', { message: 'ID de mapa inválido' })
        return
      }

      try {
        const map = await MindMap.find(mapId)
        if (!map) {
          socket.emit('map-error', { message: 'Mapa no encontrado' })
          return
        }

        await socket.join(mapId)
        joinedMaps.add(mapId)
        logger.info(`Socket ${socket.id} se unió al mapa: ${mapId}`)

        const users = await ws.addPresence(mapId, socket.id, buildPresenceUser(user))
        ws.io?.to(mapId).emit('room-users', users)

        let stateBuffer = await ws.getCachedState(mapId)
        if (!stateBuffer && map.yjsState) {
          stateBuffer = Buffer.isBuffer(map.yjsState) ? map.yjsState : Buffer.from(map.yjsState)
          await ws.setCachedState(mapId, stateBuffer)
        }

        if (stateBuffer) {
          socket.emit('load-state', stateBuffer)
        }

        // Avisa de que el estado guardado ya se envió: el cliente solo crea la
        // idea central inicial si, llegado este punto, el mapa sigue vacío.
        socket.emit('map-ready')

        socket.to(mapId).emit('request-state')
        // Los demás reenvían su presencia para que quien entra los vea al instante
        socket.to(mapId).emit('presence-request')
      } catch (err) {
        logger.error({ err, mapId }, 'Error al unirse al mapa')
        socket.emit('map-error', { message: 'Error al cargar el mapa' })
      }
    })

    socket.on('sync-update', (mapId: unknown, update: unknown) => {
      if (typeof mapId !== 'string' || !socket.rooms.has(mapId)) return
      socket.to(mapId).emit('sync-update', update)
    })

    let lastPresence: ReturnType<typeof sanitizePresence> | null = null
    let lastPresenceAt = 0
    socket.on('presence-update', (mapId: unknown, payload: unknown) => {
      if (typeof mapId !== 'string' || !socket.rooms.has(mapId)) return

      const presence = sanitizePresence(payload)

      // Los movimientos de cursor llegan muy seguido: se descartan los excesivos,
      // pero nunca un cambio de selección o de edición.
      const now = Date.now()
      const onlyCursorChanged =
        lastPresence !== null &&
        lastPresence.selectedNodeId === presence.selectedNodeId &&
        lastPresence.editingNodeId === presence.editingNodeId
      if (onlyCursorChanged && now - lastPresenceAt < 25) return
      lastPresence = presence
      lastPresenceAt = now

      socket.to(mapId).emit('presence', {
        socketId: socket.id,
        user: buildPresenceUser(user),
        ...presence,
      })
    })

    socket.on('save-state', async (mapId: unknown, state: unknown, snapshot?: unknown) => {
      if (typeof mapId !== 'string' || !socket.rooms.has(mapId)) return
      if (
        !(state instanceof Uint8Array) &&
        !Buffer.isBuffer(state) &&
        !(state instanceof ArrayBuffer)
      ) {
        return
      }

      try {
        const buffer = Buffer.isBuffer(state)
          ? state
          : Buffer.from(state instanceof ArrayBuffer ? new Uint8Array(state) : state)

        await ws.setCachedState(mapId, buffer)

        const map = await MindMap.find(mapId)
        if (map) {
          map.yjsState = buffer
          if (snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot)) {
            map.snapshot = {
              ...(snapshot as Record<string, unknown>),
              updatedBy: user?.id ?? null,
              updatedAt: new Date().toISOString(),
            }
          }
          await map.save()
          ws.io?.to(mapId).emit('state-saved', { savedAt: new Date().toISOString() })
        }
      } catch (err) {
        logger.error({ err, mapId }, 'Error guardando estado Yjs del mapa')
      }
    })

    socket.on('disconnect', async () => {
      logger.info(`Cliente desconectado: ${socket.id}`)
      for (const mapId of joinedMaps) {
        const users = await ws.removePresence(mapId, socket.id)
        ws.io?.to(mapId).emit('room-users', users)
        ws.io?.to(mapId).emit('presence-left', { socketId: socket.id })
      }
      joinedMaps.clear()
    })
  })
})

app.terminating(async () => {
  await ws.close()
})
