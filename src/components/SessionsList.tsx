import { useState } from 'react'
import { useChatStore } from '../stores/chat'

export default function SessionsList() {
  const { sessions, currentSessionId, createSession, setCurrentSession, renameSession, deleteSession } = useChatStore()
  const [editing, setEditing] = useState<string | null>(null)
  const [title, setTitle] = useState('')

  return (
    <div className="flex flex-col gap-2 min-h-0 overflow-auto">
      <button
        onClick={() => {
          const id = createSession()
          setCurrentSession(id)
        }}
        className="rounded-lg bg-neutral-900 text-white hover:bg-neutral-800 transition px-3 py-2 text-sm"
      >+ 新建会话</button>
      <div className="text-xs uppercase tracking-wider text-neutral-500">Sessions</div>
      <div className="space-y-1">
        {sessions.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`w-full text-left group rounded-lg border px-3 py-2 text-sm cursor-pointer ${s.id === currentSessionId ? 'border-neutral-900 bg-neutral-50' : 'border-neutral-200 hover:bg-neutral-50'}`}
            onClick={() => setCurrentSession(s.id)}
          >
            {editing === s.id ? (
              <form
                onSubmit={(e) => { e.preventDefault(); renameSession(s.id, title || s.title); setEditing(null) }}
                className="flex gap-2"
              >
                <input
                  className="flex-1 rounded bg-white border border-neutral-300 px-2 py-1"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  autoFocus
                />
                <button className="text-xs px-2 py-1 rounded bg-neutral-900 text-white">保存</button>
              </form>
            ) : (
              <div className="flex items-center justify-between">
                <div className="truncate">{s.title}</div>
                <button
                  className="opacity-0 group-hover:opacity-100 text-xs text-neutral-500 hover:text-neutral-900"
                  onClick={(e) => { e.stopPropagation(); setEditing(s.id); setTitle(s.title) }}
                >重命名</button>
                <button
                  className="ml-2 opacity-0 group-hover:opacity-100 text-xs text-red-500 hover:text-red-700"
                  onClick={async (e) => {
                    e.stopPropagation()
                    await deleteSession(s.id)
                    const st = useChatStore.getState()
                    if (!st.currentSessionId) {
                      const id = st.createSession()
                      st.setCurrentSession(id)
                    }
                  }}
                >删除</button>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}


