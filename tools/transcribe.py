#!/usr/bin/env python3
"""Free offline speech to text for footage, English or Hindi. Writes <out>.json and <out>.srt.

  .venv/bin/python tools/transcribe.py footage/clip.mp4 --lang hi -o projects/x/captions

Phrase starts and ends come from the voice detector (real). Word times inside a phrase are
spread by length (estimated): good for phrase captions, check them before word-by-word ones.
"""
import argparse, json, pathlib, subprocess
import numpy as np, sherpa_onnx

M = pathlib.Path(__file__).resolve().parent.parent / "models"; W = M / "sherpa-onnx-whisper-turbo"; SR = 16000

def ts(x): ms = round(x * 1000); return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("media"); p.add_argument("--lang", choices=["en", "hi"], required=True); p.add_argument("-o", "--out")
    p.add_argument("--max", type=float, default=8, help="longest phrase in seconds"); a = p.parse_args()
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.media, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], check=True, capture_output=True).stdout
    x = np.frombuffer(raw, np.float32)
    r = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=str(W/"turbo-encoder.int8.onnx"), decoder=str(W/"turbo-decoder.int8.onnx"),
        tokens=str(W/"turbo-tokens.txt"), language=a.lang, num_threads=4)
    c = sherpa_onnx.VadModelConfig(); c.silero_vad.model = str(M/"silero_vad.onnx"); c.silero_vad.min_silence_duration = .25
    c.silero_vad.max_speech_duration = a.max; c.sample_rate = SR
    v = sherpa_onnx.VoiceActivityDetector(c, buffer_size_in_seconds=max(60, len(x)/SR + 5)); n = c.silero_vad.window_size
    for i in range(0, len(x) - n + 1, n): v.accept_waveform(x[i:i+n])
    v.flush(); segs = []
    while not v.empty():
        s = v.front; w = np.array(s.samples, np.float32); st = r.create_stream()
        st.set_option("max_tokens_per_second", "40")  # Hindi needs several tokens a letter; the default cuts it short
        st.accept_waveform(SR, w); r.decode_stream(st)
        t = st.result.text.strip(); b, e = s.start/SR, (s.start+len(w))/SR; v.pop()
        if not t: continue
        words = t.split(); tot = sum(len(q)+1 for q in words); at = b; ws = []
        for q in words: d = (e-b)*(len(q)+1)/tot; ws.append({"start": round(at, 2), "end": round(at+d, 2), "word": q}); at += d
        segs.append({"start": round(b, 2), "end": round(e, 2), "text": t, "words": ws})
    o = a.out or str(pathlib.Path(a.media).with_suffix("")); pathlib.Path(o).parent.mkdir(parents=True, exist_ok=True)
    pathlib.Path(o+".json").write_text(json.dumps(segs, ensure_ascii=False, indent=1), encoding="utf-8")
    pathlib.Path(o+".srt").write_text("\n".join(f"{i+1}\n{ts(s['start'])} --> {ts(s['end'])}\n{s['text']}\n" for i, s in enumerate(segs)), encoding="utf-8")
    for s in segs: print(f"{s['start']:6.2f}-{s['end']:6.2f}  {s['text']}")

main()
