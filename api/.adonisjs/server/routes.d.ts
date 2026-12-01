import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'google_auth.redirect': { paramsTuple?: []; params?: {} }
    'google_auth.callback': { paramsTuple?: []; params?: {} }
    'profile.show': { paramsTuple?: []; params?: {} }
    'access_tokens.destroy': { paramsTuple?: []; params?: {} }
    'mind_maps.store': { paramsTuple?: []; params?: {} }
    'mind_maps.index': { paramsTuple?: []; params?: {} }
    'mind_maps.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'mind_maps.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'mind_maps.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  GET: {
    'google_auth.redirect': { paramsTuple?: []; params?: {} }
    'google_auth.callback': { paramsTuple?: []; params?: {} }
    'profile.show': { paramsTuple?: []; params?: {} }
    'mind_maps.index': { paramsTuple?: []; params?: {} }
    'mind_maps.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  HEAD: {
    'google_auth.redirect': { paramsTuple?: []; params?: {} }
    'google_auth.callback': { paramsTuple?: []; params?: {} }
    'profile.show': { paramsTuple?: []; params?: {} }
    'mind_maps.index': { paramsTuple?: []; params?: {} }
    'mind_maps.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  POST: {
    'access_tokens.destroy': { paramsTuple?: []; params?: {} }
    'mind_maps.store': { paramsTuple?: []; params?: {} }
  }
  PUT: {
    'mind_maps.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  DELETE: {
    'mind_maps.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}