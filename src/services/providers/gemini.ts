import type { AIProvider, ChatMessage } from '../../types'
import { getApiKey } from '../secure'

// Gemini uses the Google Generative Language API (v1beta)
export class GeminiProvider implements AIProvider {
  name = 'gemini'
  apiKey = ''
  baseURL = 'https://generativelanguage.googleapis.com/v1beta'
  models = ['gemini-1.5-flash', 'gemini-1.5-pro']

  async validateApiKey(): Promise<boolean> {
    const key = await getApiKey('gemini')
    this.apiKey = key ?? ''
    return !!this.apiKey
  }

  async *chat(messages: ChatMessage[], model: string): AsyncGenerator<string> {
    if (!(await this.validateApiKey())) throw new Error('Gemini API key missing')
    const url = `${this.baseURL}/models/${model}:streamGenerateContent?key=${this.apiKey}`
    const body = {
      contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : m.role, parts: [{ text: m.content }] })),
      generationConfig: {},
    }
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
    if (!resp.ok || !resp.body) throw new Error('Gemini request failed')
    const reader = resp.body.getReader()
    const decoder = new TextDecoder()
    let done = false
    while (!done) {
      const { value, done: d } = await reader.read()
      done = d
      const text = decoder.decode(value || new Uint8Array(), { stream: true })
      // NDJSON lines
      for (const line of text.split('\n')) {
        const s = line.trim()
        if (!s) continue
        try {
          const json = JSON.parse(s)
          const parts = json.candidates?.[0]?.content?.parts ?? []
          for (const p of parts) if (p.text) yield p.text
        } catch {}
      }
    }
  }
}


