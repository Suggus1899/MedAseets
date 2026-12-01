/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

export type { Route, Path } from './schema.d.ts'

const placeholder: any = {}

const routes = {
  'new_account.store': {
    methods: ["POST"],
    pattern: '/api/signup',
    tokens: [[0,"api"],[0,"signup"]],
    types: placeholder as Registry['new_account.store']['types'],
  },
  'access_tokens.store': {
    methods: ["POST"],
    pattern: '/api/login',
    tokens: [[0,"api"],[0,"login"]],
    types: placeholder as Registry['access_tokens.store']['types'],
  },
  'google_auth.redirect': {
    methods: ["GET","HEAD"],
    pattern: '/api/google/redirect',
    tokens: [[0,"api"],[0,"google"],[0,"redirect"]],
    types: placeholder as Registry['google_auth.redirect']['types'],
  },
  'google_auth.callback': {
    methods: ["GET","HEAD"],
    pattern: '/api/google/callback',
    tokens: [[0,"api"],[0,"google"],[0,"callback"]],
    types: placeholder as Registry['google_auth.callback']['types'],
  },
  'profile.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/me',
    tokens: [[0,"api"],[0,"me"]],
    types: placeholder as Registry['profile.show']['types'],
  },
  'access_tokens.destroy': {
    methods: ["POST"],
    pattern: '/api/logout',
    tokens: [[0,"api"],[0,"logout"]],
    types: placeholder as Registry['access_tokens.destroy']['types'],
  },
  'mind_maps.store': {
    methods: ["POST"],
    pattern: '/api/maps',
    tokens: [[0,"api"],[0,"maps"]],
    types: placeholder as Registry['mind_maps.store']['types'],
  },
  'mind_maps.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/maps',
    tokens: [[0,"api"],[0,"maps"]],
    types: placeholder as Registry['mind_maps.index']['types'],
  },
  'mind_maps.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/maps/:id',
    tokens: [[0,"api"],[0,"maps"],[1,"id"]],
    types: placeholder as Registry['mind_maps.show']['types'],
  },
  'mind_maps.update': {
    methods: ["PUT"],
    pattern: '/api/maps/:id',
    tokens: [[0,"api"],[0,"maps"],[1,"id"]],
    types: placeholder as Registry['mind_maps.update']['types'],
  },
  'mind_maps.destroy': {
    methods: ["DELETE"],
    pattern: '/api/maps/:id',
    tokens: [[0,"api"],[0,"maps"],[1,"id"]],
    types: placeholder as Registry['mind_maps.destroy']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
