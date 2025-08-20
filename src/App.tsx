import { useState } from 'react'
import ChatView from './components/ChatView'
import SettingsDialog from './components/SettingsDialog'
import SessionsList from './components/SessionsList'
import ResizableColumns from './components/ResizableColumns'
import Toaster from './components/Toaster'
export default function App() {
  const [settingsOpen, setSettingsOpen] = useState(false)
  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <ResizableColumns
        left={
          <aside className="h-full border-r border-neutral-200 bg-white/90 backdrop-blur p-4 flex flex-col gap-3 min-w-0">
            <div className="flex items-center justify-between">
              <div className="text-lg font-semibold tracking-tight">Prism AI</div>
              <button
                className="rounded-lg bg-neutral-900 text-white hover:bg-neutral-800 transition px-2 py-1 text-xs"
                onClick={() => setSettingsOpen(true)}
              >设置</button>
            </div>
            <SessionsList />
          </aside>
        }
        right={
          <main className="h-full p-6 overflow-hidden">
            <div className="max-w-6xl mx-auto h-full flex flex-col gap-4">
              <div className="text-sm uppercase tracking-wider text-neutral-500">Conversation</div>
              <div className="flex-1 min-h-0">
                <div className="h-full rounded-xl border border-neutral-200 bg-white p-4">
                  <ChatView />
                </div>
              </div>
            </div>
          </main>
        }
      />
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <Toaster />
    </div>
  )
}
