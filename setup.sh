#!/usr/bin/env bash
# Installs everything the studio needs. Safe to run again: finished steps are skipped.
#   bash setup.sh           install
#   bash setup.sh --check   only report what is there
set -euo pipefail
cd "$(dirname "$0")"
export HYPERFRAMES_NO_TELEMETRY=1
KOKORO=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
ASR=https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models
W=models/sherpa-onnx-whisper-turbo
ST=sherpa-onnx-supertonic-3-tts-int8-2026-05-11
TTS=https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models
get() { [ -s "$2" ] || { curl -fsSL --retry 3 -o "$2.part" "$1" && mv "$2.part" "$2"; }; }

if [ "${1:-}" != --check ]; then
  mkdir -p models vendor
  pids=()
  { [ -d node_modules/hyperframes ] || npm ci --silent --no-audit --no-fund; } & pids+=($!)
  { [ -x .venv/bin/python ] || python3 -m venv .venv
    .venv/bin/python -c "import kokoro_onnx, sherpa_onnx, soxr, scipy, PIL, fontTools" 2>/dev/null ||
      .venv/bin/python -m pip install -q --disable-pip-version-check -r requirements.txt; } & pids+=($!)
  { [ -d vendor/pixelfx ] || git clone -q --depth 1 https://github.com/patch-gg/pixelfx vendor/pixelfx; } & pids+=($!)
  { L=vendor/lemo-opuscar
    [ -d $L/core ] || { git clone -q --depth 1 --filter=blob:none --sparse https://github.com/lemomo-ai/lemo-opuscar $L
      git -C $L sparse-checkout set --no-cone '/*' '!/styles/*/demo/' '!/styleboard/' '!/docs/readme/' '!/docs/cover.jpg' '!/styles/*/poster.jpg'; }
    [ -d $L/node_modules/playwright-core ] || (cd $L && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --silent --no-audit --no-fund); } & pids+=($!)
  get $KOKORO/kokoro-v1.0.onnx models/kokoro-v1.0.onnx & pids+=($!)
  get $KOKORO/voices-v1.0.bin models/voices-v1.0.bin & pids+=($!)
  get $ASR/silero_vad.onnx models/silero_vad.onnx & pids+=($!)
  { [ -s $W/turbo-encoder.int8.onnx ] || curl -fsSL --retry 3 $ASR/sherpa-onnx-whisper-turbo.tar.bz2 | tar xj -C models; } & pids+=($!)
  { [ -s models/$ST/vocoder.int8.onnx ] || curl -fsSL --retry 3 $TTS/$ST.tar.bz2 | tar xj -C models; } & pids+=($!)
  for p in "${pids[@]}"; do wait "$p"; done
  # Lemo shares the studio's Python and voice model
  ln -sfn ../../.venv vendor/lemo-opuscar/.venv
  ln -sf ../../../../models/kokoro-v1.0.onnx ../../../../models/voices-v1.0.bin vendor/lemo-opuscar/core/tts/
fi

bad=0; ok() { if eval "$2" >/dev/null 2>&1; then echo "  ok       $1"; else echo "  MISSING  $1"; bad=1; fi; }
ok "ffmpeg"                         "command -v ffmpeg"
ok "HyperFrames"                    "[ -d node_modules/hyperframes ]"
ok "Three.js + Rapier physics"      "[ -d node_modules/three ] && [ -d node_modules/@dimforge/rapier3d-compat ]"
ok "Maps (d3-geo, world-atlas)"     "[ -d node_modules/d3-geo ] && [ -d node_modules/world-atlas ]"
ok "Lemo Opuscar styles"            "[ -f vendor/lemo-opuscar/styles/README.md ]"
ok "PixelFX"                        "[ -f vendor/pixelfx/tools/render.mjs ]"
ok "Text to speech (Kokoro)"        "[ -s models/kokoro-v1.0.onnx ] && .venv/bin/python -c 'import kokoro_onnx'"
ok "Text to speech (Supertonic 3)" "[ -s models/$ST/vocoder.int8.onnx ]"
ok "Speech to text (Whisper turbo)" "[ -s $W/turbo-encoder.int8.onnx ] && .venv/bin/python -c 'import sherpa_onnx'"
exit $bad
