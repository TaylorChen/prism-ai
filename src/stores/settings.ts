import { create } from 'zustand'
import { getApiKey, saveApiKey, removeApiKey } from '../services/secure'

export type ProviderId = 'openai' | 'anthropic' | 'gemini' | 'deepseek' | 'qwen'

export interface SettingsState {
  apiKeys: Partial<Record<ProviderId, string>>
  loading: boolean
  loadAll: () => Promise<void>
  setKey: (provider: ProviderId, key: string) => Promise<void>
  deleteKey: (provider: ProviderId) => Promise<void>
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  apiKeys: {},
  loading: false,
  loadAll: async () => {
    set({ loading: true })
    const providers: ProviderId[] = ['openai', 'anthropic', 'gemini', 'deepseek', 'qwen']
    const entries = await Promise.all(
      providers.map(async (p) => [p, await getApiKey(p)] as const)
    )
    const next: Partial<Record<ProviderId, string>> = {}
    for (const [p, key] of entries) {
      if (key) next[p] = key
    }
    set({ apiKeys: next, loading: false })
  },
  setKey: async (provider, key) => {
    await saveApiKey(provider, key)
    set((state) => ({ apiKeys: { ...state.apiKeys, [provider]: key } }))
  },
  deleteKey: async (provider) => {
    await removeApiKey(provider)
    const { apiKeys } = get()
    const { [provider]: _, ...rest } = apiKeys
    set({ apiKeys: rest })
  }
}))


