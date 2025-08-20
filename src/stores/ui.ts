import { create } from 'zustand'

export type ToastType = 'success' | 'error' | 'info'

export interface Toast {
  id: string
  type: ToastType
  message: string
}

interface UIState {
  toasts: Toast[]
  pushToast: (message: string, type?: ToastType) => string
  removeToast: (id: string) => void
}

function genId() {
  return `toast_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
}

export const useUIStore = create<UIState>((set, get) => ({
  toasts: [],
  pushToast: (message, type = 'success') => {
    const id = genId()
    const toast: Toast = { id, type, message }
    set((state) => ({ toasts: [...state.toasts, toast] }))
    // auto dismiss after 3s
    setTimeout(() => {
      const exists = get().toasts.find(t => t.id === id)
      if (exists) get().removeToast(id)
    }, 3000)
    return id
  },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter(t => t.id !== id) }))
}))


