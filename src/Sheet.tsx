import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useEscapeLayer } from './layers'

// Bottom sheets (phrase card, look picker, language list) and the full-screen paywall share
// one way of coming and going, after Apple's rules for fluid interfaces:
//
// - They enter and leave with CSS transitions (App.css, `@starting-style`), never keyframes,
//   so closing one while it is still opening reverses it from where it is.
// - Closing slides the panel out the way it came and fades the dim; the layer unmounts only
//   when that transition ends (or after a fallback delay).
// - Sheets can be dragged down: the panel tracks the finger 1:1, pulling up meets rising
//   resistance, the dim lightens as it goes. Release far enough, or flick fast enough even
//   after a short pull, and it closes; otherwise it springs back.

const CLOSE_FALLBACK_MS = 450
// Average speed (px/ms) over the whole drag that counts as a flick (Emil Kowalski's value).
const FLICK = 0.11
const DRAG_START_PX = 6

const reducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const rubber = (d: number, max: number) => (max * d) / (max + d)

// `onClosing` runs the moment closing starts (stop the audio now, not when it has slid away).
export function useDismiss(onClose: () => void, onClosing?: () => void) {
  const [closing, setClosing] = useState(false)
  const latest = useRef(onClose)
  const latestClosing = useRef(onClosing)
  const done = useRef(false)
  useEffect(() => {
    latest.current = onClose
    latestClosing.current = onClosing
  })
  const finish = useCallback(() => {
    if (done.current) return
    done.current = true
    latest.current()
  }, [])
  const close = useCallback(() => setClosing(true), [])
  useEffect(() => {
    if (!closing) return
    latestClosing.current?.()
    const t = window.setTimeout(finish, CLOSE_FALLBACK_MS)
    return () => window.clearTimeout(t)
  }, [closing, finish])
  useEscapeLayer(close)
  return { closing, close, finish }
}

// Drag-to-dismiss on `panel`; `overlay` is the dim behind it. `handle`, if given, limits
// where a drag may start (for sheets whose body scrolls).
function useDragToDismiss(
  panel: React.RefObject<HTMLDivElement | null>,
  overlay: React.RefObject<HTMLDivElement | null>,
  close: () => void,
  handle?: string,
) {
  useEffect(() => {
    const el = panel.current
    const dim = overlay.current
    if (!el || !dim || reducedMotion()) return
    let g: { id: number; x: number; y: number; t: number; dragging: boolean; offset: number } | null = null

    const set = (offset: number) => {
      el.style.transform = `translateY(${offset}px)`
      dim.style.setProperty('--dim', String(Math.max(0, 1 - Math.max(0, offset) / el.offsetHeight)))
    }
    const release = () => {
      el.style.transition = ''
      el.style.transform = ''
      dim.style.transition = ''
      dim.style.removeProperty('--dim')
    }
    const swallowClick = (e: MouseEvent) => {
      e.stopPropagation()
      e.preventDefault()
    }

    const down = (e: PointerEvent) => {
      if (g || e.button > 0) return
      const target = e.target as Element
      if (handle && !target.closest(handle)) return
      // Gus has his own drag-and-fling body.
      if (target.closest('.gus-life')) return
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), dragging: false, offset: 0 }
    }
    const move = (e: PointerEvent) => {
      if (!g || e.pointerId !== g.id) return
      const dy = e.clientY - g.y
      if (!g.dragging) {
        if (Math.abs(dy) < DRAG_START_PX || Math.abs(dy) < Math.abs(e.clientX - g.x)) return
        g.dragging = true
        el.setPointerCapture(e.pointerId)
        el.style.transition = 'none'
        dim.style.transition = 'none'
      }
      g.offset = dy >= 0 ? dy : -rubber(-dy, 60)
      set(g.offset)
    }
    const up = (e: PointerEvent) => {
      if (!g || e.pointerId !== g.id) return
      const gesture = g
      g = null
      if (!gesture.dragging) return
      // The press turned into a drag: the click that follows must not hit a button.
      el.addEventListener('click', swallowClick, { capture: true, once: true })
      window.setTimeout(() => el.removeEventListener('click', swallowClick, { capture: true }), 0)
      const speed = gesture.offset / Math.max(1, performance.now() - gesture.t)
      const dismiss = e.type === 'pointerup' && (speed > FLICK || gesture.offset > el.offsetHeight * 0.35)
      // Hand back to the CSS transition in the same frame, so it carries on from the finger.
      if (dismiss) dim.classList.add('closing')
      release()
      if (dismiss) close()
    }

    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [panel, overlay, close, handle])
}

// A bottom sheet over a dim. `children` gets `close`, which slides the sheet away first.
export function BottomSheet({ className, label, onClose, onClosing, handle, children }: {
  className: 'card' | 'sheet'
  label?: string
  onClose: () => void
  onClosing?: () => void
  handle?: string
  children: (close: () => void) => ReactNode
}) {
  const { closing, close, finish } = useDismiss(onClose, onClosing)
  const panel = useRef<HTMLDivElement>(null)
  const overlay = useRef<HTMLDivElement>(null)
  useDragToDismiss(panel, overlay, close, handle)
  return (
    <div ref={overlay} className={`overlay${closing ? ' closing' : ''}`} onClick={close}>
      <div
        ref={panel}
        className={className}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        onTransitionEnd={(e) => closing && e.target === e.currentTarget && finish()}
      >
        <span className="grabber" aria-hidden="true" />
        {children(close)}
      </div>
    </div>
  )
}
