import { ViewportPortal, useStore } from '@xyflow/react'
import type { PeerPresence } from '../hooks/usePresence'
import type { MindMapFlowNode } from '../utils/mindMapLayout'
import './presence.css'

const DEFAULT_NODE_SIZE = { width: 220, height: 64 }

function nodeSize(node: MindMapFlowNode) {
  return {
    width: node.measured?.width ?? node.width ?? DEFAULT_NODE_SIZE.width,
    height: node.measured?.height ?? node.height ?? DEFAULT_NODE_SIZE.height,
  }
}

/** Cursores con nombre y contorno en los nodos que otras personas tienen seleccionados o editan. */
export function PresenceLayer({
  peers,
  nodes,
}: {
  peers: PeerPresence[]
  nodes: MindMapFlowNode[]
}) {
  const zoom = useStore((state) => state.transform[2])
  // Compensa el zoom para que las etiquetas se lean, sin crecer sin límite al alejarse.
  const labelScale = Math.min(1 / zoom, 1.6)

  const highlighted = nodes
    .map((node) => ({
      node,
      onIt: peers.filter((p) => p.editingNodeId === node.id || p.selectedNodeId === node.id),
    }))
    .filter((entry) => entry.onIt.length > 0)

  return (
    <ViewportPortal>
      {highlighted.map(({ node, onIt }) => {
        const { width, height } = nodeSize(node)
        const lead = onIt.find((p) => p.editingNodeId === node.id) ?? onIt[0]
        const editing = onIt.some((p) => p.editingNodeId === node.id)
        return (
          <div
            key={node.id}
            className="sd-peer-outline"
            data-editing={editing || undefined}
            style={{
              transform: `translate(${node.position.x - 5}px, ${node.position.y - 5}px)`,
              width: width + 10,
              height: height + 10,
              borderColor: lead.user.color,
            }}
          >
            <div className="sd-peer-tags" style={{ transform: `scale(${labelScale})` }}>
              {onIt.map((p) => (
                <span key={p.socketId} className="sd-peer-tag" style={{ background: p.user.color }}>
                  {p.user.name}
                  {p.editingNodeId === node.id ? ' · editando' : ''}
                </span>
              ))}
            </div>
          </div>
        )
      })}

      {peers
        .filter((p) => p.cursor)
        .map((p) => (
          <div
            key={p.socketId}
            className="sd-cursor"
            style={{
              transform: `translate(${p.cursor!.x}px, ${p.cursor!.y}px)`,
            }}
          >
            <div
              style={{
                transform: `scale(${labelScale})`,
                transformOrigin: '0 0',
              }}
            >
              <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true">
                <path
                  d="M1.5 1.2 16 11.6l-6.3 1.1-3 6.4z"
                  fill={p.user.color}
                  stroke="#fffaf3"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="sd-cursor-name" style={{ background: p.user.color }}>
                {p.user.name}
              </span>
            </div>
          </div>
        ))}
    </ViewportPortal>
  )
}

function describe(peer: PeerPresence, nodes: MindMapFlowNode[]): string {
  const labelOf = (id: string | null) => {
    const label = id ? nodes.find((n) => n.id === id)?.data.label : undefined
    return label ? `«${label}»` : 'un nodo'
  }
  if (peer.editingNodeId) return `edita ${labelOf(peer.editingNodeId)}`
  if (peer.selectedNodeId) return `seleccionó ${labelOf(peer.selectedNodeId)}`
  return 'está viendo el mapa'
}

/** Lista legible de quién está haciendo qué en este momento. */
export function PresenceActivity({
  peers,
  nodes,
}: {
  peers: PeerPresence[]
  nodes: MindMapFlowNode[]
}) {
  if (peers.length === 0) return null
  const visible = peers.slice(0, 4)
  return (
    <ul
      className="sd-activity"
      role="status"
      aria-live="polite"
      aria-label="Actividad de los colaboradores"
    >
      {visible.map((p) => (
        <li key={p.socketId}>
          <i style={{ background: p.user.color }} aria-hidden="true" />
          <b>{p.user.name}</b> {describe(p, nodes)}
        </li>
      ))}
      {peers.length > visible.length && (
        <li className="sd-activity-more">+{peers.length - visible.length} más</li>
      )}
    </ul>
  )
}
