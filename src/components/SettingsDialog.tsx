import { Fragment, useEffect, useState } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import { useSettingsStore, type ProviderId } from '../stores/settings'
import { providers } from '../services/providers'

interface Props {
  open: boolean
  onClose: () => void
}

const PROVIDERS: { id: ProviderId; label: string; placeholder: string }[] = [
  { id: 'openai', label: 'OpenAI', placeholder: 'sk-...' },
  { id: 'anthropic', label: 'Anthropic', placeholder: 'sk-ant-...' },
  { id: 'gemini', label: 'Gemini (Google)', placeholder: 'AIza...' },
  { id: 'deepseek', label: 'Deepseek', placeholder: 'sk-deepseek-...' },
  { id: 'qwen', label: 'Qwen (DashScope)', placeholder: 'sk-xxxx' }
]

export default function SettingsDialog({ open, onClose }: Props) {
  const { apiKeys, loadAll, setKey, deleteKey, loading } = useSettingsStore()
  const [form, setForm] = useState<Partial<Record<ProviderId, string>>>({})

  useEffect(() => {
    if (open) {
      loadAll()
    }
  }, [open, loadAll])

  useEffect(() => {
    setForm(apiKeys)
  }, [apiKeys])

  async function onSave(p: ProviderId) {
    const value = form[p]?.trim() ?? ''
    await setKey(p, value)
  }

  async function onDelete(p: ProviderId) {
    await deleteKey(p)
    setForm((f) => {
      const { [p]: _, ...rest } = f
      return rest
    })
  }

  return (
    <Transition show={open} as={Fragment}>
      <Dialog onClose={onClose} className="relative z-50">
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/20" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 translate-y-2"
              enterTo="opacity-100 translate-y-0"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 translate-y-0"
              leaveTo="opacity-0 translate-y-2"
            >
              <Dialog.Panel className="w-full max-w-lg rounded-xl border border-neutral-200 bg-white p-4 shadow-xl">
                <Dialog.Title className="text-base font-semibold text-neutral-900">设置</Dialog.Title>
                <div className="mt-4 space-y-4">
                  {PROVIDERS.map((p) => {
                    const prov = (providers as any)[p.id]
                    const sampleModels: string = Array.isArray(prov?.models) ? prov.models.slice(0, 3).join(', ') : ''
                    const baseURL: string | undefined = prov?.baseURL
                    return (
                      <div key={p.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="text-sm font-medium text-neutral-900">{p.label} API Key</div>
                          <code className="text-[11px] text-neutral-500 bg-neutral-100 rounded px-1.5 py-0.5">{p.id}</code>
                        </div>
                        {baseURL && (
                          <div className="text-xs text-neutral-500">接口: {baseURL}</div>
                        )}
                        {sampleModels && (
                          <div className="text-xs text-neutral-500">示例模型: {sampleModels}</div>
                        )}
                        <div className="flex gap-2">
                          <input
                            type="password"
                            className="flex-1 rounded-lg bg-white border border-neutral-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-purple-400/40"
                            placeholder={p.placeholder}
                            value={form[p.id] ?? ''}
                            onChange={(e) => setForm({ ...form, [p.id]: e.target.value })}
                            disabled={loading}
                          />
                          <button
                            onClick={() => onSave(p.id)}
                            className="rounded-lg bg-neutral-900 text-white hover:bg-neutral-800 transition px-3 py-2 text-sm"
                            disabled={loading}
                          >保存</button>
                          <button
                            onClick={() => onDelete(p.id)}
                            className="rounded-lg bg-neutral-100 hover:bg-neutral-200 transition px-3 py-2 text-sm"
                            disabled={loading}
                          >删除</button>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="mt-6 flex justify-end">
                  <button onClick={onClose} className="rounded-lg bg-white/10 hover:bg-white/15 transition px-4 py-2 text-sm">关闭</button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}


