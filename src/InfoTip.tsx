import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

let openTipId: string | null = null
const tipListeners = new Set<() => void>()

function setOpenTip(id: string | null) {
  openTipId = id
  tipListeners.forEach((listener) => listener())
}

export function InfoTip({
  text,
  label = 'شرح',
}: {
  text: string
  label?: string
}) {
  const id = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const popRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0, arrow: 16, above: false })

  useEffect(() => {
    const sync = () => setOpen(openTipId === id)
    tipListeners.add(sync)
    return () => {
      tipListeners.delete(sync)
      if (openTipId === id) setOpenTip(null)
    }
  }, [id])

  useLayoutEffect(() => {
    if (!open || !buttonRef.current || !popRef.current) return
    const place = () => {
      const button = buttonRef.current
      const pop = popRef.current
      if (!button || !pop) return
      const rect = button.getBoundingClientRect()
      const width = pop.offsetWidth
      const height = pop.offsetHeight
      const margin = 8
      let left = rect.left + rect.width / 2 - width / 2
      left = Math.max(margin, Math.min(left, window.innerWidth - width - margin))
      const below = rect.bottom + 8
      const above = below + height > window.innerHeight - margin && rect.top - height - 8 > margin
      const top = above ? rect.top - height - 8 : below
      const arrow = Math.max(12, Math.min(rect.left + rect.width / 2 - left, width - 12))
      setPos({ top, left, arrow, above })
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, text])

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (buttonRef.current?.contains(target) || popRef.current?.contains(target)) return
      setOpenTip(null)
    }
    window.addEventListener('pointerdown', onPointer)
    return () => window.removeEventListener('pointerdown', onPointer)
  }, [open])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="info-tip"
        aria-label={label}
        aria-expanded={open}
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          setOpenTip(open ? null : id)
        }}
      >
        <span aria-hidden="true">i</span>
      </button>
      {open &&
        createPortal(
          <div
            ref={popRef}
            className={`info-pop ${pos.above ? 'is-above' : ''}`}
            role="tooltip"
            style={{ top: pos.top, left: pos.left, ['--arrow-x' as string]: `${pos.arrow}px` }}
          >
            {text}
          </div>,
          document.body,
        )}
    </>
  )
}
