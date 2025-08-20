export type Role = 'system' | 'user' | 'assistant' | 'tool';

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: Role;
  content: string;
  createdAt: number;
}

export interface AIProvider {
  name: string;
  apiKey: string;
  baseURL?: string;
  models: string[];
  chat(messages: ChatMessage[], model: string): AsyncGenerator<string>;
  validateApiKey(): Promise<boolean>;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
}

