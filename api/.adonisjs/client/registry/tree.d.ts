/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  newAccount: {
    store: typeof routes['new_account.store']
  }
  accessTokens: {
    store: typeof routes['access_tokens.store']
    destroy: typeof routes['access_tokens.destroy']
  }
  googleAuth: {
    redirect: typeof routes['google_auth.redirect']
    callback: typeof routes['google_auth.callback']
  }
  profile: {
    show: typeof routes['profile.show']
  }
  mindMaps: {
    store: typeof routes['mind_maps.store']
    index: typeof routes['mind_maps.index']
    show: typeof routes['mind_maps.show']
    update: typeof routes['mind_maps.update']
    destroy: typeof routes['mind_maps.destroy']
  }
}
