/**
 * Presencia de colaboradores en un mapa: qué nodo tiene seleccionado o está
 * editando cada persona y dónde está su cursor.
 *
 * Todo lo que llega del cliente se sanea aquí; la identidad (nombre, color) la
 * añade siempre el servidor a partir del usuario autenticado del socket.
 */

export interface PresenceState {
  cursor: { x: number; y: number } | null
  selectedNodeId: string | null
  editingNodeId: string | null
}

const NODE_ID_REGEX = /^[\w-]{1,64}$/
const MAX_COORDINATE = 1_000_000

function cleanNodeId(value: unknown): string | null {
  return typeof value === 'string' && NODE_ID_REGEX.test(value) ? value : null
}

function cleanCoordinate(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  return Math.max(-MAX_COORDINATE, Math.min(MAX_COORDINATE, value))
}

export function sanitizePresence(input: unknown): PresenceState {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const rawCursor = (raw.cursor && typeof raw.cursor === 'object' ? raw.cursor : null) as Record<
    string,
    unknown
  > | null

  const x = rawCursor ? cleanCoordinate(rawCursor.x) : null
  const y = rawCursor ? cleanCoordinate(rawCursor.y) : null

  return {
    cursor: x !== null && y !== null ? { x, y } : null,
    selectedNodeId: cleanNodeId(raw.selectedNodeId),
    editingNodeId: cleanNodeId(raw.editingNodeId),
  }
}
