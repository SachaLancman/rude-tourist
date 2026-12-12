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

It only generates missing clips; add `--native` to use each language's own speakers, `--voice b` (or `all`) to record a speaker other than the default, `--force` to redo existing clips and `--dry` to only count characters. Pass language codes to limit a run, e.g. `fr es`.

## Voices

Each language has a cast of locals in `src/voices.ts`: an ElevenLabs voice-library id, a name and a caricature brief. The first is the free default; the others are Pro. On the phrase card, "Who says it" shows their faces; tapping one switches voice and replays the phrase. The choice is saved per language.

- Clips: `public/audio/<lang>/<id>.mp3` for the default speaker, `public/audio/<lang>/<key>/<id>.mp3` for the others. A missing clip falls back to the default speaker, then to the device voice.
- Faces: `public/voices/<lang>-<key>.webp` (144px), shrunk from the 1K renders in `../voices/`, drawn with `node ../voices/make.mjs` (Kie GPT Image 2, about $0.03 each). A missing face shows the speaker's initial.

Recorded 2026-12-12 on the paid ElevenLabs Starter plan with `eleven_v4_turbo`: the default (male) voice for all 944 clips, and a second (female) voice for 937. The 7 missing Indonesian clips (`id/b`) ran out of monthly credits; run `--native --voice b id` after the reset.

## Mascot

Gus, a cheeky pigeon tourist, lives in `public/mascot/<pose>.webp` (idle, wave, shout, smug, shocked) and is drawn by `src/Mascot.tsx`. The full-size renders and the prompts that made them (Kie GPT Image 2, image-to-image from `base.png` for the poses) are in `../mascot/`.

## Deploy

`npm run deploy` builds and publishes `dist` to the `gh-pages` branch (GitHub Pages). It only clears old `assets/**` bundles before copying: removing everything makes the `git rm` command line too long for Windows now that there are ~1,900 audio clips. A clip or face deleted from `public/` therefore stays on the live site until removed from the `gh-pages` branch by hand.
