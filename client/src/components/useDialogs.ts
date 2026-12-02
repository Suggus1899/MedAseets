import { createContext, useContext } from 'react'

export type ToastKind = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  kind: ToastKind
  text: string
}

export type DialogRequest =
  | {
      type: 'prompt'
      title: string
      message?: string
      initial: string
      confirmLabel: string
      resolve: (value: string | null) => void
    }
  | {
      type: 'confirm'
      title: string
      message?: string
      confirmLabel: string
      danger: boolean
      resolve: (value: boolean) => void
    }

export interface DialogsApi {
  prompt: (options: {
    title: string
    message?: string
    initial?: string
    confirmLabel?: string
  }) => Promise<string | null>
  confirm: (options: {
    title: string
    message?: string
    confirmLabel?: string
    danger?: boolean
  }) => Promise<boolean>
  toast: (text: string, kind?: ToastKind) => void
}

export const DialogsContext = createContext<DialogsApi | null>(null)

export function useDialogs(): DialogsApi {
  const api = useContext(DialogsContext)
  if (!api) throw new Error('useDialogs debe usarse dentro de <DialogsProvider>')
  return api
}
