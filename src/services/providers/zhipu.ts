import type { AIProvider, ChatMessage } from '../../types'
import { getApiKey } from '../secure'

// Zhipu AI (GLM), OpenAI-compatible style
export class ZhipuProvider implements AIProvider {
  name = 'zhipu'
  apiKey = ''
  baseURL = 'https://open.bigmodel.cn/api/paas/v4'
  models = ['glm-4-flash', 'glm-4']

  async validateApiKey(): Promise<boolean> {
    const key = await getApiKey('zhipu' as any)
    this.apiKey = key ?? ''
    return !!this.apiKey
  }

  async *chat(messages: ChatMessage[], model: string): AsyncGenerator<string> {
    if (!(await this.validateApiKey())) throw new Error('Zhipu API key missing')
    const resp = await fetch(`${this.baseURL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({ model, messages: messages.map(m => ({ role: m.role, content: m.content })), stream: true })
    })
    if (!resp.ok || !resp.body) throw new Error('Zhipu request failed')
    const reader = resp.body.getReader()
    const decoder = new TextDecoder()
    let done = false
    while (!done) {
      const { value, done: d } = await reader.read()
      done = d
      const text = decoder.decode(value || new Uint8Array(), { stream: true })
      for (const line of text.split('\n')) {
        const s = line.trim()
        if (!s.startsWith('data:')) continue
        const data = s.slice(5).trim()
        if (data === '[DONE]') { done = true; break }
        try {
          const json = JSON.parse(data)
          const delta = json.choices?.[0]?.delta?.content ?? ''
          if (delta) yield delta
        } catch {}
      }
    }
  }
}


