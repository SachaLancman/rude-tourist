import { useState } from 'react'
import type { Lang } from './phrases'
import { facePath, type Voice } from './voices'

// A speaker's caricature (public/voices/<lang>-<key>.webp, drawn with Kie GPT Image 2 from
// the `who` brief in voices.ts). Falls back to their initial if the picture is missing.
export function Face({ lang, voice, size }: { lang: Lang; voice: Voice; size: number }) {
  const [broken, setBroken] = useState(false)
  if (broken) {
    return (
      <span className="face face-initial" style={{ width: size, height: size, fontSize: size * 0.45 }} aria-hidden="true">
        {voice.name[0]}
      </span>
    )
  }
  return (
    <img
      key={voice.key}
      className="face"
      src={`${import.meta.env.BASE_URL}${facePath(lang, voice)}`}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding="async"
      onError={() => setBroken(true)}
    />
  )
}
