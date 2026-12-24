#!/usr/bin/env python3
"""Turns assets/vo.json into lib/cues.js and index.html (captions, headlines, sound). Run after any new voiceover."""
import json, pathlib, re, html
P = pathlib.Path(__file__).parent; OFF = 0.3
L = [(round(l["start"]+OFF, 3), round(l["end"]+OFF, 3), l["text"]) for l in json.loads((P/"assets/vo.json").read_text())]
(P/"lib/cues.js").write_text("window.CUES=" + json.dumps([[a, b] for a, b, _ in L]) + ";\n")
C = lambda i: L[i][0]; E = lambda i: L[i][1]; END = round(E(29) + 1.9, 2)
cap = []
for n, (a, b, t) in enumerate(L):
    ws = t.split(); groups, cur = [], []
    for i, w in enumerate(ws):
        cur.append(w); left = len(ws) - i - 1
        if (len(cur) >= 2 and re.search(r"[,.?]$", w)) or (len(" ".join(cur)) >= 17 and left != 1) or len(cur) == 5: groups.append(" ".join(cur)); cur = []
    if cur: groups.append(" ".join(cur))
    tot = sum(len(x)+1 for x in groups); at = a
    for i, x in enumerate(groups):
        d = (b-a)*(len(x)+1)/tot; end = at + d
        if i == len(groups)-1: end = min(end + .2, L[n+1][0]-.02 if n+1 < len(L) else END - .4)
        cap.append((at, end, x)); at += d
caps = "\n".join(f'    <div id="cap-{i}" class="clip cap" data-start="{a:.3f}" data-duration="{b-a-.001:.3f}" data-track-index="2"><span>{html.escape(x, quote=False)}</span></div>' for i, (a, b, x) in enumerate(cap))
heads = [("hook", 0, C(3)-.35, "Two smart men.<br>One dead lake.", 92), ("pick", C(4)+.1, C(5)-.05, "Small net,<br>or big net?", 92), ("dilemma", C(21)-.05, E(21)+.3, "The Prisoner’s<br>Dilemma", 104),
         ("escape", C(22)+.55, C(23)+.9, "How do you<br>escape it?", 104), ("axelrod", C(23)+1.0, C(23)+2.55, "Robert Axelrod,<br>around 1980", 84), ("tft", C(24)+1.15, C(26)-.3, "Tit for Tat", 128), ("kind", C(26), C(27)-.05, "1. Start kind", 92), ("copy", C(27), C(28)-.4, "2. Then copy them", 84), ("tomorrow", C(28)+.6, C(29)-.1, "Tomorrow<br>changes the game.", 84), ("boat", C(29)+.1, END, "Who’s in your<br>other boat?", 104)]
hs = "\n".join(f'  <div id="{i}" class="clip head{" dark" if i in ("tomorrow","boat") else ""}" data-start="{a:.3f}" data-duration="{b-a:.3f}" data-track-index="1" data-track-kind="graphics" style="font-size:{z}px"><span id="{i}-t">{x}</span></div>' for i, a, b, x, z in heads)
tw = "\n".join(f'tl.fromTo("#{i}-t",{{opacity:0,scale:1.12}},{{opacity:1,scale:1,duration:.22,ease:"power3.out"}},{a:.3f});' for i, a, *_ in heads if i != "hook")
S = [("whoosh", .35, .3), ("impact-bass-1", 2.9, .45), ("whoosh", C(3)-.3, .28), ("pop", C(6)-.05, .3), ("whoosh", C(7)+.4, .25), ("pop", C(7)+2.05, .3), ("impact-bass-1", C(10)+.7, .4), ("whoosh", C(12)-.4, .3), ("click-soft", C(14)+.1, .4), ("click-soft", C(16)+.1, .4), ("pop", C(17), .3), ("pop", C(18)+2, .3), ("impact-bass-1", C(20)+.2, .55), ("whoosh", E(21)+.35, .28), ("pop", C(24)+1.15, .3)] + [("click-soft", C(27)+i*(E(27)-C(27)-.3)/4, .35) for i in range(4)] + [("whoosh", C(28)-.3, .28), ("pop", C(29)+.8, .35)]
D = {"whoosh": .57, "impact-bass-1": 1.9, "pop": .55, "click-soft": .36}
au = "\n".join(f'  <audio id="sfx-{i}" src="assets/sfx/{f}.mp3" data-start="{t:.3f}" data-duration="{D[f]}" data-volume="{v}" data-track-index="{4+i%2}"></audio>' for i, (f, t, v) in enumerate(S))
(P/"index.html").write_text(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Two Fishermen</title>
<script src="lib/gsap.min.js"></script><script src="lib/cues.js"></script>
<style>
@font-face{{font-family:"Yatra One";font-weight:400;src:url("assets/fonts/yatra-one-latin-400-normal.woff2") format("woff2")}}
@font-face{{font-family:"Mukta";font-weight:700;src:url("assets/fonts/mukta-latin-700-normal.woff2") format("woff2")}}
*{{margin:0;box-sizing:border-box}}body{{width:1080px;height:1920px;overflow:hidden;background:#201d4d}}
#root{{position:relative;width:1080px;height:1920px;overflow:hidden}}#stage{{position:absolute;inset:0;z-index:0}}
.head{{position:absolute;left:120px;top:322px;width:780px;z-index:2;font-family:"Yatra One";line-height:1.12;color:#f8ecd2}}.head.dark{{color:#17152f}}.head span{{display:inline-block;white-space:nowrap;transform-origin:0 50%}}
#captions{{position:absolute;inset:0;z-index:3}}.cap{{position:absolute;left:120px;top:1150px;width:768px;text-align:center;font:700 58px/1.2 "Mukta"}}.cap span{{display:inline-block;background:#17152f;color:#f8ecd2;padding:6px 24px 2px;white-space:nowrap}}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="1080" data-height="1920">
  <canvas id="stage" width="1080" height="1920"></canvas>
{hs}
  <div id="captions" data-track-kind="captions">
{caps}
  </div>
  <audio id="vo" src="assets/vo.wav" data-start="{OFF}" data-duration="{E(29)-OFF+.1:.2f}" data-volume="1" data-track-index="3"></audio>
{au}
</div>
<script>
window.__timelines=window.__timelines||{{}};const tl=gsap.timeline({{paused:true}});
{tw}
window.__timelines["main"]=tl;
</script>
<script src="lib/film.js"></script>
</body></html>
''')
print("length", END, "captions", len(cap), "longest", max((x for *_, x in cap), key=len))
