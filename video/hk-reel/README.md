# Luminos reel: Hong Kong company (EN)

Remotion project for the 1080x1920 Instagram reel adapted from the reference LLC reel.
Script, timings and on-screen text live in `src/data.ts`; scenes in `src/scenes.tsx`;
background, character, headline, captions and logo in `src/layers.tsx`.

## Assets (not committed)
- `public/bg.png`: Hong Kong port background (Higgsfield)
- `public/calm.png`, `worried.png`, `happy.png`: character poses, background removed (Higgsfield)
- `public/vo.mp3`: English voiceover, ElevenLabs voice "Alex" (yl2ZDV1MzN4HbQJbMihG), eleven_v4,
  generation `ijaYQ182aNFHvu3kl0pB` on flow `ion457aWzxyV5HaOWf17`. Get a fresh signed URL with
  `creative_get_flow_run_status` (session `vMCPz28UTrj6Fi8FZ4yg`).

`VO_URL=... scripts/fetch-assets.sh` downloads them. The sentence timings in `src/data.ts` were measured
on that exact voiceover; a new take needs new timings (ffmpeg `silencedetect`).

## Render
```
npm install
npx remotion render src/index.ts HKReel out/Luminos_HK_company_reel_EN.mp4 \
  --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome --concurrency=4
```
Fonts: Inter (SIL OFL, `public/fonts`).
