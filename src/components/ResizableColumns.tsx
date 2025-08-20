import { useEffect, useRef, useState } from 'react'

interface Props {
  left: React.ReactNode
  right: React.ReactNode
  minLeft?: number
  maxLeft?: number
  storageKey?: string
}

export default function ResizableColumns({ left, right, minLeft = 220, maxLeft = 480, storageKey = 'prism-ai:leftWidth' }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [leftWidth, setLeftWidth] = useState<number>(() => {
    if (typeof window === 'undefined') return 280
    const saved = Number(localStorage.getItem(storageKey) || '280')
    return isNaN(saved) ? 280 : saved
  })
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    if (!dragging) return
    function onMove(e: MouseEvent) {
      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return
      const x = e.clientX - rect.left
      const next = Math.min(maxLeft, Math.max(minLeft, x))
      setLeftWidth(next)
    }
    function onUp() {
      setDragging(false)
      try { localStorage.setItem(storageKey, String(leftWidth)) } catch {}
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [dragging, leftWidth, maxLeft, minLeft, storageKey])

  return (
    <div ref={containerRef} className="h-screen w-full flex select-none">
      <div style={{ width: leftWidth }} className="h-full shrink-0">
        {left}
      </div>
      <div
        onMouseDown={() => setDragging(true)}
        className={`w-1 cursor-col-resize bg-transparent hover:bg-neutral-200 transition ${dragging ? 'bg-neutral-300' : ''}`}
        title="拖拽调整宽度"
      />
      <div className="flex-1 min-w-0 h-full">
        {right}
      </div>
    </div>
  )
}


