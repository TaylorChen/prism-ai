import type { AIProvider, ChatMessage } from '../../types'
import { getApiKey } from '../secure'

export class QwenProvider implements AIProvider {
  name = 'qwen'
  apiKey = ''
  baseURL = 'https://dashscope.aliyuncs.com/compatible-mode/v1'
  models = ['qwen2.5:7b-instruct', 'qwen2.5:14b-instruct']

  async validateApiKey(): Promise<boolean> {
    const key = await getApiKey('qwen' as any)
    this.apiKey = key ?? ''
    return !!this.apiKey
  }

  async *chat(messages: ChatMessage[], model: string): AsyncGenerator<string> {
    if (!(await this.validateApiKey())) throw new Error('Qwen API key missing')
    const resp = await fetch(`${this.baseURL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({ model, messages, stream: true })
    })
    if (!resp.ok || !resp.body) throw new Error('Qwen request failed')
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


