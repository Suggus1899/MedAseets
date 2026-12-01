import type { Edge, Node } from '@xyflow/react'

export type MindMapNodeShape = 'root' | 'rounded' | 'pill' | 'note'

export const BRANCH_COLORS = [
  { name: 'Salvia', value: '#9ecd92' },
  { name: 'Bosque', value: '#679669' },
  { name: 'Laguna', value: '#7dacb4' },
  { name: 'Índigo', value: '#5574a1' },
  { name: 'Terracota', value: '#c86869' },
  { name: 'Frambuesa', value: '#b44c71' },
  { name: 'Miel', value: '#ebbe7b' },
  { name: 'Grafito', value: '#8a7b6d' },
] as const

export const NODE_ICONS = ['💡', '🎯', '⭐', '🔥', '📌', '✅', '⚠️', '📚', '🚀', '💬'] as const

export type MindMapNodeData = {
  label: string
  color?: string
  shape?: MindMapNodeShape
  icon?: string
  notes?: string
  onChange?: (
    id: string,
    patch: Partial<Omit<MindMapNodeData, 'onChange' | 'onAddChild' | 'onDelete'>>
  ) => void
  onAddChild?: (parentId: string) => void
  onDelete?: (id: string) => void
}

export type MindMapFlowNode = Node<MindMapNodeData, 'editable'>

export interface MindMapSnapshot {
  nodes: Array<{
    id: string
    type: string
    position: { x: number; y: number }
    data: {
      label: string
      color?: string
      shape?: string
      icon?: string
      notes?: string
    }
  }>
  edges: Array<{
    id: string
    source: string
    target: string
    sourceHandle?: string | null
    targetHandle?: string | null
    type?: string
    label?: unknown
    animated?: boolean
    style?: Record<string, unknown>
  }>
}

export function serializeSnapshot(nodes: MindMapFlowNode[], edges: Edge[]): MindMapSnapshot {
  return {
    nodes: nodes.map((n) => ({
      id: n.id,
      type: n.type || 'editable',
      position: { x: Math.round(n.position.x), y: Math.round(n.position.y) },
      data: {
        label: n.data.label,
        color: n.data.color,
        shape: n.data.shape,
        icon: n.data.icon,
        notes: n.data.notes,
      },
    })),
    edges: edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle ?? null,
      targetHandle: e.targetHandle ?? null,
      type: e.type,
      label: e.label,
      animated: e.animated,
      style: e.style as Record<string, unknown> | undefined,
    })),
  }
}

export function computeChildPlacement(
  parent: MindMapFlowNode,
  allNodes: MindMapFlowNode[],
  allEdges: Edge[]
): { position: { x: number; y: number }; sourceHandle: string; targetHandle: string } {
  const existingChildren = allEdges
    .filter((e) => e.source === parent.id)
    .map((e) => allNodes.find((n) => n.id === e.target))
    .filter((n): n is MindMapFlowNode => Boolean(n))

  const root = allNodes.find((n) => n.data.shape === 'root') || allNodes[0]

  let direction: 1 | -1 = 1
  if (parent.id === root?.id) {
    // Alternate right and left branches from root for balanced mind maps
    const rightCount = existingChildren.filter((c) => c.position.x >= parent.position.x).length
    const leftCount = existingChildren.length - rightCount
    direction = rightCount <= leftCount ? 1 : -1
  } else if (root && parent.position.x < root.position.x) {
    direction = -1
  }

  const sameSideSiblings = existingChildren.filter((c) =>
    direction === 1 ? c.position.x >= parent.position.x : c.position.x < parent.position.x
  )

  const xOffset = 280 * direction
  const verticalGap = 115
  const index = sameSideSiblings.length
  const yOffset =
    index === 0
      ? 0
      : Math.ceil(index / 2) * verticalGap * (index % 2 === 1 ? -1 : 1)

  return {
    position: {
      x: Math.round(parent.position.x + xOffset),
      y: Math.round(parent.position.y + yOffset),
    },
    sourceHandle: direction === 1 ? 'right' : 'left',
    targetHandle: direction === 1 ? 'left' : 'right',
  }
}

