import { useCallback, useEffect, useRef, useState } from 'react'
import { socket } from '../socket'

export interface PresenceUser {
  id: number
  name: string
  initials: string
  color: string
}

export interface PresenceState {
  cursor: { x: number; y: number } | null
  selectedNodeId: string | null
  editingNodeId: string | null
}

export interface PeerPresence extends PresenceState {
  socketId: string
  user: PresenceUser
}

const SEND_INTERVAL_MS = 50

/**
 * Presencia de los demás colaboradores de un mapa (cursor, nodo seleccionado y
 * nodo que están editando). El servidor añade la identidad de cada persona.
 */
export function usePresence(mapId: string) {
  const [peers, setPeers] = useState<Record<string, PeerPresence>>({})
  const mineRef = useRef<PresenceState>({
    cursor: null,
    selectedNodeId: null,
    editingNodeId: null,
  })
  const lastSentRef = useRef(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const flush = useCallback(() => {
    timerRef.current = undefined
    lastSentRef.current = Date.now()
    if (socket.connected) socket.emit('presence-update', mapId, mineRef.current)
  }, [mapId])

  /** Actualiza mi presencia; el envío se agrupa para no saturar la conexión. */
  const publish = useCallback(
    (patch: Partial<PresenceState>) => {
      mineRef.current = { ...mineRef.current, ...patch }
      const wait = SEND_INTERVAL_MS - (Date.now() - lastSentRef.current)
      if (wait <= 0) flush()
      else if (!timerRef.current) timerRef.current = setTimeout(flush, wait)
    },
    [flush],
  )

  useEffect(() => {
    const onPresence = (peer: PeerPresence) => {
      if (!peer?.socketId || !peer.user) return
      setPeers((prev) => ({ ...prev, [peer.socketId]: peer }))
    }
    const onLeft = (payload: { socketId?: string }) => {
      const socketId = payload?.socketId
      if (!socketId) return
      setPeers((prev) => {
        const next = { ...prev }
        delete next[socketId]
        return next
      })
    }
    // Alguien acaba de entrar: reenvío mi presencia para que me vea al instante
    const onRequest = () => flush()
    const onDisconnect = () => setPeers({})

    socket.on('presence', onPresence)
    socket.on('presence-left', onLeft)
    socket.on('presence-request', onRequest)
    socket.on('disconnect', onDisconnect)
    return () => {
      socket.off('presence', onPresence)
      socket.off('presence-left', onLeft)
      socket.off('presence-request', onRequest)
      socket.off('disconnect', onDisconnect)
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [flush])

  return { peers: Object.values(peers), publish }
}
