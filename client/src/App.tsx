import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useParams,
  Navigate,
} from 'react-router-dom'
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  Panel,
  ConnectionMode,
  MarkerType,
  applyNodeChanges,
  applyEdgeChanges,
  useReactFlow,
} from '@xyflow/react'
import type { NodeChange, Edge, EdgeChange, Connection } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { socket } from './socket'
import * as Y from 'yjs'
import { palette, fonts } from './theme'
import About from './pages/About'
import Register from './pages/Register'
import { AuthCard, GoogleIcon } from './components/AuthCard'
import { SiteHeader } from './components/SiteHeader'
import { SiteFooter } from './components/SiteFooter'
import { MindMapNode } from './components/MindMapNode'
import { PresenceActivity, PresenceLayer } from './components/PresenceLayer'
import { DialogsProvider } from './components/Dialogs'
import { useDialogs } from './components/useDialogs'
import { usePresence, type PresenceUser } from './hooks/usePresence'
import {
  BRANCH_COLORS,
  computeChildPlacement,
  computeMindMapLayout,
  serializeSnapshot,
  type MindMapFlowNode,
  type MindMapNodeData,
} from './utils/mindMapLayout'

interface MindMapSummary {
  id: string
  title: string
  createdAt: string
  updatedAt?: string
}

const nodeTypes = { editable: MindMapNode }

