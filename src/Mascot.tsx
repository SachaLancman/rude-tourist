import { useEffect, useRef, useState } from 'react'
import { punch } from './haptics'

// Gus, the app's mascot: a cheeky pigeon tourist (3D renders in public/mascot, made with
// Kie GPT Image 2; sources and prompts in ../mascot). One picture per pose.
export type Pose = 'idle' | 'wave' | 'shout' | 'smug' | 'shocked'

const POSES: Pose[] = ['idle', 'wave', 'shout', 'smug', 'shocked']
// Width / height of each trimmed picture, so the box is reserved before it loads.
const RATIO: Record<Pose, number> = { idle: 312 / 440, wave: 364 / 440, shout: 326 / 440, smug: 294 / 440, shocked: 302 / 440 }

const src = (pose: Pose) => `${import.meta.env.BASE_URL}mascot/${pose}.webp`

// Fetch every pose once, so switching poses (on the card, while it talks) never flickers.
let preloaded = false
export function preloadGus() {
  if (preloaded || typeof Image === 'undefined') return
  preloaded = true
  for (const p of POSES) new Image().src = src(p)
}

const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

// How long a mood swing or a poke lasts before Gus goes back to his pose.
const QUIRK_MS = 1500
const POKE_MS = 1000

// .gus-life places him and draws his ground shadow; the picture inside pops in on every
// change of pose. `quirks` are poses he slips into now and then while resting. Tapping him
// (unless `pokeable` is false) makes him squawk. Calm on purpose: no hopping or dragging.
export function Gus({ pose, height, className = '', quirks, pokeable = true }: {
  pose: Pose
  height: number
  className?: string
  quirks?: Pose[]
  pokeable?: boolean
}) {
  const [quirk, setQuirk] = useState<Pose | null>(null)
  const [pokes, setPokes] = useState(0)
  const [poked, setPoked] = useState(false)
  const pokeTimer = useRef<number | undefined>(undefined)
  const quirkKey = quirks?.join() ?? ''

  const poke = (e: React.MouseEvent) => {
    e.stopPropagation() // a tap on Gus must not close the card he sits on
    punch()
    setPokes((n) => n + 1)
    setPoked(true)
    window.clearTimeout(pokeTimer.current)
    pokeTimer.current = window.setTimeout(() => setPoked(false), POKE_MS)
  }

  useEffect(() => {
    setQuirk(null)
    if (!quirkKey || calm()) return
    const list = quirkKey.split(',') as Pose[]
    let timer: number
    const rest = () => {
      timer = window.setTimeout(() => {
        setQuirk(list[Math.floor(Math.random() * list.length)])
        timer = window.setTimeout(() => {
          setQuirk(null)
          rest()
        }, QUIRK_MS)
      }, 3500 + Math.random() * 4500)
    }
    rest()
    return () => window.clearTimeout(timer)
  }, [quirkKey])

  useEffect(() => () => window.clearTimeout(pokeTimer.current), [])

  const shown: Pose = poked ? 'shout' : quirk ?? pose

  return (
    <span className={`gus-life${pokeable ? ' pokeable' : ''} ${className}`} aria-hidden="true">
      <span className="gus-body" onClick={pokeable ? poke : undefined}>
      <img
        // A new key per pose (and per poke) replays the pop-in, so every change reads as a reaction.
        key={`${shown}-${poked ? pokes : 0}`}
        className={`gus gus-${shown}${poked ? ' gus-poked' : ''}`}
        src={src(shown)}
        width={Math.round(height * RATIO[shown])}
        height={height}
        alt=""
        draggable={false}
        decoding="async"
      />
      </span>
    </span>
  )
}
