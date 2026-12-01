/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  googleAuth: {
    redirect: typeof routes['google_auth.redirect']
    callback: typeof routes['google_auth.callback']
  }
  profile: {
    show: typeof routes['profile.show']
  }
  accessTokens: {
    destroy: typeof routes['access_tokens.destroy']
  }
  mindMaps: {
    store: typeof routes['mind_maps.store']
    index: typeof routes['mind_maps.index']
    show: typeof routes['mind_maps.show']
    update: typeof routes['mind_maps.update']
    destroy: typeof routes['mind_maps.destroy']
  }
}
