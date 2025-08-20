function isTauri(): boolean {
  return typeof window !== 'undefined' && typeof (window as any).__TAURI__ !== 'undefined'
}

const localKey = (service: string) => `prism-ai:key:${service}`

export async function saveApiKey(service: string, key: string): Promise<void> {
  if (isTauri()) {
    const { invoke } = await import('@tauri-apps/api/core')
    await invoke('store_api_key', { service, key })
    return
  }
  localStorage.setItem(localKey(service), key)
}

export async function getApiKey(service: string): Promise<string | null> {
  if (isTauri()) {
    const { invoke } = await import('@tauri-apps/api/core')
    const res = await invoke<string | null>('load_api_key', { service })
    return res ?? null
  }
  return localStorage.getItem(localKey(service))
}

export async function removeApiKey(service: string): Promise<void> {
  if (isTauri()) {
    const { invoke } = await import('@tauri-apps/api/core')
    await invoke('delete_api_key', { service })
    return
  }
  localStorage.removeItem(localKey(service))
}


