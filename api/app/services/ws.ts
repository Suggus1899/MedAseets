import { Server } from 'socket.io'
import { createAdapter } from '@socket.io/redis-adapter'
import { createClient, type RedisClientType } from 'redis'
import server from '@adonisjs/core/services/server'
import logger from '@adonisjs/core/services/logger'
import env from '#start/env'

export interface PresenceUser {
  id: number
  name: string
  initials: string
  color: string
}

const STATE_KEY_PREFIX = 'mindmap:state:'
const PRESENCE_KEY_PREFIX = 'mindmap:presence:'
const STATE_TTL_SECONDS = 3600
const PRESENCE_TTL_SECONDS = 7200

class Ws {
  io: Server | undefined
  private booted = false
  private pubClient: RedisClientType | undefined
  private subClient: RedisClientType | undefined
  private memoryStateCache = new Map<string, Buffer>()
  private memoryPresence = new Map<string, Map<string, PresenceUser>>()

  async boot() {
    if (this.booted) return

    this.booted = true
    this.io = new Server(server.getNodeServer(), {
      cors: {
        origin: '*',
      },
    })

    await this.setupRedisAdapter()
  }

  private get redisReady(): boolean {
    return Boolean(this.pubClient?.isReady)
  }

  private async setupRedisAdapter() {
    if (!this.io) return

    const host = env.get('REDIS_HOST')
    const port = env.get('REDIS_PORT')
    const password = env.get('REDIS_PASSWORD')

    const pubClient = createClient({
      socket: {
        host,
        port,
        reconnectStrategy: (retries) => (retries > 3 ? false : Math.min(retries * 200, 1000)),
      },
      password: password || undefined,
    })
    const subClient = pubClient.duplicate()

    pubClient.on('error', (err) => {
      logger.warn({ err }, 'Redis pubClient error in Socket.IO adapter')
    })
    subClient.on('error', (err) => {
      logger.warn({ err }, 'Redis subClient error in Socket.IO adapter')
    })

    try {
      await Promise.all([pubClient.connect(), subClient.connect()])
      this.pubClient = pubClient
      this.subClient = subClient
      this.io.adapter(createAdapter(pubClient, subClient))
      logger.info(`Socket.IO Redis adapter connected (${host}:${port})`)
    } catch (err) {
      logger.warn(
        { err },
        'Could not connect Socket.IO Redis adapter; falling back to in-memory adapter'
      )
      await Promise.allSettled([
        pubClient.isOpen ? pubClient.quit() : Promise.resolve(),
        subClient.isOpen ? subClient.quit() : Promise.resolve(),
      ])
    }
  }

  async getCachedState(mapId: string): Promise<Buffer | null> {
    if (this.redisReady && this.pubClient) {
      try {
        const encoded = await this.pubClient.get(`${STATE_KEY_PREFIX}${mapId}`)
        if (encoded) {
          return Buffer.from(encoded, 'base64')
        }
        return null
      } catch (err) {
        logger.warn({ err, mapId }, 'Failed reading cached Yjs state from Redis')
      }
    }
    return this.memoryStateCache.get(mapId) ?? null
  }

  async setCachedState(
    mapId: string,
    state: Buffer,
    ttlSeconds = STATE_TTL_SECONDS
  ): Promise<void> {
    if (this.redisReady && this.pubClient) {
      try {
        await this.pubClient.set(`${STATE_KEY_PREFIX}${mapId}`, state.toString('base64'), {
          EX: ttlSeconds,
        })
        return
      } catch (err) {
        logger.warn({ err, mapId }, 'Failed caching Yjs state in Redis')
      }
    }
    this.memoryStateCache.set(mapId, state)
  }

  async invalidateMapCache(mapId: string): Promise<void> {
    this.memoryStateCache.delete(mapId)
    this.memoryPresence.delete(mapId)

    if (this.redisReady && this.pubClient) {
      try {
        await this.pubClient.del([`${STATE_KEY_PREFIX}${mapId}`, `${PRESENCE_KEY_PREFIX}${mapId}`])
      } catch (err) {
        logger.warn({ err, mapId }, 'Failed invalidating map cache in Redis')
      }
    }
  }

  async addPresence(mapId: string, socketId: string, user: PresenceUser): Promise<PresenceUser[]> {
    if (this.redisReady && this.pubClient) {
      try {
        const key = `${PRESENCE_KEY_PREFIX}${mapId}`
        await this.pubClient.hSet(key, socketId, JSON.stringify(user))
        await this.pubClient.expire(key, PRESENCE_TTL_SECONDS)
        return await this.getPresence(mapId)
      } catch (err) {
        logger.warn({ err, mapId }, 'Failed adding presence in Redis')
      }
    }

    let room = this.memoryPresence.get(mapId)
    if (!room) {
      room = new Map()
      this.memoryPresence.set(mapId, room)
    }
    room.set(socketId, user)
    return this.deduplicateUsers(Array.from(room.values()))
  }

  async removePresence(mapId: string, socketId: string): Promise<PresenceUser[]> {
    if (this.redisReady && this.pubClient) {
      try {
        const key = `${PRESENCE_KEY_PREFIX}${mapId}`
        await this.pubClient.hDel(key, socketId)
        return await this.getPresence(mapId)
      } catch (err) {
        logger.warn({ err, mapId }, 'Failed removing presence in Redis')
      }
    }

    const room = this.memoryPresence.get(mapId)
    if (!room) return []
    room.delete(socketId)
    if (room.size === 0) {
      this.memoryPresence.delete(mapId)
      return []
    }
    return this.deduplicateUsers(Array.from(room.values()))
  }

  async getPresence(mapId: string): Promise<PresenceUser[]> {
    if (this.redisReady && this.pubClient) {
      try {
        const entries = await this.pubClient.hGetAll(`${PRESENCE_KEY_PREFIX}${mapId}`)
        const users: PresenceUser[] = []
        for (const raw of Object.values(entries)) {
          try {
            users.push(JSON.parse(raw) as PresenceUser)
          } catch {
            // ignore malformed entry
          }
        }
        return this.deduplicateUsers(users)
      } catch (err) {
        logger.warn({ err, mapId }, 'Failed reading presence from Redis')
      }
    }

    const room = this.memoryPresence.get(mapId)
    return room ? this.deduplicateUsers(Array.from(room.values())) : []
  }

  private deduplicateUsers(users: PresenceUser[]): PresenceUser[] {
    const byId = new Map<number, PresenceUser>()
    for (const user of users) {
      byId.set(user.id, user)
    }
    return Array.from(byId.values())
  }

  async close() {
    await Promise.allSettled([
      this.io ? new Promise<void>((resolve) => this.io?.close(() => resolve())) : Promise.resolve(),
      this.pubClient?.isOpen ? this.pubClient.quit() : Promise.resolve(),
      this.subClient?.isOpen ? this.subClient.quit() : Promise.resolve(),
    ])
  }
}

export default new Ws()
