---
name: studio
description: Start here for every video in this repo. Use when the user asks to make, edit, caption, narrate or render a video, reel, property or product showcase, explainer, data or map story, or to edit their footage. Picks between HyperFrames, Lemo Opuscar, Three.js with Rapier, PixelFX, Kokoro voiceover and local transcription, and sets the Reels defaults.
---

# Studio

HyperFrames is the base: it owns the timeline, text, sound and the MP4. The other tools feed it. Run `bash setup.sh --check` first; if anything is missing, `bash setup.sh`.

## Which tools

| The video | Build with | Read |
|---|---|---|
| Property or product showcase | HyperFrames + a Three.js scene; Rapier when things fall, stack or break; the owner's photos when there are any | `references/3d.md` |
| Narrated explainer | Voiceover first, then HyperFrames visuals timed to it; or one Lemo style for a strong look | `references/voice-captions.md`, `references/lemo.md` |
| Data story | HyperFrames; Lemo `dataviz`, `iso-infographic`, `data-physical` | `/hyperframes` → `types/data.md` |
| Map story | HyperFrames + d3-geo; Lemo `map-explainer`, `transit-map`, `satellite-briefing` | `references/maps.md` |
| Edit of the owner's footage | Transcribe, cut with ffmpeg, titles and captions in HyperFrames | `references/footage.md` |
| Pixel or retro accents | PixelFX sprite sheets | `/pixelfx` (library in `vendor/pixelfx`) |

Always read `/hyperframes` for the render contract. Use one Lemo style per film; don't mix styles.

## Style and taste

- Read `MOTION.md` at the repo root first if it exists: it is the owner's style file. `/brand-intake` writes one; `/reverse-any-video` studies a clip in `references/`.
- `references/` holds reels and screenshots to learn from, `icons/` the owner's icons, `final/` numbered finished versions (never overwrite one).
- Motion recipes: `/motion-effects`, `/motion-design`, `/gsap-*`, `/vox-explainer`. Look: `/frontend-design`.
- One sound per move: pop = lands, whoosh = slides, tick = counts, click = cursor.
- `/sound-effects`, `/music` and `/text-to-speech` are ElevenLabs: they need the owner's key and may cost money. Ask first; the free voice is `tools/say.py`.

## Defaults

- 1080×1920, 30 fps, H.264 + AAC. 15–30 s unless asked; explainers up to 60 s.
- Frame 0 is the cover: the subject and the hook line already on screen.
- Words stay inside x 120–888, y 320–1248 (780 wide above y 840). Reels covers the rest.
- One idea on screen at a time; text at least 40 px. The film must make sense with the sound off.
- Any speech gets captions, in the language spoken.
- Hindi text: Mukta or Poppins (`@fontsource/mukta`, `@fontsource/poppins`, files with `devanagari` in the name), copied to the project's `assets/fonts/`. Never animate Devanagari letter by letter: split by word. No negative letter spacing.
- Music: only a track the owner gives, or none. Say so; Reels can add a trending track when posting. Sound effects: `.claude/skills/media-use/audio/assets/sfx/`.
- Never invent facts about a real property, product or statistic. Ask, or mark placeholders plainly in the reply.

## Loop

1. If the brief lacks them, ask once, together: the facts, the language, footage or photos, the call to action.
2. `projects/<name>/` with the text as HyperFrames variables, so it is easy to change.
3. Voiceover before visuals when there is narration: it is the clock.
4. `npx hyperframes check --json`, then `snapshot --at ...` and look at the frames. Look for clipped words, text over busy areas, empty frames.
5. Render `--quality draft` while iterating and `high` once at the end. Three.js scenes take about 2 s a frame without a graphics card (10 minutes for 10 s): render in the background and say so.
6. `bash tools/finish.sh <name>` renders and masters in one go (−14 LUFS, smaller file): post `renders/<name>.mp4`. Then look at frames of the finished file, measure its loudness (about −16 to −14 LUFS), then send it. Audio can be measured, not heard: say that.