export function computeMindMapLayout(
  nodes: MindMapFlowNode[],
  edges: Edge[]
): { nodes: MindMapFlowNode[]; edges: Edge[] } {
  if (nodes.length === 0) return { nodes, edges }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  const incomingCount = new Map<string, number>()
  const childrenMap = new Map<string, string[]>()

  for (const n of nodes) {
    incomingCount.set(n.id, 0)
    childrenMap.set(n.id, [])
  }

  for (const e of edges) {
    if (nodeMap.has(e.source) && nodeMap.has(e.target) && e.source !== e.target) {
      childrenMap.get(e.source)!.push(e.target)
      incomingCount.set(e.target, (incomingCount.get(e.target) || 0) + 1)
    }
  }

  const root =
    nodes.find((n) => n.data.shape === 'root') ||
    nodes.find((n) => (incomingCount.get(n.id) || 0) === 0) ||
    nodes[0]

  // Build spanning tree via BFS to avoid cycles
  const visited = new Set<string>([root.id])
  const treeChildren = new Map<string, string[]>()
  const queue = [root.id]

  while (queue.length > 0) {
    const current = queue.shift()!
    const validChildren: string[] = []
    for (const childId of childrenMap.get(current) || []) {
      if (!visited.has(childId)) {
        visited.add(childId)
        validChildren.push(childId)
        queue.push(childId)
      }
    }
    treeChildren.set(current, validChildren)
  }

  const VERTICAL_GAP = 110
  // Espacio libre entre un nodo y sus hijos. La distancia entre esquinas se calcula
  // con el ancho real de cada nodo, para que nunca se superpongan.
  const HORIZONTAL_GAP = 80
  const DEFAULT_NODE_WIDTH = 220
  const widthOf = (id: string): number => {
    const node = nodeMap.get(id)
    return node?.measured?.width ?? node?.width ?? DEFAULT_NODE_WIDTH
  }

  const subtreeHeight = new Map<string, number>()
  const measureHeight = (id: string): number => {
    const kids = treeChildren.get(id) || []
    if (kids.length === 0) {
      subtreeHeight.set(id, VERTICAL_GAP)
      return VERTICAL_GAP
    }
    const total = kids.reduce((acc, kid) => acc + measureHeight(kid), 0)
    subtreeHeight.set(id, Math.max(VERTICAL_GAP, total))
    return subtreeHeight.get(id)!
  }

  const rootKids = treeChildren.get(root.id) || []
  const rightKids: string[] = []
  const leftKids: string[] = []
  rootKids.forEach((kid, idx) => {
    if (idx % 2 === 0) rightKids.push(kid)
    else leftKids.push(kid)
  })

  for (const kid of rootKids) measureHeight(kid)

  const positions = new Map<string, { x: number; y: number }>()
  const sideOfNode = new Map<string, 'root' | 'left' | 'right'>()
  positions.set(root.id, { x: 0, y: 0 })
  sideOfNode.set(root.id, 'root')

  const placeSubtree = (id: string, parentId: string, centerY: number, dir: 1 | -1) => {
    const parent = positions.get(parentId) ?? { x: 0, y: 0 }
    const x =
      dir === 1
        ? parent.x + widthOf(parentId) + HORIZONTAL_GAP
        : parent.x - widthOf(id) - HORIZONTAL_GAP
    positions.set(id, { x: Math.round(x), y: Math.round(centerY) })
    sideOfNode.set(id, dir === 1 ? 'right' : 'left')

    const kids = treeChildren.get(id) || []
    if (kids.length === 0) return

    const totalH = kids.reduce((acc, k) => acc + (subtreeHeight.get(k) || VERTICAL_GAP), 0)
    let cursorY = centerY - totalH / 2
    for (const kid of kids) {
      const h = subtreeHeight.get(kid) || VERTICAL_GAP
      placeSubtree(kid, id, cursorY + h / 2, dir)
      cursorY += h
    }
  }

  const placeSide = (kids: string[], dir: 1 | -1) => {
    if (kids.length === 0) return
    const totalH = kids.reduce((acc, k) => acc + (subtreeHeight.get(k) || VERTICAL_GAP), 0)
    let cursorY = -totalH / 2
    for (const kid of kids) {
      const h = subtreeHeight.get(kid) || VERTICAL_GAP
      placeSubtree(kid, root.id, cursorY + h / 2, dir)
      cursorY += h
    }
  }

  placeSide(rightKids, 1)
  placeSide(leftKids, -1)

  // Place any unvisited/orphan nodes neatly centered below the tree
  const orphans = nodes.filter((n) => !visited.has(n.id))
  if (orphans.length > 0) {
    let maxY = 0
    for (const pos of positions.values()) {
      if (pos.y > maxY) maxY = pos.y
    }
    const baseY = maxY + 180
    const startX = -((orphans.length - 1) * 240) / 2
    orphans.forEach((n, idx) => {
      positions.set(n.id, { x: Math.round(startX + idx * 240), y: Math.round(baseY) })
      sideOfNode.set(n.id, 'right')
    })
  }

  const laidOutNodes: MindMapFlowNode[] = nodes.map((n) => ({
    ...n,
    position: positions.get(n.id) || n.position,
  }))

  const laidOutEdges: Edge[] = edges.map((e) => {
    const srcPos = positions.get(e.source)
    const tgtPos = positions.get(e.target)
    if (!srcPos || !tgtPos) return e

    const goRight = tgtPos.x >= srcPos.x
    return {
      ...e,
      sourceHandle: goRight ? 'right' : 'left',
      targetHandle: goRight ? 'left' : 'right',
    }
  })

  return { nodes: laidOutNodes, edges: laidOutEdges }
}
