#!/usr/bin/env python3
"""Turns assets/vo.json into lib/cues.js and index.html. Run again after changing the voiceover or the sounds."""
import json, pathlib
H = pathlib.Path(__file__).parent; V = json.loads((H/"assets/vo.json").read_text()); OFF = .15
C = lambda i: round(V[i]["start"] + OFF, 3)
E = lambda i: round(V[i]["end"] + OFF, 3)
DUR = round(E(len(V)-1) + 1.3, 2)
words = []
for i, l in enumerate(V):  # words share the sentence by length: close enough for a highlight
    ws = l["text"].split(); D = {"18": 6, "30": 5, "75": 9, "2010": 8, "2026": 12, "1,200": 11, "5,300": 18}
    wt = [D.get(w, len(w.strip(".,?!"))) + 1.6 + (3 if w[-1] in "," else 0) for w in ws]; t = C(i); k = (E(i) - t) / sum(wt)
    for w, x in zip(ws, wt): words.append({"w": w, "s": round(t, 3), "e": round(t + x*k, 3), "l": i}); t += x*k
at = lambda i, w: next(x["s"] for x in words if x["l"] == i and x["w"].startswith(w))
json_ = lambda x: json.dumps(x, ensure_ascii=False)
(H/"lib/cues.js").write_text(f"export const C={json_([C(i) for i in range(len(V))])}, E={json_([E(i) for i in range(len(V))])}, DUR={DUR}, WORDS={json_(words)};\n")
S = [("whoosh", .1, .3), ("pop", at(1,"75"), .35), ("whoosh", C(2)-.15, .35), ("impact-bass-1", at(2,"good"), .4), ("whoosh", C(3)-.2, .4),
     ("pop", C(4)+.1, .4), ("pop", C(5)+.35, .4), ("pop", C(6)+.35, .4), ("pop", C(7)+.1, .35), ("pop", at(7,"lake"), .35), ("pop", at(7,"1,200"), .4),
     ("whoosh", C(8)-.1, .45), ("impact-bass-1", at(8,"moved"), .4), ("whoosh-cinematic", C(9), .3), ("pop", at(9,"18"), .35), ("riser", C(10)-.35, .3), ("impact-bass-2", at(10,"5,300")+.5, .4),
     ("whoosh", C(11)-.2, .4), ("impact-bass-1", at(11,"twist"), .4), ("pop", at(12,"new"), .4), ("pop", at(13,"new"), .4), ("whoosh", C(14)-.2, .35),
     ("whoosh", C(15)-.2, .4), *[("pop", C(i), .45) for i in range(16, 20)], ("whoosh", C(20)-.15, .3), ("pop", at(21,"around"), .35), ("pop", C(22)+.1, .35)]
L = {"whoosh": .57, "pop": .55, "impact-bass-1": 2.1, "impact-bass-2": 2.1, "whoosh-cinematic": 2.4, "riser": 1.5}
ends, au = [], []
for i, (n, t, v) in enumerate(sorted(S, key=lambda s: s[1])):
    t = max(0, round(t, 3)); d = min(L[n], round(DUR - t, 3)); k = next((k for k, e in enumerate(ends) if e <= t), len(ends))
    if k == len(ends): ends.append(0)
    ends[k] = t + d
    au.append(f'  <audio id="sfx-{i}" src="assets/sfx/{n}.mp3" data-start="{t}" data-duration="{d}" data-media-start="0" data-volume="{v}" data-track-index="{3+k}"></audio>')
nl = "\n"
(H/"index.html").write_text(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>The Second World Trade Center</title>
<script src="lib/gsap.min.js"></script>
<script type="importmap">{{"imports":{{"three":"./lib/three.module.js"}}}}</script>
<style>
@font-face{{font-family:"Lilita One";src:url("assets/fonts/lilita-one-latin-400-normal.woff2") format("woff2")}}
@font-face{{font-family:"Archivo";font-weight:800;src:url("assets/fonts/archivo-latin-800-normal.woff2") format("woff2")}}
@font-face{{font-family:"Archivo";font-weight:600;src:url("assets/fonts/archivo-latin-600-normal.woff2") format("woff2")}}
*{{margin:0;box-sizing:border-box}}body{{width:1080px;height:1920px;overflow:hidden;background:#cfdde4}}
#root{{position:relative;width:1080px;height:1920px;overflow:hidden}}#film{{position:absolute;inset:0;width:1080px;height:1920px}}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1080" data-height="1920">
  <canvas id="film" width="1080" height="1920"></canvas>
  <audio id="vo" src="assets/vo.wav" data-start="{OFF}" data-duration="{round(V[-1]["end"]+.15,3)}" data-media-start="0" data-volume="1" data-track-index="2"></audio>
{nl.join(au)}
</div>
<script>window.__timelines=window.__timelines||{{}};window.__timelines["main"]=gsap.timeline({{paused:true}}).to({{}},{{duration:{DUR}}});</script>
<script type="module" src="lib/film.js"></script>
</body></html>
''')
print(f"{DUR}s, {len(words)} words"); print({i: C(i) for i in range(len(V))})
