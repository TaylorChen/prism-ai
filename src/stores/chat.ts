import { create } from 'zustand'
import type { ChatMessage, ChatSession } from '../types'
import { insertMessage, selectMessages, deleteMessages } from '../services/db'

interface ChatState {
  currentSessionId: string | null;
  messages: Record<string, ChatMessage[]>;
  sessions: ChatSession[];
  createSession: () => string;
  renameSession: (sessionId: string, title: string) => void;
  setCurrentSession: (sessionId: string) => void;
  deleteSession: (sessionId: string) => Promise<void>;
  addMessage: (sessionId: string, message: Omit<ChatMessage, 'id' | 'createdAt'>) => ChatMessage;
  getMessages: (sessionId: string) => ChatMessage[];
  loadMessages: (sessionId: string) => Promise<void>;
}

function generateId(prefix: string = 'msg'): string {
  return `${prefix}_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
}

export const useChatStore = create<ChatState>((set, get) => ({
  currentSessionId: (typeof window !== 'undefined' ? localStorage.getItem('prism-ai:lastSession') : null) || null,
  messages: {},
  sessions: ((): ChatSession[] => {
    if (typeof window === 'undefined') return []
    try { return JSON.parse(localStorage.getItem('prism-ai:sessions') || '[]') } catch { return [] }
  })(),
  createSession: () => {
    const sessionId = generateId('session')
    const newSession: ChatSession = { id: sessionId, title: '新会话', createdAt: Date.now() }
    set((state) => ({
      currentSessionId: sessionId,
      messages: {
        ...state.messages,
        [sessionId]: []
      },
      sessions: [newSession, ...state.sessions]
    }))
    try { localStorage.setItem('prism-ai:lastSession', sessionId) } catch {}
    try { localStorage.setItem('prism-ai:sessions', JSON.stringify(get().sessions)) } catch {}
    return sessionId
  },
  renameSession: (sessionId, title) => {
    set((state) => {
      const sessions = state.sessions.map(s => s.id === sessionId ? { ...s, title } : s)
      try { localStorage.setItem('prism-ai:sessions', JSON.stringify(sessions)) } catch {}
      return { sessions }
    })
  },
  setCurrentSession: (sessionId) => {
    set({ currentSessionId: sessionId })
    try { localStorage.setItem('prism-ai:lastSession', sessionId) } catch {}
  },
  deleteSession: async (sessionId) => {
    await deleteMessages(sessionId)
    set((state) => {
      const sessions = state.sessions.filter(s => s.id !== sessionId)
      const { [sessionId]: _, ...restMessages } = state.messages
      const nextCurrent = state.currentSessionId === sessionId ? (sessions[0]?.id ?? null) : state.currentSessionId
      try { localStorage.setItem('prism-ai:sessions', JSON.stringify(sessions)) } catch {}
      try {
        if (nextCurrent) localStorage.setItem('prism-ai:lastSession', nextCurrent)
        else localStorage.removeItem('prism-ai:lastSession')
      } catch {}
      return { sessions, messages: restMessages, currentSessionId: nextCurrent }
    })
  },
  addMessage: (sessionId, message) => {
    const newMessage: ChatMessage = {
      id: generateId(),
      sessionId,
      role: message.role,
      content: message.content,
      createdAt: Date.now()
    }
    set((state) => ({
      messages: {
        ...state.messages,
        [sessionId]: [...(state.messages[sessionId] ?? []), newMessage]
      }
    }))
    insertMessage(sessionId, message.role, message.content).catch(() => {})
    return newMessage
  },
  getMessages: (sessionId) => get().messages[sessionId] ?? [],
  loadMessages: async (sessionId) => {
    const rows = await selectMessages(sessionId)
    const restored: ChatMessage[] = rows.map((r) => ({
      id: `row_${r.id}`,
      sessionId: r.session_id,
      role: r.role as ChatMessage['role'],
      content: r.content,
      createdAt: r.created_at,
    }))
    set((state) => ({
      messages: { ...state.messages, [sessionId]: restored },
      currentSessionId: state.currentSessionId ?? sessionId,
    }))
  }
}))


