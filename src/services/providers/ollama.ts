import type { AIProvider, ChatMessage } from '../../types'

export class OllamaProvider implements AIProvider {
  name = 'ollama'
  apiKey = '' // not used
  baseURL = 'http://localhost:11434'
  models = ['llama3.1', 'qwen2.5', 'phi3']

  async validateApiKey(): Promise<boolean> { return true }

  async *chat(messages: ChatMessage[], model: string): AsyncGenerator<string> {
    const resp = await fetch(`${this.baseURL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages: messages.map(m => ({ role: m.role, content: m.content })), stream: true })
    })
    if (!resp.ok || !resp.body) throw new Error('Ollama request failed')
    const reader = resp.body.getReader()
    const decoder = new TextDecoder()
    let done = false
    while (!done) {
      const { value, done: d } = await reader.read()
      done = d
      const text = decoder.decode(value || new Uint8Array(), { stream: true })
      for (const line of text.split('\n')) {
        const s = line.trim()
        if (!s) continue
        try {
          const json = JSON.parse(s)
          const chunk = json.message?.content ?? ''
          if (chunk) yield chunk
        } catch {}
      }
    }
  }
}


