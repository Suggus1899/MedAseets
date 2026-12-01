import { BaseTransformer } from '@adonisjs/core/transformers'
import MindMap from '#models/mind_map'

export default class MindMapTransformer extends BaseTransformer<MindMap> {
  toObject() {
    return this.pick(this.resource, ['id'])
  }
}