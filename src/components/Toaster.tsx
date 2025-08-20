import { useUIStore } from '../stores/ui'

export default function Toaster() {
  const toasts = useUIStore(s => s.toasts)
  const remove = useUIStore(s => s.removeToast)
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map(t => (
        <div key={t.id} className={`pointer-events-auto rounded-lg border px-3 py-2 text-sm shadow bg-white ${t.type === 'success' ? 'border-emerald-300' : t.type === 'error' ? 'border-red-300' : 'border-neutral-300'}`}>
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${t.type === 'success' ? 'bg-emerald-500' : t.type === 'error' ? 'bg-red-500' : 'bg-neutral-500'}`} />
            <div className="text-neutral-900">{t.message}</div>
            <button className="ml-2 text-xs text-neutral-500 hover:text-neutral-900" onClick={() => remove(t.id)}>关闭</button>
          </div>
        </div>
      ))}
    </div>
  )
}


