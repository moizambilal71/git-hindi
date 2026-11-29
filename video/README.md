# Audio-driven Urdu animated video (Remotion)
- `public/voice.mp3` — narration (never edited)
- `data/timings.json` — phrase/word timings (Whisper large-v3 + pauses; words interpolated, ±0.2s). Edit and re-render to fix sync.
- `data/scenes.json` — scene plan (headline, emotion, template, phrase range)
- `tools/build_timings.py` — regenerates timings.json
- Render: `npm i && npx remotion render src/index.ts Main out/final.mp4 --codec=h264 --crf=20`
Note: 292.5–323 s has no recognisable speech (music); script lines shown as text cards there.