const styles = {
  fullCenter: {
    display: 'flex',
    width: '100%',
    minHeight: '100vh',
    justifyContent: 'center',
    alignItems: 'center',
    background: `radial-gradient(circle at 18% 0%, ${palette.peach} 0%, transparent 55%), radial-gradient(circle at 85% 100%, ${palette.gold}66 0%, transparent 52%), ${palette.cream}`,
    color: palette.ink,
    padding: '24px',
  },
  card: {
    background: palette.creamSoft,
    padding: '40px',
    borderRadius: '26px',
    border: `1px solid ${palette.border}`,
    textAlign: 'center' as const,
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 30px 70px -40px rgba(94, 63, 40, 0.75)',
  },
  buttonPrimary: {
    padding: '9px 18px',
    background: palette.ink,
    color: palette.creamSoft,
    border: 'none',
    borderRadius: '999px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 14px 28px -18px rgba(36, 31, 28, 0.9)',
  },
  buttonSecondary: {
    padding: '8px 14px',
    background: palette.white,
    color: palette.inkSoft,
    border: `1px solid ${palette.border}`,
    borderRadius: '999px',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  header: {
    width: '100%',
    padding: '10px 20px',
    background: 'rgba(255, 250, 243, 0.92)',
    backdropFilter: 'blur(12px)',
    color: palette.ink,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: `1px solid ${palette.border}`,
    zIndex: 20,
    gap: '12px',
  },
}

const EDGE_TYPES = [
  { value: 'default', label: 'Curva' },
  { value: 'smoothstep', label: 'Ortogonal' },
  { value: 'straight', label: 'Recta' },
] as const

function buildStyledEdge(
  id: string,
  source: string,
  target: string,
  color: string,
  sourceHandle?: string | null,
  targetHandle?: string | null
): Edge {
  return {
    id,
    source,
    target,
    sourceHandle: sourceHandle ?? undefined,
    targetHandle: targetHandle ?? undefined,
    type: 'default',
    style: { stroke: color, strokeWidth: 2.5 },
    markerEnd: { type: MarkerType.ArrowClosed, color, width: 16, height: 16 },
  }
}

function Login() {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3333'
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const response = await fetch(`${apiUrl}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        const message =
          data?.errors?.[0]?.message || data?.message || 'Correo o contraseña incorrectos.'
        setError(message)
        setLoading(false)
        return
      }

      const session = data?.data ?? data
      if (!session?.token) {
        setError('Respuesta inesperada del servidor. Intenta de nuevo.')
        setLoading(false)
        return
      }

      localStorage.setItem('token', session.token)
      localStorage.setItem(
        'userName',
        session.user?.fullName || session.user?.username || email || 'Usuario'
      )

      const redirectTo = sessionStorage.getItem('redirectAfterLogin')
      sessionStorage.removeItem('redirectAfterLogin')
      navigate(redirectTo || '/dashboard', { replace: true })
    } catch {
      setError('No se pudo conectar con el servidor. Intenta de nuevo.')
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Slide Draft"
      subtitle="Mapas mentales colaborativos en tiempo real. Da forma a tus ideas, juntos."
      nav={
        <nav className="sd-header-nav">
          <Link to="/sobre-nosotros">Sobre nosotros</Link>
          <Link to="/registro" className="sd-nav-cta">
            Registro
          </Link>
        </nav>
      }
    >
      <form className="sd-auth-form" onSubmit={handleSubmit}>
        {error && <div className="sd-auth-error">{error}</div>}

        <div className="sd-auth-field">
          <label htmlFor="login-email">Correo electrónico</label>
          <input
            id="login-email"
            className="sd-auth-input"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
          />
        </div>

        <div className="sd-auth-field">
          <label htmlFor="login-password">Contraseña</label>
          <input
            id="login-password"
            className="sd-auth-input"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tu contraseña"
          />
        </div>

        <button type="submit" className="sd-auth-submit" disabled={loading}>
          {loading ? 'Ingresando…' : 'Iniciar sesión'}
        </button>
      </form>

      <div className="sd-auth-divider">o</div>

      <a href={`${apiUrl}/api/google/redirect`} className="sd-auth-google">
        <GoogleIcon />
        Continuar con Google
      </a>

      <p className="sd-auth-alt">
        ¿No tienes cuenta? <Link to="/registro">Crear una cuenta</Link>
      </p>
    </AuthCard>
  )
}

function AuthCallback() {
  const navigate = useNavigate()
  // El fragmento se lee una sola vez al montar: en desarrollo React ejecuta los
  // efectos dos veces y la segunda ya no encontraría el token en la URL.
  const [session] = useState(() => {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    return {
      token: params.get('token'),
      name: (params.get('name') || 'Usuario').split('?')[0],
    }
  })

  useEffect(() => {
    // Quita el token de la barra de direcciones y del historial
    window.history.replaceState(null, '', window.location.pathname)

    if (session.token) {
      localStorage.setItem('token', session.token)
      localStorage.setItem('userName', session.name)
      const redirectTo = sessionStorage.getItem('redirectAfterLogin')
      sessionStorage.removeItem('redirectAfterLogin')
      navigate(redirectTo || '/dashboard', { replace: true })
    } else {
      navigate('/login', { replace: true })
    }
  }, [session, navigate])

  return (
    <div style={styles.fullCenter}>
      <div style={styles.card}>
        <h2 style={{ margin: 0 }}>Autenticando...</h2>
      </div>
    </div>
  )
}

function Dashboard() {
  const navigate = useNavigate()
  const userName = localStorage.getItem('userName')
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3333'

  const { prompt, confirm, toast } = useDialogs()
  const [maps, setMaps] = useState<MindMapSummary[]>([])
  const [loadingMaps, setLoadingMaps] = useState(true)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    const fetchMaps = async () => {
      const token = localStorage.getItem('token')
      if (!token) return navigate('/login')

      try {
        const response = await fetch(`${apiUrl}/api/maps`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (response.status === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('userName')
          navigate('/login')
          return
        }
        if (response.ok) {
          const data = await response.json()
          setMaps(data)
        } else {
          toast('No se pudieron cargar tus mapas.', 'error')
        }
      } catch (error) {
        console.error('Error cargando mapas:', error)
        toast('No se pudo conectar con el servidor.', 'error')
      } finally {
        setLoadingMaps(false)
      }
    }
    fetchMaps()
  }, [apiUrl, navigate, toast])

  const handleCreateMap = async () => {
    const title = await prompt({
      title: 'Nuevo mapa',
      message: '¿Qué nombre le pondrás a este mapa?',
      initial: 'Mi Nuevo Mapa',
      confirmLabel: 'Crear mapa',
    })
    if (title === null) return

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${apiUrl}/api/maps`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title }),
      })

      const data = await response.json()
      if (!response.ok) {
        toast('Hubo un error al crear el mapa.', 'error')
        return
      }
      navigate(`/map/${data.id}`)
    } catch (error) {
      console.error('Error al crear el mapa:', error)
      toast('No se pudo conectar con el servidor.', 'error')
    }
  }

  const handleRenameMap = async (e: React.MouseEvent, mapId: string, currentTitle: string) => {
    e.stopPropagation()

    const newTitle = (
      await prompt({
        title: 'Cambiar nombre',
        initial: currentTitle,
        confirmLabel: 'Guardar',
      })
    )?.trim()
    if (!newTitle || newTitle === currentTitle) return

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${apiUrl}/api/maps/${mapId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: newTitle }),
      })

      if (response.ok) {
        setMaps((prev) => prev.map((map) => (map.id === mapId ? { ...map, title: newTitle } : map)))
        toast('Nombre actualizado.', 'success')
      } else {
        toast('No se pudo cambiar el nombre.', 'error')
      }
    } catch (error) {
      console.error('Error al renombrar:', error)
      toast('No se pudo conectar con el servidor.', 'error')
    }
  }

  const handleDeleteMap = async (e: React.MouseEvent, mapId: string, title: string) => {
    e.stopPropagation()

    const accepted = await confirm({
      title: 'Eliminar mapa',
      message: `¿Eliminar el mapa "${title}"? Esta acción no se puede deshacer.`,
      confirmLabel: 'Eliminar',
      danger: true,
    })
    if (!accepted) return

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${apiUrl}/api/maps/${mapId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        setMaps((prev) => prev.filter((map) => map.id !== mapId))
        toast('Mapa eliminado.', 'success')
      } else {
        toast('No se pudo eliminar el mapa.', 'error')
      }
    } catch (error) {
      console.error('Error al eliminar:', error)
      toast('No se pudo conectar con el servidor.', 'error')
    }
  }

  const handleCopyLink = (e: React.MouseEvent, mapId: string) => {
    e.stopPropagation()
    const url = `${window.location.origin}/map/${mapId}`
    navigator.clipboard
      .writeText(url)
      .then(() => {
        setCopiedId(mapId)
        setTimeout(() => setCopiedId(null), 2000)
      })
      .catch(() => toast(`No se pudo copiar el enlace. Cópialo a mano: ${url}`, 'error'))
  }

  const handleLogout = async () => {
    const token = localStorage.getItem('token')
    if (token) {
      try {
        await fetch(`${apiUrl}/api/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        })
      } catch (error) {
        console.error('Error cerrando sesión en servidor:', error)
      }
    }
    localStorage.removeItem('token')
    localStorage.removeItem('userName')
    navigate('/login')
  }

  return (
    <div
      style={{
        width: '100%',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: '#fef4ea',
        color: '#241f1c',
      }}
    >
      <SiteHeader
        right={
          <>
            <span
              className="sd-greeting"
              style={{ color: '#3a332d', fontSize: '14px', fontWeight: 500 }}
            >
              Hola, <strong style={{ color: '#241f1c' }}>{userName}</strong>
            </span>
            <button onClick={handleLogout} style={styles.buttonSecondary}>
              Cerrar sesión
            </button>
          </>
        }
      />

      <main style={{ width: '100%', maxWidth: '1120px', margin: '0 auto', padding: '44px 24px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '32px',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div>
            <h3
              style={{
                margin: '0 0 4px 0',
                fontFamily: fonts.display,
                fontSize: '28px',
                fontWeight: 700,
                letterSpacing: '-0.02em',
              }}
            >
              Tus lienzos
            </h3>
            <p style={{ margin: 0, color: '#8a7b6d', fontSize: '14px' }}>
              Crea un mapa mental o comparte el enlace para colaborar en tiempo real.
            </p>
          </div>
          <button
            onClick={handleCreateMap}
            style={{ ...styles.buttonPrimary, background: '#679669', boxShadow: '0 0 18px rgba(103,150,105,0.3)', padding: '10px 20px', fontSize: '14px' }}
          >
            + Nuevo Mapa
          </button>
        </div>

        {loadingMaps ? (
          <div
            aria-busy="true"
            aria-label="Cargando tus mapas"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '20px',
            }}
          >
            {[0, 1, 2].map((i) => (
              <div key={i} className="sd-skeleton" />
            ))}
          </div>
        ) : maps.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '72px 24px',
              background: '#fffaf3',
              borderRadius: '16px',
              border: '1px dashed #dcc4b1',
              maxWidth: '640px',
              margin: '40px auto 0',
            }}
          >
            <div style={{ fontSize: '36px', marginBottom: '12px' }}>🗺️</div>
            <p style={{ color: '#4a4038', fontSize: '17px', fontWeight: 600, marginBottom: '6px' }}>
              Aún no tienes ningún mapa mental.
            </p>
            <p style={{ color: '#8a7b6d', fontSize: '14px', marginBottom: '24px' }}>
              Haz clic en &quot;Nuevo Mapa&quot; para organizar tus ideas y colaborar.
            </p>
            <button
              onClick={handleCreateMap}
              style={{ ...styles.buttonPrimary, background: '#679669', boxShadow: 'none' }}
            >
              + Crear mi primer mapa
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '20px',
            }}
          >
            {maps.map((map, index) => {
              const accent = BRANCH_COLORS[index % BRANCH_COLORS.length].value
              return (
              <div
                key={map.id}
                className="sd-map-card"
                role="link"
                tabIndex={0}
                aria-label={`Abrir mapa ${map.title}`}
                onClick={() => navigate(`/map/${map.id}`)}
                onKeyDown={(e) => {
                  if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault()
                    navigate(`/map/${map.id}`)
                  }
                }}
                style={{
                  ['--sd-i' as string]: index,
                  background: `linear-gradient(160deg, ${accent}1f 0%, ${palette.creamSoft} 72%)`,
                  border: `1px solid ${palette.border}`,
                  borderRadius: '14px',
                  padding: '22px',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s, transform 0.2s, box-shadow 0.2s',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '18px',
                  boxShadow: '0 18px 36px -30px rgba(94, 63, 40, 0.6)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = accent
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.boxShadow = '0 24px 44px -28px rgba(94, 63, 40, 0.7)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = palette.border
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = '0 18px 36px -30px rgba(94, 63, 40, 0.6)'
                }}
              >
                <div>
                  <h4
                    style={{
                      margin: '0 0 8px 0',
                      fontFamily: fonts.display,
                      fontSize: '20px',
                      color: '#241f1c',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-block',
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        background: accent,
                        marginRight: '8px',
                        verticalAlign: 'middle',
                      }}
                    />
                    {map.title}
                  </h4>
                  <p style={{ margin: 0, fontSize: '12px', color: '#8a7b6d' }}>
                    Creado el {new Date(map.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div style={{ marginTop: 'auto', display: 'flex', gap: '8px' }}>
                  <button
                    onClick={(e) => handleRenameMap(e, map.id, map.title)}
                    style={{ ...styles.buttonSecondary, flex: 1 }}
                  >
                    ✏️ Editar
                  </button>
                  <button
                    onClick={(e) => handleCopyLink(e, map.id)}
                    style={{
                      ...styles.buttonSecondary,
                      flex: 1,
                      background: copiedId === map.id ? '#679669' : '#efdccd',
                      borderColor: copiedId === map.id ? '#679669' : '#dcc4b1',
                      color: copiedId === map.id ? '#fffdf8' : '#4a4038',
                    }}
                  >
                    {copiedId === map.id ? '✓ Copiado' : '🔗 Link'}
                  </button>
                  <button
                    onClick={(e) => handleDeleteMap(e, map.id, map.title)}
                    style={{
                      ...styles.buttonSecondary,
                      borderColor: '#d59a9a',
                      color: '#b44c71',
                      padding: '8px 12px',
                    }}
                    title="Eliminar mapa"
                  >
                    🗑️
                  </button>
                </div>
              </div>
              )
            })}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}

function MapRoom() {
  const { id: mapId } = useParams()
  if (!mapId) return <Navigate to="/dashboard" replace />
  return (
    <ReactFlowProvider>
      <MapRoomCanvas key={mapId} mapId={mapId} />
    </ReactFlowProvider>
  )
}

function MapRoomCanvas({ mapId }: { mapId: string }) {
  const { toast } = useDialogs()
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3333'
  const { fitView, screenToFlowPosition } = useReactFlow()
  const navigate = useNavigate()

  const { doc, yNodes, yEdges } = useMemo(() => {
    const newDoc = new Y.Doc()
    return {
      doc: newDoc,
      yNodes: newDoc.getMap<MindMapFlowNode>('nodes'),
      yEdges: newDoc.getMap<Edge>('edges'),
    }
  }, [])

  const [isConnected, setIsConnected] = useState(socket.connected)
  const [nodes, setNodes] = useState<MindMapFlowNode[]>([])
  const [edges, setEdges] = useState<Edge[]>([])
  const [mapTitle, setMapTitle] = useState<string>('')
  const [editingTitle, setEditingTitle] = useState<string>('')
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [mapError, setMapError] = useState<string | null>(null)
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved')
  const [roomUsers, setRoomUsers] = useState<PresenceUser[]>([])
  const [copiedLink, setCopiedLink] = useState(false)
  const { peers, publish: publishPresence } = usePresence(mapId)

  const hasFittedInitialRef = useRef(false)
  const colorCursorRef = useRef(0)
  // Ramas que acabo de crear: si otra persona crea otra en el mismo hueco a la vez, se separan.
  const recentOwnNodesRef = useRef(new Map<string, number>())

  const token = localStorage.getItem('token')
  const userName = localStorage.getItem('userName')

  const persistNow = useCallback(() => {
    const fullState = Y.encodeStateAsUpdate(doc)
    const snapshot = serializeSnapshot(Array.from(yNodes.values()), Array.from(yEdges.values()))
    setSaveStatus('saving')
    socket.emit('save-state', mapId, fullState, snapshot)
  }, [doc, yNodes, yEdges, mapId])

  const handleNodePatch = useCallback(
    (
      id: string,
      patch: Partial<Omit<MindMapNodeData, 'onChange' | 'onAddChild' | 'onDelete'>>
    ) => {
      const node = yNodes.get(id)
      if (!node) return

      doc.transact(() => {
        const updatedNode: MindMapFlowNode = {
          ...node,
          data: {
            label: node.data.label,
            color: node.data.color,
            shape: node.data.shape,
            icon: node.data.icon,
            notes: node.data.notes,
            ...patch,
          },
        }
        yNodes.set(id, updatedNode)

        if (patch.color) {
          for (const edge of yEdges.values()) {
            if (edge.target === id || (node.data.shape !== 'root' && edge.source === id)) {
              yEdges.set(edge.id, {
                ...edge,
                style: { ...(edge.style || {}), stroke: patch.color, strokeWidth: 2.5 },
                markerEnd: {
                  type: MarkerType.ArrowClosed,
                  color: patch.color,
                  width: 16,
                  height: 16,
                },
              })
            }
          }
        }
      })
    },
    [doc, yNodes, yEdges]
  )

  const handleDeleteNode = useCallback(
    (id: string) => {
      doc.transact(() => {
        yNodes.delete(id)
        for (const edge of Array.from(yEdges.values())) {
          if (edge.source === id || edge.target === id) {
            yEdges.delete(edge.id)
          }
        }
      })
    },
    [doc, yNodes, yEdges]
  )

  const handleAddChildNode = useCallback(
    (parentId?: string) => {
      const allNodes = Array.from(yNodes.values())
      const allEdges = Array.from(yEdges.values())
      const parent =
        (parentId ? yNodes.get(parentId) : undefined) ||
        allNodes.find((n) => n.data.shape === 'root') ||
        allNodes[0]

      if (!parent) return

      const isFromRoot = parent.data.shape === 'root'
      const branchColor = isFromRoot
        ? BRANCH_COLORS[colorCursorRef.current++ % BRANCH_COLORS.length].value
        : parent.data.color || '#5574a1'

      const { position, sourceHandle, targetHandle } = computeChildPlacement(
        parent,
        allNodes,
        allEdges
      )

      const newId = Math.random().toString(36).substring(2, 10)
      const newNode: MindMapFlowNode = {
        id: newId,
        type: 'editable',
        position,
        data: {
          label: isFromRoot ? 'Rama principal' : 'Sub-idea',
          color: branchColor,
          shape: isFromRoot ? 'rounded' : 'pill',
        },
      }
      const newEdge = buildStyledEdge(
        `e-${parent.id}-${newId}`,
        parent.id,
        newId,
        branchColor,
        sourceHandle,
        targetHandle
      )

      recentOwnNodesRef.current.set(newId, Date.now())
      doc.transact(() => {
        yNodes.set(newId, newNode)
        yEdges.set(newEdge.id, newEdge)
      })
    },
    [doc, yNodes, yEdges]
  )

  const handleAddFreeNode = useCallback(() => {
    const id = Math.random().toString(36).substring(2, 10)
    const color = BRANCH_COLORS[colorCursorRef.current++ % BRANCH_COLORS.length].value
    const center = screenToFlowPosition({
      x: window.innerWidth / 2 + (Math.random() * 60 - 30),
      y: window.innerHeight / 2 + (Math.random() * 60 - 30),
    })

    const newNode: MindMapFlowNode = {
      id,
      type: 'editable',
      position: { x: Math.round(center.x - 90), y: Math.round(center.y - 25) },
      data: {
        label: 'Nueva idea',
        color,
        shape: 'rounded',
      },
    }
    yNodes.set(id, newNode)
  }, [screenToFlowPosition, yNodes])

  const handleAutoLayout = useCallback(() => {
    // El ancho real de cada nodo solo vive en el estado de React Flow (no en Yjs):
    // se pasa al layout para que los nodos no se superpongan.
    const measuredById = new Map(nodes.map((n) => [n.id, n.measured]))
    const currentNodes = Array.from(yNodes.values()).map((n) => ({
      ...n,
      measured: measuredById.get(n.id),
    }))
    const currentEdges = Array.from(yEdges.values())
    const { nodes: laidOutNodes, edges: laidOutEdges } = computeMindMapLayout(
      currentNodes,
      currentEdges
    )

    doc.transact(() => {
      for (const n of laidOutNodes) {
        // No se guardan las medidas en el documento compartido
        const stored = { ...n }
        delete stored.measured
        yNodes.set(n.id, stored)
      }
      for (const e of laidOutEdges) {
        yEdges.set(e.id, e)
      }
    })

    requestAnimationFrame(() => {
      fitView({ padding: 0.25, duration: 400 })
    })
  }, [doc, nodes, yNodes, yEdges, fitView])

  const handleCenterView = useCallback(() => {
    fitView({ padding: 0.25, duration: 350 })
  }, [fitView])

  const handleExportJson = useCallback(() => {
    const snapshot = serializeSnapshot(Array.from(yNodes.values()), Array.from(yEdges.values()))
    const blob = new Blob(
      [JSON.stringify({ id: mapId, title: mapTitle || 'Mapa Mental', ...snapshot }, null, 2)],
      { type: 'application/json' }
    )
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${(mapTitle || 'mapa-mental').toLowerCase().replace(/\s+/g, '-')}.json`
    link.click()
    URL.revokeObjectURL(url)
  }, [yNodes, yEdges, mapId, mapTitle])

  const handleTitleSave = async () => {
    setIsEditingTitle(false)
    const trimmed = editingTitle.trim()
    if (!trimmed || trimmed === mapTitle || !token) return

    setMapTitle(trimmed)
    try {
      await fetch(`${apiUrl}/api/maps/${mapId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: trimmed }),
      })
    } catch (error) {
      console.error('Error actualizando título:', error)
    }
  }

  const handleShareLink = () => {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => {
        setCopiedLink(true)
        setTimeout(() => setCopiedLink(false), 2000)
      })
      .catch(() => toast(`No se pudo copiar el enlace. Cópialo de la barra de direcciones.`, 'error'))
  }

  useEffect(() => {
    if (!token) {
      sessionStorage.setItem('redirectAfterLogin', `/map/${mapId}`)
      navigate('/login')
      return
    }

    let cancelled = false

    const fetchMapInfo = async () => {
      try {
        const response = await fetch(`${apiUrl}/api/maps/${mapId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (cancelled) return
        if (response.status === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('userName')
          sessionStorage.setItem('redirectAfterLogin', `/map/${mapId}`)
          navigate('/login')
          return
        }
        if (response.status === 404) {
          setMapError('Mapa no encontrado')
          return
        }
        if (response.ok) {
          const data = await response.json()
          setMapTitle(data.title || '')
          setEditingTitle(data.title || '')
        }
      } catch (error) {
        console.error('Error obteniendo datos del mapa:', error)
      }
    }
    fetchMapInfo()

    let saveTimeout: ReturnType<typeof setTimeout> | undefined

    const handleConnect = () => {
      setIsConnected(true)
      socket.emit('join-map', mapId)
    }

    const handleDisconnect = () => {
      setIsConnected(false)
    }

    const handleConnectError = (err: Error) => {
      setIsConnected(false)
      if (err.message === 'Unauthorized') {
        localStorage.removeItem('token')
        localStorage.removeItem('userName')
        sessionStorage.setItem('redirectAfterLogin', `/map/${mapId}`)
        navigate('/login')
      }
    }

    const handleMapError = (payload: { message?: string }) => {
      setMapError(payload?.message || 'No se pudo cargar el mapa')
    }

    const handleRoomUsers = (users: PresenceUser[]) => {
      if (Array.isArray(users)) setRoomUsers(users)
    }

    const handleTitleUpdated = (payload: { title?: string }) => {
      if (payload?.title) {
        setMapTitle(payload.title)
        setEditingTitle(payload.title)
      }
    }

    const handleStateSaved = () => {
      setSaveStatus('saved')
    }

    const handleDocUpdate = (update: Uint8Array, origin: unknown) => {
      if (origin === 'remote') return

      setSaveStatus('saving')
      socket.emit('sync-update', mapId, update)

      if (saveTimeout) clearTimeout(saveTimeout)
      saveTimeout = setTimeout(() => {
        const fullState = Y.encodeStateAsUpdate(doc)
        const snapshot = serializeSnapshot(
          Array.from(yNodes.values()),
          Array.from(yEdges.values())
        )
        socket.emit('save-state', mapId, fullState, snapshot)
      }, 800)
    }

    const handleSyncUpdate = (update: ArrayBuffer | Uint8Array) => {
      Y.applyUpdate(doc, new Uint8Array(update), 'remote')
    }

    const handleLoadState = (state: ArrayBuffer | Uint8Array) => {
      Y.applyUpdate(doc, new Uint8Array(state), 'remote')
      if (!hasFittedInitialRef.current) {
        hasFittedInitialRef.current = true
        requestAnimationFrame(() => fitView({ padding: 0.28, duration: 300 }))
      }
    }

    const handleRequestState = () => {
      if (yNodes.size > 0 || yEdges.size > 0) {
        socket.emit('sync-update', mapId, Y.encodeStateAsUpdate(doc))
      }
    }

    const syncNodesToState = () => {
      setNodes((currentNodes) => {
        const yjsNodes = Array.from(yNodes.values())
        return yjsNodes.map((yNode) => {
          const localNode = currentNodes.find((n) => n.id === yNode.id)
          const dataWithCallbacks: MindMapNodeData = {
            ...yNode.data,
            onChange: handleNodePatch,
            onAddChild: handleAddChildNode,
            onDelete: handleDeleteNode,
          }

          if (localNode) {
            return {
              ...localNode,
              position: yNode.position,
              data: dataWithCallbacks,
              type: 'editable',
            }
          }
          return { ...yNode, data: dataWithCallbacks, type: 'editable' }
        })
      })
    }

    const syncEdgesToState = () => {
      setEdges((currentEdges) => {
        const yjsEdges = Array.from(yEdges.values())
        return yjsEdges.map((yEdge) => {
          const localEdge = currentEdges.find((e) => e.id === yEdge.id)
          return localEdge ? { ...yEdge, selected: localEdge.selected } : yEdge
        })
      })
    }

    // Dos personas pueden pulsar «+ Rama» a la vez sobre el mismo nodo y calcular el mismo
    // hueco. Al llegar la rama remota, solo la de id mayor se desplaza (desempate determinista).
    const separateCollidingBranches = (event: Y.YMapEvent<MindMapFlowNode>) => {
      if (event.transaction.origin !== 'remote') return
      const now = Date.now()
      event.changes.keys.forEach((change, remoteId) => {
        if (change.action !== 'add') return
        const remote = yNodes.get(remoteId)
        if (!remote) return
        recentOwnNodesRef.current.forEach((createdAt, ownId) => {
          if (now - createdAt > 5000) {
            recentOwnNodesRef.current.delete(ownId)
            return
          }
          const own = yNodes.get(ownId)
          if (!own || ownId < remoteId) return
          const dx = Math.abs(own.position.x - remote.position.x)
          const dy = Math.abs(own.position.y - remote.position.y)
          if (dx < 40 && dy < 40) {
            yNodes.set(ownId, { ...own, position: { x: own.position.x, y: own.position.y + 90 } })
          }
        })
      })
    }

    doc.on('update', handleDocUpdate)
    yNodes.observe(syncNodesToState)
    yNodes.observe(separateCollidingBranches)
    yEdges.observe(syncEdgesToState)

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('connect_error', handleConnectError)
    socket.on('map-error', handleMapError)
    socket.on('room-users', handleRoomUsers)
    socket.on('map-title-updated', handleTitleUpdated)
    socket.on('state-saved', handleStateSaved)
    socket.on('sync-update', handleSyncUpdate)
    socket.on('load-state', handleLoadState)
    socket.on('request-state', handleRequestState)

    if (socket.connected) {
      handleConnect()
    } else {
      socket.connect()
    }

    let seedTimer: ReturnType<typeof setTimeout> | undefined
    const handleMapReady = () => {
      // El servidor ya envió el estado guardado. Se espera un instante a que los demás
      // colaboradores respondan y solo entonces, si sigue vacío, se crea la idea central.
      clearTimeout(seedTimer)
      seedTimer = setTimeout(() => {
        if (yNodes.size === 0) {
          yNodes.set('root-1', {
            id: 'root-1',
            type: 'editable',
            position: { x: 0, y: 0 },
            data: {
              label: 'Idea Central',
              color: '#5574a1',
              shape: 'root',
              icon: '💡',
            },
          })
          if (!hasFittedInitialRef.current) {
            hasFittedInitialRef.current = true
            requestAnimationFrame(() => fitView({ padding: 0.35, duration: 300 }))
          }
        }
      }, 600)
    }
    socket.on('map-ready', handleMapReady)

    return () => {
      cancelled = true
      clearTimeout(seedTimer)
      socket.off('map-ready', handleMapReady)
      if (saveTimeout) clearTimeout(saveTimeout)
      doc.off('update', handleDocUpdate)
      yNodes.unobserve(syncNodesToState)
      yNodes.unobserve(separateCollidingBranches)
      yEdges.unobserve(syncEdgesToState)
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('connect_error', handleConnectError)
      socket.off('map-error', handleMapError)
      socket.off('room-users', handleRoomUsers)
      socket.off('map-title-updated', handleTitleUpdated)
      socket.off('state-saved', handleStateSaved)
      socket.off('sync-update', handleSyncUpdate)
      socket.off('load-state', handleLoadState)
      socket.off('request-state', handleRequestState)
      socket.disconnect()
    }
  }, [
    apiUrl,
    token,
    navigate,
    mapId,
    doc,
    yNodes,
    yEdges,
    fitView,
    handleNodePatch,
    handleAddChildNode,
    handleDeleteNode,
  ])

  const selectedNode = useMemo(() => nodes.find((n) => n.selected), [nodes])
  const selectedEdge = useMemo(() => edges.find((e) => e.selected), [edges])
  const selectedNodeId = selectedNode?.id ?? null

  useEffect(() => {
    publishPresence({ selectedNodeId })
  }, [selectedNodeId, publishPresence])

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      publishPresence({ cursor: screenToFlowPosition({ x: e.clientX, y: e.clientY }) })
    },
    [publishPresence, screenToFlowPosition]
  )

  // Una persona "edita" un nodo mientras tiene el cursor de escritura dentro de su texto o notas
  const handleEditingFocus = useCallback(
    (e: React.FocusEvent<HTMLDivElement>, focused: boolean) => {
      const target = e.target as HTMLElement
      if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') return
      const nodeId = target.closest('.react-flow__node')?.getAttribute('data-id') ?? null
      publishPresence({ editingNodeId: focused ? nodeId : null })
    },
    [publishPresence]
  )

  const onNodesChange = useCallback(
    (changes: NodeChange<MindMapFlowNode>[]) => {
      setNodes((nds) => applyNodeChanges(changes, nds))
      changes.forEach((change) => {
        if (change.type === 'position' && change.position) {
          const node = yNodes.get(change.id)
          if (node) yNodes.set(change.id, { ...node, position: change.position })
        } else if (change.type === 'remove') {
          handleDeleteNode(change.id)
        }
      })
    },
    [yNodes, handleDeleteNode]
  )

  const onEdgesChange = useCallback(
    (changes: EdgeChange<Edge>[]) => {
      setEdges((eds) => applyEdgeChanges(changes, eds))
      changes.forEach((change) => {
        if (change.type === 'remove') yEdges.delete(change.id)
      })
    },
    [yEdges]
  )

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return
      const sourceNode = yNodes.get(connection.source)
      const targetNode = yNodes.get(connection.target)
      const color = targetNode?.data.color || sourceNode?.data.color || '#5574a1'
      const edgeId = `e-${connection.source}-${connection.target}-${Date.now().toString(36)}`
      const newEdge = buildStyledEdge(
        edgeId,
        connection.source,
        connection.target,
        color,
        connection.sourceHandle,
        connection.targetHandle
      )
      yEdges.set(newEdge.id, newEdge)
    },
    [yNodes, yEdges]
  )

  const updateSelectedEdge = useCallback(
    (patch: Partial<Edge> & { strokeColor?: string }) => {
      if (!selectedEdge) return
      const existing = yEdges.get(selectedEdge.id)
      if (!existing) return

      const { strokeColor, ...rest } = patch
      const nextColor = strokeColor || (existing.style?.stroke as string) || '#5574a1'
      yEdges.set(existing.id, {
        ...existing,
        ...rest,
        style: { ...(existing.style || {}), stroke: nextColor, strokeWidth: 2.5 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: nextColor,
          width: 16,
          height: 16,
        },
      })
    },
    [selectedEdge, yEdges]
  )

  if (!token) return null

  if (mapError) {
    return (
      <div style={styles.fullCenter}>
        <div style={styles.card}>
          <div style={{ fontSize: '36px', marginBottom: '12px' }}>🔍</div>
          <h2 style={{ margin: '0 0 10px 0' }}>{mapError}</h2>
          <p style={{ color: '#6f6157', margin: '0 0 24px 0', fontSize: '14px' }}>
            Verifica el enlace o vuelve a tu panel de mapas.
          </p>
          <button onClick={() => navigate('/dashboard')} style={styles.buttonPrimary}>
            Volver al Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        background: '#fef4ea',
        overflow: 'hidden',
      }}
    >
      <header className="sd-editor-header" style={styles.header}>
        <div
          className="sd-editor-left"
          style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}
        >
          <img
            className="sd-editor-logo"
            src="/brand/logo.png"
            alt="Slide Draft"
            onClick={() => navigate('/dashboard')}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              cursor: 'pointer',
              flexShrink: 0,
              background: '#fffaf3',
            }}
          />
          <button
            onClick={() => navigate('/dashboard')}
            style={styles.buttonSecondary}
            aria-label="Volver al panel"
          >
            ←<span className="sd-label-long"> Volver</span>
          </button>

          {isEditingTitle ? (
            <input
              autoFocus
              value={editingTitle}
              onChange={(e) => setEditingTitle(e.target.value)}
              onBlur={handleTitleSave}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleTitleSave()
                if (e.key === 'Escape') {
                  setEditingTitle(mapTitle)
                  setIsEditingTitle(false)
                }
              }}
              style={{
                background: '#efdccd',
                color: '#241f1c',
                border: '1px solid #5574a1',
                borderRadius: '6px',
                padding: '4px 10px',
                fontSize: '14px',
                fontWeight: 600,
                outline: 'none',
                minWidth: '180px',
              }}
            />
          ) : (
            <button
              type="button"
              className="sd-editor-title"
              onClick={() => {
                setEditingTitle(mapTitle)
                setIsEditingTitle(true)
              }}
              title="Haz clic para renombrar el mapa"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#241f1c',
                fontSize: '15px',
                fontWeight: 700,
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: '6px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '260px',
              }}
            >
              {mapTitle || `Mapa ${mapId.split('-')[0]}`}
            </button>
          )}

          <div
            className="sd-editor-status"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '12px',
              color: '#6f6157',
              borderLeft: '1px solid #dcc4b1',
              paddingLeft: '12px',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: isConnected ? '#679669' : '#c86869',
                  boxShadow: isConnected ? '0 0 8px #679669' : 'none',
                }}
              />
              <span className="sd-editor-status-text">{isConnected ? 'En línea' : 'Desconectado'}</span>
            </span>
            <span
              className="sd-editor-save"
              style={{ color: saveStatus === 'saving' ? '#b07a2a' : '#8a7b6d' }}
            >
              {saveStatus === 'saving' ? '• Guardando...' : '• Guardado'}
            </span>
          </div>
        </div>

        <div
          className="sd-editor-right"
          style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
        >
          {roomUsers.length > 0 && (
            <div
              style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
              title={roomUsers.map((u) => u.name).join(', ')}
            >
              {roomUsers.slice(0, 5).map((u) => (
                <div
                  key={u.id}
                  title={u.name}
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: u.color,
                    color: '#fff',
                    fontSize: '11px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid #fffaf3',
                    marginLeft: '-4px',
                  }}
                >
                  {u.initials}
                </div>
              ))}
              {roomUsers.length > 5 && (
                <span style={{ fontSize: '12px', color: '#6f6157', marginLeft: '4px' }}>
                  +{roomUsers.length - 5}
                </span>
              )}
            </div>
          )}

          <button
            onClick={handleShareLink}
            style={{
              ...styles.buttonSecondary,
              background: copiedLink ? '#679669' : '#efdccd',
              borderColor: copiedLink ? '#679669' : '#dcc4b1',
              color: copiedLink ? '#fffdf8' : '#4a4038',
            }}
          >
            {copiedLink ? '✓' : '🔗'}
            <span className="sd-label-long">{copiedLink ? ' Enlace copiado' : ' Compartir'}</span>
          </button>

          <span
            className="sd-editor-user"
            style={{
              color: '#6f6157',
              fontSize: '13px',
              borderLeft: '1px solid #dcc4b1',
              paddingLeft: '12px',
            }}
          >
            {userName}
          </span>
        </div>
      </header>

      <div
        style={{ flex: 1, width: '100%', position: 'relative' }}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => publishPresence({ cursor: null })}
        onFocus={(e) => handleEditingFocus(e, true)}
        onBlur={(e) => handleEditingFocus(e, false)}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          connectionMode={ConnectionMode.Loose}
          fitView
          fitViewOptions={{ padding: 0.28 }}
          minZoom={0.2}
          maxZoom={2}
          colorMode="light"
          deleteKeyCode={['Delete', 'Backspace']}
        >
          <Background color="#efdccd" gap={22} size={1.4} />
          <Controls position="bottom-left" />
          <MiniMap
            position="bottom-right"
            pannable
            zoomable
            nodeColor={(n) => (n.data as MindMapNodeData)?.color || '#5574a1'}
            maskColor="rgba(254, 244, 234, 0.72)"
          />

          <PresenceLayer peers={peers} nodes={nodes} />
          <Panel position="top-left">
            <PresenceActivity peers={peers} nodes={nodes} />
          </Panel>

          {selectedEdge && (
            <Panel position="top-center">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'rgba(255, 250, 243, 0.96)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid #dcc4b1',
                  borderRadius: '12px',
                  padding: '8px 12px',
                  boxShadow: '0 12px 28px rgba(0,0,0,0.55)',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                }}
              >
                <input
                  value={typeof selectedEdge.label === 'string' ? selectedEdge.label : ''}
                  onChange={(e) => updateSelectedEdge({ label: e.target.value })}
                  placeholder="Etiqueta de conexión..."
                  style={{
                    background: '#efdccd',
                    border: '1px solid #dcc4b1',
                    borderRadius: '6px',
                    color: '#241f1c',
                    padding: '5px 8px',
                    fontSize: '12px',
                    outline: 'none',
                    width: '150px',
                  }}
                />

                {EDGE_TYPES.map((et) => (
                  <button
                    key={et.value}
                    type="button"
                    onClick={() => updateSelectedEdge({ type: et.value })}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '6px',
                      border: '1px solid',
                      borderColor:
                        (selectedEdge.type || 'default') === et.value ? '#5574a1' : '#dcc4b1',
                      background:
                        (selectedEdge.type || 'default') === et.value ? '#5574a133' : '#efdccd',
                      color: '#241f1c',
                      fontSize: '11px',
                      cursor: 'pointer',
                    }}
                  >
                    {et.label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => updateSelectedEdge({ animated: !selectedEdge.animated })}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '6px',
                    border: '1px solid',
                    borderColor: selectedEdge.animated ? '#679669' : '#dcc4b1',
                    background: selectedEdge.animated ? '#67966933' : '#efdccd',
                    color: '#241f1c',
                    fontSize: '11px',
                    cursor: 'pointer',
                  }}
                >
                  ⚡ Animada
                </button>

                <div style={{ display: 'flex', gap: '4px' }}>
                  {BRANCH_COLORS.slice(0, 6).map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      title={c.name}
                      onClick={() => updateSelectedEdge({ strokeColor: c.value })}
                      style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        border: '1px solid rgba(255,255,255,0.25)',
                        background: c.value,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => yEdges.delete(selectedEdge.id)}
                  title="Eliminar conexión"
                  style={{
                    padding: '4px 8px',
                    borderRadius: '6px',
                    border: '1px solid #d59a9a',
                    background: '#efdccd',
                    color: '#b44c71',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  🗑️
                </button>
              </div>
            </Panel>
          )}

          <Panel position="bottom-center">
            <div
              className="sd-toolbar"
              role="toolbar"
              aria-label="Herramientas del mapa"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(255, 250, 243, 0.94)',
                backdropFilter: 'blur(12px)',
                border: '1px solid #dcc4b1',
                borderRadius: '14px',
                padding: '8px 12px',
                boxShadow: '0 16px 36px rgba(0, 0, 0, 0.6)',
                marginBottom: '8px',
              }}
            >
              <button
                type="button"
                onClick={() => handleAddChildNode(selectedNode?.id)}
                style={styles.buttonPrimary}
                title="Añadir rama conectada al nodo seleccionado (o a la idea central)"
              >
                + Rama
              </button>
              <button
                type="button"
                onClick={handleAddFreeNode}
                style={styles.buttonSecondary}
                title="Añadir un nodo independiente en el centro de la vista"
              >
                + Idea libre
              </button>
              <div style={{ width: '1px', height: '22px', background: '#dcc4b1' }} />
              <button
                type="button"
                onClick={handleAutoLayout}
                style={styles.buttonSecondary}
                title="Organizar automáticamente como mapa mental balanceado"
              >
                ✦ Auto-organizar
              </button>
              <button
                type="button"
                onClick={handleCenterView}
                style={styles.buttonSecondary}
                title="Centrar mapa en pantalla"
              >
                ◎ Centrar
              </button>
              <div style={{ width: '1px', height: '22px', background: '#dcc4b1' }} />
              <button
                type="button"
                onClick={persistNow}
                style={styles.buttonSecondary}
                title="Guardar estado actual en PostgreSQL y caché Redis"
              >
                💾 Guardar
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                style={styles.buttonSecondary}
                title="Descargar mapa en JSON"
              >
                ↓ JSON
              </button>
            </div>
          </Panel>
        </ReactFlow>
      </div>
    </div>
  )
}

function RootRedirect() {
  const token = localStorage.getItem('token')
  return token ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <DialogsProvider>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Register />} />
        <Route path="/register" element={<Register />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/sobre-nosotros" element={<About />} />
        <Route path="/about" element={<About />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/map/:id" element={<MapRoom />} />
      </Routes>
      </DialogsProvider>
    </BrowserRouter>
  )
}
