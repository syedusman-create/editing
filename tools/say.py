#!/usr/bin/env python3
"""Free offline voiceover, English or Hindi, with timings for captions.

  .venv/bin/python tools/say.py script.txt -o projects/x/assets/vo.wav --voice heart
  .venv/bin/python tools/say.py --text "नमस्ते।" -o vo.wav --voice alpha

The script is split into sentences (or by line); a blank line makes a longer pause.
Writes vo.wav and vo.json: [{"start","end","text"}], measured from the audio, not estimated.
"""
import argparse, json, pathlib, re, sys
import numpy as np, soundfile as sf

VOICES = {  # short name: (kokoro voice, language)
    "heart": ("af_heart", "en-us"), "bella": ("af_bella", "en-us"), "michael": ("am_michael", "en-us"), "fenrir": ("am_fenrir", "en-us"),
    "emma": ("bf_emma", "en-gb"), "george": ("bm_george", "en-gb"),
    "alpha": ("hf_alpha", "hi"), "beta": ("hf_beta", "hi"), "omega": ("hm_omega", "hi"), "psi": ("hm_psi", "hi"),
}
M = pathlib.Path(__file__).resolve().parent.parent / "models"
ST = M / "sherpa-onnx-supertonic-3-tts-int8-2026-05-11"
SUPER = [f"s{i}" for i in range(10)]  # Supertonic 3: ten voices, each speaks English and Hindi

def supertonic(sid, lang, speed, steps):
    import sherpa_onnx as so
    f = lambda n: str(ST / n)
    m = so.OfflineTtsSupertonicModelConfig(duration_predictor=f("duration_predictor.int8.onnx"), text_encoder=f("text_encoder.int8.onnx"),
        vector_estimator=f("vector_estimator.int8.onnx"), vocoder=f("vocoder.int8.onnx"), tts_json=f("tts.json"),
        unicode_indexer=f("unicode_indexer.bin"), voice_style=f("voice.bin"))
    t = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=m, num_threads=4)))
    g = so.GenerationConfig(); g.sid, g.speed, g.num_steps, g.extra = sid, speed, steps, {"lang": lang}
    def say(text):
        a = t.generate(text, g); return np.array(a.samples, np.float32), a.sample_rate
    return say

def kokoro(voice, lang, speed):
    from kokoro_onnx import Kokoro
    k = Kokoro(str(M / "kokoro-v1.0.onnx"), str(M / "voices-v1.0.bin"))
    return lambda text: k.create(text, voice=voice, speed=speed, lang=lang)

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("script", nargs="?"); p.add_argument("--text"); p.add_argument("-o", "--out", default="vo.wav")
    p.add_argument("--voice", default="heart", choices=[*VOICES, *SUPER]); p.add_argument("--speed", type=float, default=1.0)
    p.add_argument("--steps", type=int, default=16, help="Supertonic quality steps")
    p.add_argument("--gap", type=float, default=0.28, help="seconds between sentences"); p.add_argument("--para", type=float, default=0.7, help="seconds at a blank line")
    p.add_argument("--respell", action="append", default=[], metavar="WORD=SOUND", help="say WORD as SOUND; vo.json keeps WORD for captions")
    a = p.parse_args()
    text = a.text or (pathlib.Path(a.script).read_text(encoding="utf-8") if a.script else sys.exit("give a script file or --text"))
    hindi = bool(re.search(r"[\u0900-\u097F]", text))
    if a.voice in SUPER: voice, lang = a.voice, "hi" if hindi else "en"
    else: voice, lang = VOICES[a.voice]
    if hindi != (lang == "hi"): print(f"warning: {'Hindi' if hindi else 'non-Hindi'} text with the {lang} voice '{a.voice}'", file=sys.stderr)
    speak = supertonic(int(voice[1:]), lang, a.speed, a.steps) if a.voice in SUPER else kokoro(voice, lang, a.speed)
    out, lines, t, sr = [], [], 0.0, 24000
    for para in re.split(r"\n\s*\n", text.strip()):
        for s in [s.strip() for s in re.split(r"(?<=[.!?।])\s+|\n", para) if s.strip()]:
            say = s
            for r in a.respell: say = say.replace(*r.split("=", 1))
            w, sr = speak(say)
            loud = np.flatnonzero(np.abs(w) > 0.01)  # trim the model's own silence so pauses are ours
            if len(loud): w = w[max(0, loud[0] - sr // 50): loud[-1] + sr // 12]
            d = len(w) / sr; lines.append({"start": round(t, 3), "end": round(t + d, 3), "text": s})
            out += [w, np.zeros(int(sr * a.gap), np.float32)]; t += d + int(sr * a.gap) / sr
        out.append(np.zeros(int(sr * (a.para - a.gap)), np.float32)); t += int(sr * (a.para - a.gap)) / sr
    w = np.concatenate(out)[: int(lines[-1]["end"] * sr) + sr // 5]; w *= 0.89 / max(1e-6, np.abs(w).max())
    o = pathlib.Path(a.out); o.parent.mkdir(parents=True, exist_ok=True); sf.write(o, w, sr)
    o.with_suffix(".json").write_text(json.dumps(lines, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{o}  {len(w)/sr:.1f}s, {len(lines)} lines, voice {voice}")

main()
