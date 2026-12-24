#!/usr/bin/env python3
"""lib/cues.js and index.html from assets/vo.json. FROM and TO pick a stretch of the narration, for a test."""
import json, pathlib, sys
H = pathlib.Path(__file__).parent; V = json.loads((H/"assets/vo.json").read_text())
FIRST, LAST, LEAD, TAIL = 6, 9, .45, 1.0   # sentences in this cut
T0 = V[FIRST]["start"] - LEAD; r = lambda x: round(x, 3)
C = [r(v["start"]-T0) for v in V]; E = [r(v["end"]-T0) for v in V]; DUR = r(E[LAST]+TAIL)
D = {"18": 6, "30": 5, "75": 9, "2010": 8, "2026": 12, "1,200": 11, "5,300": 18}; words = []
for i in range(FIRST, LAST+1):
    ws = V[i]["text"].split(); wt = [D.get(w, len(w.strip(".,?!"))) + 1.6 + (3 if w[-1] == "," else 0) for w in ws]; t = C[i]; k = (E[i]-t)/sum(wt)
    for w, x in zip(ws, wt): words.append({"w": w, "s": r(t), "e": r(t+x*k), "l": i}); t += x*k
(H/"lib/cues.js").write_text(f"export const C={json.dumps(C)}, E={json.dumps(E)}, DUR={DUR}, WORDS={json.dumps(words, ensure_ascii=False)};\n")
at = lambda i, w: next(x["s"] for x in words if x["l"] == i and x["w"].startswith(w))
S = [("click-soft", C[6]+.1, .3, .36), ("click-soft", C[7]+.05, .26, .36), ("click-soft", at(7, "1,200"), .3, .36), ("whoosh-cinematic", C[8]-.25, .2, 2.4), ("click-soft", at(9, "18"), .22, .36)]
au = "\n".join(f'  <audio id="sfx-{i}" src="assets/sfx/{n}.mp3" data-start="{r(t)}" data-duration="{d}" data-media-start="0" data-volume="{v}" data-track-index="{3+i}"></audio>' for i, (n, t, v, d) in enumerate(S))
(H/"index.html").write_text(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>The Second World Trade Center, architect's model</title>
<script src="lib/gsap.min.js"></script>
<script type="importmap">{{"imports":{{"three":"./lib/three.module.js"}}}}</script>
<style>
@font-face{{font-family:"Newsreader";font-weight:300;src:url("assets/fonts/newsreader-latin-300-normal.woff2") format("woff2")}}
@font-face{{font-family:"Newsreader";font-weight:400;src:url("assets/fonts/newsreader-latin-400-normal.woff2") format("woff2")}}
@font-face{{font-family:"Hanken Grotesk";font-weight:500;src:url("assets/fonts/hanken-grotesk-latin-500-normal.woff2") format("woff2")}}
*{{margin:0;box-sizing:border-box}}body{{width:1080px;height:1920px;overflow:hidden;background:#dfe5e6}}
#root{{position:relative;width:1080px;height:1920px;overflow:hidden}}#film{{position:absolute;inset:0;width:1080px;height:1920px}}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1080" data-height="1920">
  <canvas id="film" width="1080" height="1920"></canvas>
  <audio id="vo" src="assets/vo.wav" data-start="0" data-duration="{r(E[LAST]+.12)}" data-media-start="{r(T0)}" data-volume="1" data-track-index="2"></audio>
{au}
</div>
<script>window.__timelines=window.__timelines||{{}};window.__timelines["main"]=gsap.timeline({{paused:true}}).to({{}},{{duration:{DUR}}});</script>
<script type="module" src="lib/film.js"></script>
</body></html>
''')
print(DUR, C[FIRST:LAST+1], E[FIRST:LAST+1])
