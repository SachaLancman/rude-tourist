// Generates one native-voice MP3 per phrase and language with ElevenLabs.
// Usage: ELEVENLABS_API_KEY=... npx tsx scripts/generate-audio.ts [lang ...] [--only id,id] [--force] [--native] [--voice b] [--dry]
// Writes each clip where src/voices.ts says (public/audio/<lang>/<phraseId>.mp3 for the default
// voice). Existing files are skipped unless --force, so re-running after adding phrases,
// languages or voices only pays for the new clips.
// --native uses each language's own speakers from src/voices.ts (library voices need a paid
// plan); without it every clip is read by the built-in George. --voice picks which speaker
// (default: the first); --voice all records every speaker.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { LANGS, PHRASES, type Lang } from '../src/phrases'
import { VOICES, clipPath, defaultVoice } from '../src/voices'

// v4 turbo costs half the credits of v4 (0.5 per character) and sounds close for short lines.
const MODEL = 'eleven_v4_turbo'
const CONCURRENCY = 3 // Starter plan allows 3 parallel requests

// Built-in voice: works on the free plan. The model speaks each language through it.
const BUILTIN = { name: 'George', eleven: 'JBFqnCBsd6RMkjVDRZzb' }

const key = process.env.ELEVENLABS_API_KEY
if (!key) {
  console.error('ELEVENLABS_API_KEY is not set')
  process.exit(1)
}

const args = process.argv.slice(2)
const force = args.includes('--force')
const native = args.includes('--native')
const onlyArg = args[args.indexOf('--only') + 1]
const only = args.includes('--only') ? new Set(onlyArg.split(',')) : null
const voiceArg = args.includes('--voice') ? args[args.indexOf('--voice') + 1] : undefined
const langs = (args.filter((a) => a in LANGS) as Lang[])
const targetLangs = langs.length ? langs : (Object.keys(LANGS) as Lang[])

const outRoot = join(import.meta.dirname, '..', 'public', 'audio')

const speakers = (lang: Lang) =>
  voiceArg === 'all' ? VOICES[lang] : VOICES[lang].filter((v) => v.key === (voiceArg ?? defaultVoice(lang).key))

const jobs = targetLangs.flatMap((lang) =>
  speakers(lang).flatMap((voice) =>
    PHRASES.filter((p) => !only || only.has(p.id)).map((p) => ({
      lang,
      id: p.id,
      text: p.text[lang],
      eleven: native ? voice.eleven : BUILTIN.eleven,
      file: join(outRoot, clipPath(lang, voice, p.id)),
    })),
  ),
).filter((j) => force || !existsSync(j.file))

const chars = jobs.reduce((n, j) => n + j.text.length, 0)
console.log(`${jobs.length} clips to generate, ${chars} characters`)
if (args.includes('--dry')) process.exit(0) // count only, spend nothing

async function generate(job: (typeof jobs)[number]) {
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${job.eleven}?output_format=mp3_44100_128`,
    {
      method: 'POST',
      headers: { 'xi-api-key': key!, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: job.text,
        model_id: MODEL,
        language_code: job.lang.slice(0, 2), // 'pt-pt' is still Portuguese to the API
        voice_settings: { stability: 0.4, similarity_boost: 0.8, style: 0.35 },
      }),
    },
  )
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`)
  mkdirSync(dirname(job.file), { recursive: true })
  writeFileSync(job.file, Buffer.from(await res.arrayBuffer()))
}

let next = 0
let failed = 0
async function worker() {
  while (next < jobs.length) {
    const job = jobs[next++]
    try {
      await generate(job)
      console.log(`ok   ${job.file.slice(outRoot.length + 1)}`)
    } catch (e) {
      failed++
      console.error(`FAIL ${job.file.slice(outRoot.length + 1)}: ${(e as Error).message}`)
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker))
console.log(failed ? `${failed} clips failed` : 'all clips done')
process.exitCode = failed ? 1 : 0
