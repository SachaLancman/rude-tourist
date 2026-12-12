# Rude Tourist

A travel phrasebook of insults and survival phrases. Pick your language and the one you are travelling to, put up to 24 phrases on your board, and tap one to see it in both languages, read how to pronounce it, and hear it spoken.

Web app (React + Vite), built so it can later be wrapped for iOS and Android with Capacitor.

## Run

```bash
npm install
npm run dev
```

## Phrases

- `src/phrases.ts` holds the phrase list and English, French, Spanish, Italian and German.
- `src/packs.ts` holds the other languages, one block per language. To add a language, copy a block, translate it, and add the language to `LANGS` in `src/phrases.ts`.

## Audio

Each phrase has a recorded clip in `public/audio/<lang>/<phraseId>.mp3`, generated with ElevenLabs:

```bash
ELEVENLABS_API_KEY=... npx tsx scripts/generate-audio.ts
```

It only generates missing clips; add `--native` to use the native speaker picked for each language (`NATIVE_VOICES`), and `--force` to redo existing clips. Pass language codes to limit a run, e.g. `fr es`.

All 944 clips (59 phrases × 16 languages) were recorded on 2026-12-12 on the paid ElevenLabs Starter plan (commercial use allowed), with `eleven_v4_turbo` and one native male voice per language. English uses George.

## Mascot

Gus, a cheeky pigeon tourist, lives in `public/mascot/<pose>.webp` (idle, wave, shout, smug, shocked) and is drawn by `src/Mascot.tsx`. The full-size renders and the prompts that made them (Kie GPT Image 2, image-to-image from `base.png` for the poses) are in `../mascot/`.
