# Lemo Opuscar styles

The library is `vendor/lemo-opuscar` (`LIB` in its guides). Style list: `styles/README.md`. For a chosen style read its `STYLE.md`, then `AGENTS.md`, `DIRECTOR.md` and `TECHNIQUE.md`.

- Films go in `projects/<name>/`. Run its tools from the library with the project's absolute path: `cd vendor/lemo-opuscar && node core/render/still.mjs <abs project> 1.5 3`.
- Always pass `--size 1080x1920`, and `--fps 30` to `core/render/video.mjs`. The page sets `window.READY = true` (not a promise), `window.DUR` in seconds and `window.render(t)`.
- Python and the English voice model are shared with this repo. Use `tools/say.py` for voiceover, Hindi included. Do not run its `setup.sh deps`: that tries to download another browser.
- Its narration checker needs a speech model from huggingface.co: use `tools/transcribe.py`.
- It asks for ffmpeg 7+; 6.x misreports length in `core/render/mux.sh`, which then rejects a good file. There, mix with plain ffmpeg instead: `-af loudnorm=I=-14:TP=-1.5`, `-shortest`.
- Good for this owner: `map-explainer`, `dataviz`, `iso-infographic`, `transit-map`, `blueprint`, `white-model`, `glass-product`, `teardown`, `tilt-shift`, `isometric-picture-book`, `flat-space-explainer`, `whiteboard`.
- Styles marked ✦ need a paid or signed-in image generator: avoid unless asked.
- Films made with it are the owner's, commercial ones included. Its guides are CC BY-NC: never commit them to this repo or resell them.
