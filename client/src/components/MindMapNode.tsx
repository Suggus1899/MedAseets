import { useState } from 'react'
import { Handle, Position, NodeToolbar } from '@xyflow/react'
import type { NodeProps } from '@xyflow/react'
import {
  BRANCH_COLORS,
  NODE_ICONS,
  type MindMapFlowNode,
  type MindMapNodeShape,
} from '../utils/mindMapLayout'

const SHAPE_OPTIONS: { value: MindMapNodeShape; label: string }[] = [
  { value: 'root', label: 'Raíz' },
  { value: 'rounded', label: 'Tarjeta' },
  { value: 'pill', label: 'Cápsula' },
  { value: 'note', label: 'Nota' },
]

export function MindMapNode({ id, data, selected }: NodeProps<MindMapFlowNode>) {
  const [showIcons, setShowIcons] = useState(false)
  const [showNotesInput, setShowNotesInput] = useState(false)

  const color = data.color || '#5574a1'
  const shape: MindMapNodeShape = data.shape || 'rounded'
  const notesVisible = showNotesInput || shape === 'note' || Boolean(data.notes)

  const getContainerStyle = (): React.CSSProperties => {
    const base: React.CSSProperties = {
      position: 'relative',
      transition: 'box-shadow 0.15s ease, border-color 0.15s ease, transform 0.15s ease',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      boxShadow: selected
        ? `0 0 0 2px ${color}, 0 12px 28px -4px rgba(0, 0, 0, 0.65)`
        : '0 8px 20px -4px rgba(0, 0, 0, 0.5)',
    }

    if (shape === 'root') {
      return {
        ...base,
        background: `linear-gradient(135deg, ${color}33 0%, rgba(255, 250, 243, 0.97) 100%)`,
        border: `2px solid ${color}`,
        borderRadius: '18px',
        padding: '18px 26px',
        minWidth: '220px',
        maxWidth: '320px',
      }
    }

    if (shape === 'pill') {
      return {
        ...base,
        background: 'rgba(255, 250, 243, 0.97)',
        border: `1.5px solid ${color}`,
        borderRadius: '999px',
        padding: '10px 22px',
        minWidth: '150px',
        maxWidth: '260px',
      }
    }

    if (shape === 'note') {
      return {
        ...base,
        background: `linear-gradient(180deg, ${color}24 0%, rgba(255, 250, 243, 0.97) 36%)`,
        border: `1.5px solid ${color}aa`,
        borderRadius: '12px',
        padding: '14px 16px',
        minWidth: '210px',
        maxWidth: '290px',
      }
    }

    return {
      ...base,
      background: 'rgba(255, 250, 243, 0.97)',
      border: `1px solid ${color}88`,
      borderLeft: `4px solid ${color}`,
      borderRadius: '12px',
      padding: '12px 16px',
      minWidth: '180px',
      maxWidth: '280px',
    }
  }

  return (
    <>
      <NodeToolbar isVisible={selected} position={Position.Top} offset={12}>
        <div
          className="nodrag"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            background: 'rgba(255, 250, 243, 0.97)',
            backdropFilter: 'blur(12px)',
            border: '1px solid #dcc4b1',
            borderRadius: '12px',
            padding: '8px 10px',
            boxShadow: '0 12px 30px rgba(0,0,0,0.6)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => data.onAddChild?.(id)}
              title="Añadir rama hija (Tab)"
              style={{
                padding: '5px 10px',
                borderRadius: '7px',
                border: 'none',
                background: color,
                color: '#241f1c',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              + Rama
            </button>

            <div style={{ width: '1px', height: '18px', background: '#dcc4b1' }} />

            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {BRANCH_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  title={c.name}
                  onClick={() => data.onChange?.(id, { color: c.value })}
                  style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    border: color === c.value ? '2px solid #241f1c' : '1px solid rgba(36,31,28,0.18)',
                    background: c.value,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                />
              ))}
            </div>

            <div style={{ width: '1px', height: '18px', background: '#dcc4b1' }} />

            <button
              type="button"
              title="Ícono"
              onClick={() => setShowIcons((prev) => !prev)}
              style={{
                padding: '4px 7px',
                borderRadius: '6px',
                border: '1px solid #dcc4b1',
                background: showIcons ? '#dcc4b1' : '#efdccd',
                color: '#241f1c',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              {data.icon || '😀'}
            </button>

            <button
              type="button"
              title="Añadir o mostrar nota"
              onClick={() => setShowNotesInput((prev) => !prev)}
              style={{
                padding: '4px 7px',
                borderRadius: '6px',
                border: '1px solid #dcc4b1',
                background: notesVisible ? '#dcc4b1' : '#efdccd',
                color: '#241f1c',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              📝
            </button>

            <button
              type="button"
              title="Eliminar nodo"
              onClick={() => data.onDelete?.(id)}
              style={{
                padding: '4px 7px',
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

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>
            {SHAPE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => data.onChange?.(id, { shape: opt.value })}
                style={{
                  padding: '3px 8px',
                  borderRadius: '6px',
                  border: '1px solid',
                  borderColor: shape === opt.value ? color : '#dcc4b1',
                  background: shape === opt.value ? `${color}33` : '#efdccd',
                  color: shape === opt.value ? '#fff' : '#6f6157',
                  fontSize: '11px',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {showIcons && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center', flexWrap: 'wrap' }}>
              {NODE_ICONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    data.onChange?.(id, { icon: emoji })
                    setShowIcons(false)
                  }}
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '6px',
                    border: '1px solid #dcc4b1',
                    background: data.icon === emoji ? '#dcc4b1' : '#efdccd',
                    cursor: 'pointer',
                    fontSize: '14px',
                    padding: 0,
                  }}
                >
                  {emoji}
                </button>
              ))}
              {data.icon && (
                <button
                  type="button"
                  onClick={() => {
                    data.onChange?.(id, { icon: '' })
                    setShowIcons(false)
                  }}
                  style={{
                    padding: '3px 7px',
                    borderRadius: '6px',
                    border: '1px solid #dcc4b1',
                    background: '#efdccd',
                    color: '#6f6157',
                    fontSize: '11px',
                    cursor: 'pointer',
                  }}
                >
                  Quitar
                </button>
              )}
            </div>
          )}
        </div>
      </NodeToolbar>

      <div style={getContainerStyle()}>
        <Handle
          id="top"
          type="source"
          position={Position.Top}
          className="mm-node-handle"
          style={{ background: color }}
        />
        <Handle
          id="right"
          type="source"
          position={Position.Right}
          className="mm-node-handle"
          style={{ background: color }}
        />
        <Handle
          id="bottom"
          type="source"
          position={Position.Bottom}
          className="mm-node-handle"
          style={{ background: color }}
        />
        <Handle
          id="left"
          type="source"
          position={Position.Left}
          className="mm-node-handle"
          style={{ background: color }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {data.icon && <span style={{ fontSize: shape === 'root' ? '20px' : '16px', flexShrink: 0 }}>{data.icon}</span>}
          <input
            value={data.label}
            onChange={(e) => data.onChange?.(id, { label: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Tab') {
                e.preventDefault()
                data.onAddChild?.(id)
              }
            }}
            className="nodrag"
            style={{
              width: '100%',
              background: 'transparent',
              color: '#241f1c',
              border: 'none',
              outline: 'none',
              textAlign: data.icon ? 'left' : 'center',
              fontSize: shape === 'root' ? '18px' : '14px',
              fontWeight: shape === 'root' ? 700 : 500,
              letterSpacing: shape === 'root' ? '-0.01em' : 'normal',
            }}
            placeholder="Escribe una idea..."
          />
        </div>

        {notesVisible && shape !== 'pill' && (
          <textarea
            value={data.notes || ''}
            onChange={(e) => data.onChange?.(id, { notes: e.target.value })}
            className="nodrag nowheel"
            rows={2}
            placeholder="Detalles o notas..."
            style={{
              width: '100%',
              marginTop: '8px',
              paddingTop: '6px',
              borderTop: '1px solid rgba(36,31,28,0.1)',
              borderRight: 'none',
              borderBottom: 'none',
              borderLeft: 'none',
              background: 'transparent',
              color: '#6f6157',
              fontSize: '12px',
              lineHeight: 1.4,
              resize: 'vertical',
              outline: 'none',
            }}
          />
        )}
      </div>
    </>
  )
}
