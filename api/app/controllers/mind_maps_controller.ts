import type { HttpContext } from '@adonisjs/core/http'
import MindMap from '#models/mind_map'
import ws from '#services/ws'
import crypto from 'node:crypto'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default class MindMapsController {
  async index({ auth, response }: HttpContext) {
    const user = await auth.authenticate()
    const maps = await MindMap.query()
      .where('ownerId', user.id)
      .orderBy('createdAt', 'desc')
      .select('id', 'title', 'createdAt', 'updatedAt')

    return response.ok(maps)
  }

  async store({ request, auth, response }: HttpContext) {
    const user = await auth.authenticate()
    const { title } = request.only(['title'])

    const map = new MindMap()
    map.id = crypto.randomUUID()
    map.title = typeof title === 'string' && title.trim() ? title.trim() : 'Mapa sin título'
    map.ownerId = user.id

    await map.save()
    return response.created(map)
  }

  async show({ params, response }: HttpContext) {
    if (!UUID_REGEX.test(params.id)) {
      return response.notFound({ message: 'Mapa no encontrado' })
    }

    try {
      const map = await MindMap.query()
        .where('id', params.id)
        .select('id', 'title', 'ownerId', 'createdAt', 'updatedAt')
        .firstOrFail()
      return response.ok(map)
    } catch {
      return response.notFound({ message: 'Mapa no encontrado' })
    }
  }

  async update({ request, params, auth, response }: HttpContext) {
    const user = await auth.authenticate()
    if (!UUID_REGEX.test(params.id)) {
      return response.notFound({ message: 'Mapa no encontrado' })
    }

    try {
      const map = await MindMap.findOrFail(params.id)
      if (map.ownerId !== user.id) {
        return response.forbidden({ message: 'No tienes permiso para editar este mapa' })
      }
      const { title } = request.only(['title'])
      if (typeof title === 'string' && title.trim()) {
        map.title = title.trim()
        await map.save()
        ws.io?.to(map.id).emit('map-title-updated', { title: map.title })
      }

      return response.ok(map)
    } catch {
      return response.notFound({ message: 'Mapa no encontrado' })
    }
  }

  async destroy({ params, auth, response }: HttpContext) {
    const user = await auth.authenticate()
    if (!UUID_REGEX.test(params.id)) {
      return response.notFound({ message: 'Mapa no encontrado' })
    }

    try {
      const map = await MindMap.findOrFail(params.id)
      if (map.ownerId !== user.id) {
        return response.forbidden({ message: 'No tienes permiso para eliminar este mapa' })
      }

      await map.delete()
      await ws.invalidateMapCache(map.id)
      return response.ok({ message: 'Mapa eliminado' })
    } catch {
      return response.notFound({ message: 'Mapa no encontrado' })
    }
  }
}
