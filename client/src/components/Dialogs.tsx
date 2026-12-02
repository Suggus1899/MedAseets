import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { DialogsContext } from './useDialogs'
import type { DialogRequest, DialogsApi, Toast, ToastKind } from './useDialogs'

/**
 * Sustituye window.prompt / confirm / alert por diálogos propios.
 * Usa el elemento <dialog> nativo (showModal): foco atrapado, Escape para cancelar
 * y aria-modal sin dependencias nuevas.
 */


export function DialogsProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<DialogRequest | null>(null)
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextToastId = useRef(1)

  const toast = useCallback((text: string, kind: ToastKind = 'info') => {
    const id = nextToastId.current++
    setToasts((prev) => [...prev.slice(-3), { id, kind, text }])
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3600)
  }, [])

  const api = useMemo<DialogsApi>(
    () => ({
      toast,
      prompt: ({ title, message, initial = '', confirmLabel = 'Aceptar' }) =>
        new Promise((resolve) =>
          setRequest({ type: 'prompt', title, message, initial, confirmLabel, resolve }),
        ),
      confirm: ({ title, message, confirmLabel = 'Aceptar', danger = false }) =>
        new Promise((resolve) =>
          setRequest({ type: 'confirm', title, message, confirmLabel, danger, resolve }),
        ),
    }),
    [toast],
  )

  return (
    <DialogsContext.Provider value={api}>
      {children}
      {request && <ModalDialog request={request} onClose={() => setRequest(null)} />}
      <div className="sd-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`sd-toast sd-toast-${t.kind}`}>
            <span className="sd-toast-icon" aria-hidden="true">
              {t.kind === 'success' ? '✓' : t.kind === 'error' ? '!' : 'i'}
            </span>
            {t.text}
          </div>
        ))}
      </div>
    </DialogsContext.Provider>
  )
}

function ModalDialog({ request, onClose }: { request: DialogRequest; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [value, setValue] = useState(request.type === 'prompt' ? request.initial : '')
  const settled = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const finish = (accepted: boolean) => {
    if (settled.current) return
    settled.current = true
    if (request.type === 'prompt') request.resolve(accepted ? value : null)
    else request.resolve(accepted)
    onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className="sd-dialog"
      aria-labelledby="sd-dialog-title"
      onCancel={(e) => {
        e.preventDefault()
        finish(false)
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) finish(false)
      }}
    >
      <form
        method="dialog"
        onSubmit={(e) => {
          e.preventDefault()
          if (request.type === 'prompt' && !value.trim()) return
          finish(true)
        }}
      >
        <h2 id="sd-dialog-title" className="sd-dialog-title">
          {request.title}
        </h2>
        {request.message && <p className="sd-dialog-message">{request.message}</p>}
        {request.type === 'prompt' && (
          <input
            className="sd-dialog-input"
            autoFocus
            value={value}
            maxLength={120}
            onChange={(e) => setValue(e.target.value)}
            onFocus={(e) => e.currentTarget.select()}
            aria-label={request.title}
          />
        )}
        <div className="sd-dialog-actions">
          <button type="button" className="sd-btn-ghost" onClick={() => finish(false)}>
            Cancelar
          </button>
          <button
            type="submit"
            className={request.type === 'confirm' && request.danger ? 'sd-btn-danger' : 'sd-btn-solid'}
            autoFocus={request.type === 'confirm'}
          >
            {request.confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  )
}
