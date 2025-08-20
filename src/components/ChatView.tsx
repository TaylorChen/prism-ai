import { useEffect, useRef, useState } from 'react'
import { useChatStore } from '../stores/chat'
import { providers } from '../services/providers'
import MarkdownRender from './MarkdownRender'
import { saveMarkdown, exportMessagesToMarkdown } from '../services/export'

export default function ChatView() {
  const currentSessionId = useChatStore(s => s.currentSessionId)
  const messagesMap = useChatStore(s => s.messages)
  const createSession = useChatStore(s => s.createSession)
  const addMessage = useChatStore(s => s.addMessage)
  const getMessages = useChatStore(s => s.getMessages)
  const loadMessages = useChatStore(s => s.loadMessages)
  const [input, setInput] = useState('你好，Prism AI！')
  const [answer, setAnswer] = useState('')
  const [provider, setProvider] = useState<keyof typeof providers>('dummy')
  const [model, setModel] = useState<string>(providers['dummy'].models[0])
  const scrollerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!currentSessionId) {
      const sid = createSession()
      loadMessages(sid)
    } else {
      loadMessages(currentSessionId)
    }
    // 切换会话时清空临时回答
    setAnswer('')
  }, [currentSessionId])

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight })
  }, [answer, currentSessionId])

  async function onSend() {
    const sid = currentSessionId ?? createSession()
    addMessage(sid, { role: 'user', sessionId: sid, content: input })
    setInput('')
    setAnswer('')
    const messages = getMessages(sid)
    const p = providers[provider]
    let full = ''
    for await (const chunk of p.chat(messages, model)) {
      full += chunk
      setAnswer((s) => s + chunk)
    }
    addMessage(sid, { role: 'assistant', sessionId: sid, content: full })
  }

  const sid = currentSessionId ?? ''
  const messages = messagesMap[sid] ?? getMessages(sid)

  return (
    <div className="flex h-full flex-col rounded-xl border border-neutral-200 bg-white">
      <div className="flex items-center gap-2 border-b border-white/10 p-3">
        <select
          className="rounded-lg bg-white border border-neutral-300 px-3 py-1.5 text-sm"
          value={provider}
          onChange={(e) => {
            const v = e.target.value as typeof provider
            setProvider(v)
            // reset model to first available
            const p = providers[v]
            setModel(p.models[0])
          }}
        >
          {Object.entries(providers).map(([key, p]) => (
            <option key={key} value={key}>{p.name}</option>
          ))}
        </select>
        <select
          className="rounded-lg bg-white border border-neutral-300 px-3 py-1.5 text-sm"
          value={model}
          onChange={(e) => setModel(e.target.value)}
        >
          {providers[provider].models.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>
      <div ref={scrollerRef} className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
        {messages.map(m => (
          <div key={m.id} className="rounded-lg p-3 bg-neutral-50">
            <div className="text-xs uppercase tracking-wide text-neutral-500 mb-1">{m.role}</div>
            <MarkdownRender content={m.content} />
          </div>
        ))}
        {answer && (
          <div className="rounded-lg p-3 bg-neutral-50">
            <div className="text-xs uppercase tracking-wide text-neutral-500 mb-1">assistant</div>
            <MarkdownRender content={answer} />
          </div>
        )}
      </div>
      <div className="border-t border-neutral-200 p-3">
        <div className="flex gap-2 items-end">
          <textarea
            className="flex-1 rounded-lg bg-white border border-neutral-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-purple-400/40 resize-y min-h-[40px] max-h-64"
            placeholder="输入你的问题... (Shift+Enter 换行，Enter 发送)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                onSend()
              }
            }}
          />
          <div className="flex gap-2">
            <button onClick={onSend} className="rounded-lg bg-neutral-900 text-white hover:bg-neutral-800 transition px-3 py-2 text-sm">发送</button>
            <button
              onClick={() => saveMarkdown(`chat-${sid || 'untitled'}.md`, exportMessagesToMarkdown(answer ? [...messages, { id: 'temp', sessionId: sid, role: 'assistant', content: answer, createdAt: Date.now() }] : messages))}
              className="rounded-lg bg-neutral-100 hover:bg-neutral-200 transition px-3 py-2 text-sm"
              disabled={!messages.length && !answer}
            >导出 Markdown</button>
          </div>
        </div>
      </div>
    </div>
  )
}


