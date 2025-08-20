import type { ChatMessage } from '../types'
import { useUIStore } from '../stores/ui'

export function exportMessagesToMarkdown(messages: ChatMessage[]): string {
  const lines: string[] = []
  lines.push(`# 对话导出\n`)
  for (const m of messages) {
    const ts = new Date(m.createdAt).toLocaleString()
    lines.push(`## ${m.role} · ${ts}`)
    lines.push('')
    lines.push(m.content)
    lines.push('')
  }
  return lines.join('\n')
}

export function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function isTauri(): boolean {
  return typeof window !== 'undefined' && typeof (window as any).__TAURI__ !== 'undefined'
}

export async function saveMarkdown(filename: string, content: string) {
  if (isTauri()) {
    const [{ save, message }, { writeTextFile }] = await Promise.all([
      import('@tauri-apps/plugin-dialog'),
      import('@tauri-apps/plugin-fs'),
    ])
    const selected = await save({
      defaultPath: filename,
      filters: [{ name: 'Markdown', extensions: ['md'] }]
    })
    if (selected) {
      await writeTextFile(selected, content)
      await message(`已保存至:\n${selected}`, { title: '导出成功' })
      try { useUIStore.getState().pushToast('导出成功') } catch {}
    }
    return
  }
  downloadMarkdown(filename, content)
  setTimeout(() => {
    try { useUIStore.getState().pushToast('导出成功，已开始下载') } catch { try { alert('导出成功，已开始下载。') } catch {} }
  }, 0)
}


