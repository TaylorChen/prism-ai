import type { AIProvider, ChatMessage } from '../../types'
import { getApiKey } from '../secure'

export class OpenAIProvider implements AIProvider {
  name = 'openai'
  apiKey = ''
  baseURL = 'https://api.openai.com/v1'
  models = ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini']

  async validateApiKey(): Promise<boolean> {
    const key = await getApiKey('openai')
    this.apiKey = key ?? ''
    return !!this.apiKey
  }

  async *chat(messages: ChatMessage[], model: string): AsyncGenerator<string> {
    if (!(await this.validateApiKey())) {
      throw new Error('OpenAI API key missing')
    }
    const body = {
      model,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      stream: true,
    }
    const resp = await fetch(`${this.baseURL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body)
    })
    if (!resp.ok || !resp.body) throw new Error('OpenAI request failed')
    const reader = resp.body.getReader()
    const decoder = new TextDecoder()
    let done = false
    while (!done) {
      const chunk = await reader.read()
      done = chunk.done
      const text = decoder.decode(chunk.value || new Uint8Array(), { stream: true })
      // SSE lines starting with 'data:'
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


