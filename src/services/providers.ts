import type { AIProvider, ChatMessage } from '../types'
import { OpenAIProvider } from './providers/openai'
import { DeepseekProvider } from './providers/deepseek'
import { QwenProvider } from './providers/qwen'
import { GeminiProvider } from './providers/gemini'
import { OllamaProvider } from './providers/ollama'
import { ZhipuProvider } from './providers/zhipu'

export class DummyProvider implements AIProvider {
  name = 'dummy'
  apiKey = ''
  baseURL = ''
  models = ['dummy-1']

  async *chat(messages: ChatMessage[], _model: string): AsyncGenerator<string> {
    const last = messages[messages.length - 1]
    const text = last?.content ?? 'Hello'
    const reply = `Echo: ${text}`
    for (const chunk of reply.split(' ')) {
      await new Promise((r) => setTimeout(r, 80))
      yield chunk + ' '
    }
  }

  async validateApiKey(): Promise<boolean> {
    return true
  }
}

export const providers: Record<string, AIProvider> = {
  dummy: new DummyProvider(),
  openai: new OpenAIProvider(),
  deepseek: new DeepseekProvider(),
  qwen: new QwenProvider(),
  gemini: new GeminiProvider(),
  ollama: new OllamaProvider(),
  zhipu: new ZhipuProvider(),
}

// Placeholders for real providers aggregation scaffolding
export type ProviderName = keyof typeof providers


