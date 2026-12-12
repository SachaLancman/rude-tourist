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

export function Gus({ pose, height, className = '' }: { pose: Pose; height: number; className?: string }) {
  return (
    <img
      // A new key per pose replays the pop-in, so every change of mood reads as a reaction.
      key={pose}
      className={`gus gus-${pose} ${className}`}
      src={src(pose)}
      width={Math.round(height * RATIO[pose])}
      height={height}
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding="async"
    />
  )
}
