// Two Fishermen: the whole picture is a pure function of t. Cue times come from the voiceover (lib/cues.js).
const W = 1080, H = 1920, cv = document.getElementById("stage"), g = cv.getContext("2d");
const c = window.CUES, C = (i) => c[i][0], E = (i) => c[i][1];
const INK = "#17152f", CREAM = "#f8ecd2", RED = "#e04a2c", GOLD = "#f3a81f", TEAL = "#14787c", DEEP = "#0d4f5c", SKIN = "#b9703f", WOOD = "#8a4a26";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const ss = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const pop = (a, t, d = .35) => { const x = clamp((t - a) / d); return x <= 0 ? 0 : 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); };
const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const hex = (h) => h[0] !== "#" ? h.match(/\d+/g).map(Number) : [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lerpC = (a, b, k) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], k))).join()})`; };

// ---- printing: flat colour slightly off its ink line, like an old matchbox label
function ink(path, fill, lw = 6, off = 5) {
  if (fill) { g.save(); g.translate(off, off * .7); g.beginPath(); path(); g.fillStyle = fill; g.fill(); g.restore(); }
  if (lw) { g.beginPath(); path(); g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = g.lineCap = "round"; g.stroke(); }
}
const line = (pts, col = INK, lw = 6) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = g.lineJoin = "round"; g.stroke(); };
const disc = (x, y, r, f, lw = 0) => ink(() => g.arc(x, y, r, 0, 7), f, lw, lw ? 4 : 0);
function txt(s, x, y, size, col, al = "center", font = "Yatra One") { g.font = `${font === "Mukta" ? 700 : 400} ${size}px "${font}"`; g.textAlign = al; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, x, y); }
const at = (x, y, s, r, f) => { if (s === 0) return; g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); f(); g.restore(); };
const grain = document.createElement("canvas"); grain.width = 540; grain.height = 960;
{ const q = grain.getContext("2d"); for (let i = 0; i < 15000; i++) { q.fillStyle = hash(i) > .45 ? `rgba(23,21,47,${.05 + hash(i + .5) * .09})` : `rgba(248,236,210,${.05 + hash(i + .7) * .12})`; const r = .6 + hash(i + .2) * 1.3; q.fillRect(hash(i + .3) * 540, hash(i + .9) * 960, r, r); } }

// ---- props
function basket(x, y, s = 1, r = 0) { at(x, y, s, r, () => {
  for (const [a, b, q] of [[-16, -24, -.5], [4, -30, .1], [20, -22, .6]]) at(a, b, .34, q - 1.2, () => fishShape(CREAM));
  ink(() => { g.moveTo(-40, -14); g.lineTo(40, -14); g.lineTo(29, 26); g.lineTo(-29, 26); g.closePath(); }, GOLD, 5, 3);
  line([[-36, 0], [36, 0]], INK, 3); line([[-32, 13], [32, 13]], INK, 3); for (const a of [-18, 0, 18]) line([[a, -13], [a * .8, 25]], INK, 3); }); }
function fishShape(col) { ink(() => { g.moveTo(-46, 0); g.quadraticCurveTo(-6, -36, 40, 0); g.quadraticCurveTo(-6, 36, -46, 0); g.moveTo(-40, 0); g.lineTo(-74, -24); g.lineTo(-64, 0); g.lineTo(-74, 24); g.closePath(); }, col, 5, 4); disc(22, -5, 5, INK); line([[4, -14], [-3, 0], [4, 14]], INK, 4); }
function bones(x, y, r, s) { at(x, y, s, r, () => { line([[-50, 0], [28, 0]], CREAM, 7); for (const a of [-34, -16, 2]) line([[a - 6, -17], [a, 0], [a - 6, 17]], CREAM, 6); line([[-68, -18], [-50, 0], [-68, 18]], CREAM, 7); disc(38, 0, 17, CREAM); disc(42, -4, 5, INK); }); }
function netBag(x, y, r, fill = "rgba(248,236,210,.18)") { // hoop at (x,y), bag hangs below
  const p = () => { g.moveTo(x - r, y); g.bezierCurveTo(x - r * .95, y + r * 1.5, x - r * .3, y + r * 1.9, x, y + r * 1.9); g.bezierCurveTo(x + r * .3, y + r * 1.9, x + r * .95, y + r * 1.5, x + r, y); g.closePath(); };
  g.save(); g.beginPath(); p(); g.fillStyle = fill; g.fill(); g.clip(); g.strokeStyle = CREAM; g.lineWidth = 3; const st = Math.max(22, r / 4.5);
  for (let a = -r * 3; a < r * 3; a += st) { g.beginPath(); g.moveTo(x + a, y - 10); g.lineTo(x + a + r * 2, y + r * 2); g.moveTo(x + a, y - 10); g.lineTo(x + a - r * 2, y + r * 2); g.stroke(); } g.restore();
  g.beginPath(); p(); g.strokeStyle = CREAM; g.lineWidth = 6; g.stroke(); g.beginPath(); g.ellipse(x, y, r, r * .16, 0, 0, 7); g.strokeStyle = GOLD; g.lineWidth = 9; g.stroke(); }

// who: 0 Arjun (red shirt, turban), 1 Kabir (gold shirt, straw hat). look -1..1, mood -1 sad .. 1 pleased
function man(who, t, o = {}) { const { look = 0, mood = 0, sly = 0, ghost = 0 } = o, blink = (t * .37 + who * .41) % 1 > .965 ? .1 : 1;
  const sh = ghost ? INK : who ? GOLD : RED, sk = ghost ? INK : SKIN, lw = 6;
  ink(() => { g.moveTo(-104, 150); g.bezierCurveTo(-112, 34, -70, 10, -34, 0); g.lineTo(34, 0); g.bezierCurveTo(70, 10, 112, 34, 104, 150); g.closePath(); }, sh, lw);
  if (!ghost) { ink(() => { g.moveTo(-26, -2); g.lineTo(0, 44); g.lineTo(26, -2); }, sk, 5, 2); if (who) for (const a of [-66, 66]) line([[a, 40], [a * 1.1, 145]], INK, 4); else for (const a of [62, 88, 114]) disc(0, a, 5, INK); }
  ink(() => { g.moveTo(-62, -92); g.bezierCurveTo(-66, -10, -36, 22, 0, 22); g.bezierCurveTo(36, 22, 66, -10, 62, -92); g.closePath(); }, sk, lw);
  for (const a of [-1, 1]) ink(() => g.ellipse(a * 66, -62, 11, 17, 0, 0, 7), sk, 5, 1);
  if (!ghost) {
    for (const a of [-1, 1]) { g.save(); g.translate(a * 25, -64); g.scale(1, blink * (1 - sly * .42)); disc(0, 0, 17, CREAM, 4); g.restore(); if (blink === 1) disc(a * 25 + look * 8, -62, 7.5, INK);
      line([[a * 25 - 19, -92 + a * mood * -4 + (a < 0 ? sly * -6 : sly * 7) + (mood < 0 ? -a * 0 : 0)], [a * 25 + 19, -92 + a * mood * 4 - (mood < 0 ? a * mood * -6 : 0) + (a < 0 ? sly * 7 : sly * -6)]], INK, 8); }
    ink(() => { g.moveTo(0, -30); g.bezierCurveTo(-14, -42, -40, -34, -52, -16 - mood * 9); g.bezierCurveTo(-32, -14, -12, -12, 0, -20); g.bezierCurveTo(12, -12, 32, -14, 52, -16 - mood * 9); g.bezierCurveTo(40, -34, 14, -42, 0, -30); }, INK, 2, 0);
    g.beginPath(); g.moveTo(-15, 1); g.quadraticCurveTo(0, 1 + mood * 12, 15, 1); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); }
  if (!who) { ink(() => { g.moveTo(-74, -98); g.bezierCurveTo(-96, -182, -20, -196, 6, -188); g.bezierCurveTo(70, -192, 92, -146, 74, -98); g.quadraticCurveTo(0, -122, -74, -98); }, ghost ? INK : CREAM, lw); if (!ghost) { line([[-70, -112], [30, -186]], INK, 4); line([[-34, -108], [66, -170]], INK, 4); line([[16, -110], [80, -138]], INK, 4); disc(0, -146, 10, RED, 4); } }
  else { ink(() => g.ellipse(0, -104, 122, 21, 0, 0, 7), ghost ? INK : WOOD, lw); ink(() => { g.moveTo(-64, -108); g.quadraticCurveTo(-52, -186, 0, -188); g.quadraticCurveTo(52, -186, 64, -108); g.closePath(); }, ghost ? INK : "#d98b3a", lw); if (!ghost) line([[-61, -124], [61, -124]], RED, 13); }
}
function boat(who) { ink(() => { g.moveTo(-212, -6); g.quadraticCurveTo(-120, 24, 0, 24); g.quadraticCurveTo(120, 24, 212, -6); g.quadraticCurveTo(150, 126, 60, 126); g.lineTo(-60, 126); g.quadraticCurveTo(-150, 126, -212, -6); }, WOOD, 7);
  g.beginPath(); g.moveTo(-186, 30); g.quadraticCurveTo(0, 86, 186, 30); g.strokeStyle = who ? GOLD : RED; g.lineWidth = 17; g.stroke(); g.beginPath(); g.moveTo(-164, 64); g.quadraticCurveTo(0, 114, 164, 64); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  for (const a of [-1, 1]) { disc(a * 146, 26, 13, CREAM, 4); disc(a * 146, 26, 4, INK); } }

// ---- the lake. s: {red, dawn, full, dry, a, k, A:{}, K:{}, na, nk, ...}
const FISH = [...Array(44)].map((_, i) => ({ x: 90 + hash(i) * 900, y: 985 + hash(i + 50) * 830, a: 60 + hash(i + 9) * 150, w: .35 + hash(i + 77) * .5, p: hash(i + 3) * 6.28, s: .5 + hash(i + 21) * .55, c: [RED, GOLD, CREAM, "#ef8d6a"][i % 4], o: hash(i + 5), to: i % 2 }));
function sky(t, s) { const base = lerpC(lerpC("#201d4d", "#c63d25", s.red), "#f6bd4a", s.dawn), ray = lerpC(lerpC("#2c2963", "#e0532f", s.red), "#fbd98c", s.dawn);
  g.fillStyle = base; g.fillRect(0, 0, W, 1100); const sy = s.sunY ?? 690; g.fillStyle = ray; for (let i = 0; i < 20; i += 2) { const a = i / 20 * 6.2832 + t * .035, b = a + .3142; g.beginPath(); g.moveTo(540, sy); g.lineTo(540 + Math.cos(a) * 1700, sy + Math.sin(a) * 1700); g.lineTo(540 + Math.cos(b) * 1700, sy + Math.sin(b) * 1700); g.fill(); }
  disc(540, sy, 128, lerpC(lerpC(CREAM, GOLD, s.red), "#e8542f", s.dawn), 7);
  if (s.red < .5 && s.dawn < .5) { g.globalAlpha = 1 - Math.max(s.red, s.dawn) * 2; for (const [a, b, r] of [[505, sy - 40, 18], [585, sy + 22, 26], [520, sy + 62, 12]]) disc(a, b, r, "#e3d3b0"); for (let i = 0; i < 34; i++) { const x = hash(i + 400) * W, y = hash(i + 500) * 560; if (y < 290 || x > 930 || x < 80) disc(x, y, 2.5 + 2.5 * hash(i + 2), CREAM); } g.globalAlpha = 1; }
  const hill = (y, q, col) => ink(() => { g.moveTo(-20, 1100); for (let x = -20; x <= 1100; x += 28) g.lineTo(x, y - 58 * Math.abs(Math.sin(x * q + y)) - 22 * Math.sin(x * .021 + q * 90)); g.lineTo(1100, 1100); }, col, 6, 0);
  hill(800, .0062, lerpC(lerpC("#3a3a7c", "#8d2a22", s.red), "#e98a4d", s.dawn)); hill(852, .0095, lerpC(lerpC("#1d4a5c", "#5d1e22", s.red), "#2d8a78", s.dawn)); }
const cracks = [...Array(30)].map((_, i) => { let x = hash(i + 800) * W, y = 1090 + hash(i + 820) * 800, a = hash(i + 840) * 6.28; const p = [[x, y]]; for (let k = 0; k < 6; k++) { a += (hash(i * 9 + k) - .5) * 1.5; x += Math.cos(a) * 58; y += Math.sin(a) * 30; p.push([x, y]); } return p; });
function lake(t, s) {
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); lakeIn(t, s); g.restore(); }
function lakeIn(t, s) {
  sky(t, s); const wy = mix(880, 1075, s.dry), bob = (i) => Math.sin(t * 1.5 + i * 2) * 7 * (1 - s.dry);
  ink(() => { g.moveTo(-20, 1050); for (let x = -20; x <= 1100; x += 40) g.lineTo(x, 1048 + 14 * Math.sin(x * .013)); g.lineTo(1100, 1960); g.lineTo(-20, 1960); }, "#c98a52", 7, 0);
  cracks.forEach((p) => line(p, "#7d4526", 6)); [[250, 1390, .3], [820, 1330, -.4], [560, 1560, .1], [180, 1700, -.2], [900, 1740, .5]].forEach(([x, y, r]) => bones(x, y, r, 1.15));
  const pos = [[272, wy - 30 + bob(0), .05 * s.dry - Math.sin(t * 1.1) * .015], [808, wy - 30 + bob(1), -.05 * s.dry + Math.sin(t * 1.3) * .015]], sz = [s.a, s.k], drop = [s.da ?? 1, s.dk ?? 1];
  pos.forEach(([x, y, r], i) => at(x, y, 1, r, () => { at(0, -112, 1.06, 0, () => man(i, t, i ? s.K : s.A)); boat(i); }));
  const alpha = 1 - ss(.6, 1, s.dry);
  if (alpha > 0) { g.save(); g.globalAlpha = alpha; const wave = (o, amp) => { g.moveTo(-20, wy + o); for (let x = -20; x <= 1100; x += 20) g.lineTo(x, wy + o + Math.sin(x * .022 + t * 1.7 + o) * amp); };
    ink(() => { wave(28, 9); g.lineTo(1100, 1960); g.lineTo(-20, 1960); }, lerpC(TEAL, "#1d9384", s.dawn), 6, 0); g.beginPath(); wave(210, 16); g.lineTo(1100, 1960); g.lineTo(-20, 1960); g.fillStyle = lerpC("#0f6470", "#14807a", s.dawn); g.fill(); g.beginPath(); wave(560, 22); g.lineTo(1100, 1960); g.lineTo(-20, 1960); g.fillStyle = lerpC(DEEP, "#0f6a6c", s.dawn); g.fill();
    for (let i = 0; i < 9; i++) { const x = (hash(i + 90) * 1200 + t * 26) % 1200 - 60, y = wy + 66 + (i % 3) * 34; line([[x, y], [x + 22, y - 8], [x + 44, y], [x + 66, y - 8]], CREAM, 4); } g.restore(); }
  // nets
  const N = pos.map(([x, y], i) => { const r = sz[i] === 0 ? 0 : mix(52, 205, sz[i] - .0001 > 1 ? sz[i] - 1 : 0), d = drop[i], nx = x + (i ? 1 : -1) * (sz[i] > 1.5 ? -10 : 40); return { x: nx, y: mix(y + 40, wy + (sz[i] > 1.5 ? 200 : 190), d), r: r * clamp(d * 1.6), top: y }; });
  // fish: number i leaves when the stock falls past its turn, pulled into a net first
  if (alpha > 0) FISH.forEach((f, i) => { const gone = clamp((f.o - s.full) / .1 + (s.full >= 1 ? -9 : .0)); if (gone >= 1) return; const n = s.k > 1.5 && s.a > 1.5 ? N[f.to] : s.a > 1.5 ? N[0] : N[f.to], q = t * f.w + f.p; let x = f.x + Math.sin(q) * f.a, y = f.y + Math.sin(q * 1.7) * 24; const e = gone * gone * (3 - 2 * gone); if (gone > 0 && n) { x = mix(x, n.x, e); y = mix(y, n.y + n.r, e); } if (y < wy + 60) return;
    g.save(); g.globalAlpha = alpha * (1 - ss(.75, 1, gone)); g.translate(x, y); g.scale((Math.cos(q) > 0 ? 1 : -1) * f.s, f.s); fishShape(f.c); g.restore(); });
  N.forEach((n, i) => { if (n.r < 4 || s.dry > .97) return; g.save(); g.globalAlpha = 1 - ss(.7, .97, s.dry); line([[pos[i][0] + (i ? 1 : -1) * 120, n.top - 5], [n.x, n.y]], CREAM, 6); netBag(n.x, n.y, n.r); g.restore(); });
  // tallies over each man's head
  [[s.na, s.ta, 272], [s.nk, s.tk, 808]].forEach(([n, t0, x], i) => { if (n == null || t < t0) return; const y = 360, X = i ? 720 : 285; at(X, y, pop(t0, t), 0, () => { txt(String(n), 0, 0, 170, CREAM); }); if (n === 0) return; const w = Math.min(74, 330 / n); for (let j = 0; j < n; j++) basket(X + (j - (n - 1) / 2) * w, y + 128, .82 * pop(t0 + .08 + j * .07, t), 0); });
}

// ---- the choice, as a table of Arjun's baskets and Kabir's
const CELL = { x: 252, y: 560, w: 306, h: 250, gx: 14, gy: 14 }, PAY = [[[3, 3], [0, 5]], [[5, 0], [1, 1]]];
const cell = (r, k) => [CELL.x + k * (CELL.w + CELL.gx), CELL.y + r * (CELL.h + CELL.gy), CELL.w, CELL.h];
function strike(x, y, t0, t) { const k = clamp((t - t0) / .18); if (k) line([[x - 60, y + 46], [x - 60 + 120 * k, y + 46 - 92 * k]], INK, 13); }
function ring(x, y, t0, t) { const k = clamp((t - t0) / .3); if (k) { g.beginPath(); g.ellipse(x, y, 84, 82, -.2, -1.8, -1.8 + 6.5 * k); g.strokeStyle = INK; g.lineWidth = 12; g.lineCap = "round"; g.stroke(); } }
function table(t) { g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.fillStyle = CREAM; g.fillRect(0, 0, W, H); g.fillStyle = "#f1dfb8"; for (let i = 0; i < 24; i += 2) { const a = i / 24 * 6.2832 + t * .02; g.beginPath(); g.moveTo(540, 830); g.arc(540, 830, 1700, a, a + .262); g.fill(); }
  const kab = ss(C(18), C(18) + .5, t), col = t < C(13) ? -1 : t < C(15) ? 0 : t < C(17) ? 1 : -1;
  txt("KABIR", 565, 372, 62, "#b9720a"); txt("ARJUN", 0, 0, 1, INK);
  [["small", 0], ["big", 1]].forEach(([w, i]) => { const x = cell(0, i)[0] + 153; txt(w, x, 520, 50, INK); at(x, 0, 1, 0, () => iconNet(0, 432, i ? 38 : 22)); });
  [["small", 0], ["big", 1]].forEach(([w, i]) => { const y = cell(i, 0)[1] + 125; txt(w, 178, y + 42, 50, INK); iconNet(178, y - 62, i ? 36 : 22); });
  g.save(); g.translate(92, 812); g.rotate(-Math.PI / 2); txt("ARJUN", 0, 0, 62, RED); g.restore();
  for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) { const [x, y, w, h] = cell(r, k), p = pop(C(12) + .15 + (r * 2 + k) * .12, t, .4); if (!p) continue; const dim = (col >= 0 && col !== k) || (t > C(17) && t < C(18) && r === 0), both = t > C(18) + 1.9;
    g.save(); g.globalAlpha = dim || (both && !(r && k)) ? .28 : 1; at(x + w / 2, y + h / 2, p, 0, () => { ink(() => g.rect(-w / 2, -h / 2, w, h), r && k && both ? RED : col === k ? GOLD : "#fffaf0", 7);
      const wA = r && k && both ? CREAM : RED, wK = r && k && both ? CREAM : "#b9720a"; txt(String(PAY[r][k][0]), mix(0, -70, .999), 8, 150, wA); txt(String(PAY[r][k][1]), 74, 8, 150, wK); line([[0, -78], [0, 78]], INK, 4); });
    g.restore(); }
  // Arjun compares down each column; then the same logic for Kabir across each row
  const A = (r, k) => [cell(r, k)[0] + 83, cell(r, k)[1] + 133], K = (r, k) => [cell(r, k)[0] + 227, cell(r, k)[1] + 133];
  strike(...A(0, 0), C(14) + .55, t); ring(...A(1, 0), C(14) + .1, t); strike(...A(0, 1), C(16) + .55, t); ring(...A(1, 1), C(16) + .1, t);
  strike(...K(0, 0), C(18) + 1.0, t); ring(...K(0, 1), C(18) + .8, t); strike(...K(1, 0), C(18) + 1.4, t); ring(...K(1, 1), C(18) + 1.2, t);
  // the two men below, watching their own numbers
  const go = pop(C(17), t); at(250, 1500, 1.35 * pop(C(12), t, .5), 0, () => man(0, t, { look: t < C(17) ? .6 : 0, sly: ss(C(13), C(13) + .4, t), mood: .8 * ss(C(17), C(17) + .3, t) }));
  at(800, 1500, 1.35 * pop(C(18) - .1, t, .45), 0, () => man(1, t, { look: -.6, sly: 1, mood: .8 * ss(C(18) + 2, C(18) + 2.3, t) }));
  if (go) { at(250, 1790, go, 0, () => { ink(() => g.rect(-120, -58, 240, 116), RED, 7); txt("BIG", 0, 6, 92, CREAM); }); } const g2 = pop(C(18) + 2.0, t); if (g2) at(800, 1790, g2, 0, () => { ink(() => g.rect(-120, -58, 240, 116), GOLD, 7); txt("BIG", 0, 6, 92, INK); }); }
function iconNet(x, y, r) { ink(() => { g.moveTo(x - r, y); g.quadraticCurveTo(x - r * .8, y + r * 1.7, x, y + r * 1.75); g.quadraticCurveTo(x + r * .8, y + r * 1.7, x + r, y); g.closePath(); }, GOLD, 5, 2); g.save(); g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x - r * .8, y + r * 1.7, x, y + r * 1.75); g.quadraticCurveTo(x + r * .8, y + r * 1.7, x + r, y); g.clip(); g.strokeStyle = INK; g.lineWidth = 2.5; for (let a = -r * 2; a < r * 2; a += r / 2.2) { g.beginPath(); g.moveTo(x + a, y); g.lineTo(x + a + r * 1.6, y + r * 1.8); g.moveTo(x + a, y); g.lineTo(x + a - r * 1.6, y + r * 1.8); g.stroke(); } g.restore(); line([[x - r, y], [x + r, y]], INK, 7); line([[x, y], [x, y - r * .8 - 6]], INK, 6); }

// ---- the tournament, printed on the night sky
const COLS = ["#e04a2c", "#f3a81f", "#f8ecd2", "#1d9384", "#ef8d6a"];
function robot(col, t, i, o = {}) { const e = o.happy; line([[0, -94], [0, -126]], CREAM, 7); disc(0, -132, 11, i % 2 ? GOLD : RED, 5); ink(() => g.roundRect(-72, -94, 144, 116, 20), col, 7); ink(() => g.roundRect(-54, 28, 108, 74, 12), col, 7); ink(() => g.roundRect(-52, -72, 104, 70, 12), INK, 0, 0);
  for (const a of [-24, 24]) { if (e) { g.beginPath(); g.arc(a, -36, 12, Math.PI, 0); g.strokeStyle = CREAM; g.lineWidth = 7; g.stroke(); } else if (i % 3 === 0) line([[a - 11, -44], [a + 11, -34]], CREAM, 8); else disc(a, -40, 9, CREAM); } line([[-26, 64], [26, 64]], INK, 6); }
function space(t) { g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.fillStyle = "#201d4d"; g.fillRect(0, 0, W, H); g.fillStyle = "#2c2963"; for (let i = 0; i < 24; i += 2) { const a = i / 24 * 6.2832 + t * .03; g.beginPath(); g.moveTo(540, 900); g.arc(540, 900, 1700, a, a + .262); g.fill(); } for (let i = 0; i < 70; i++) { const x = hash(i + 60) * W, y = hash(i + 160) * H; if (y < 290 || y > 580 || x > 930 || x < 80) disc(x, y, 2 + 3 * hash(i + 7), CREAM); }
  const win = C(24) + .5, out = ss(win, win + .9, t), rule = ss(C(26) - .25, C(26) + .2, t);
  if (t < C(26) + .3) { let n = 0; for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++, n++) { const x = 165 + k * 250, y = 700 + r * 270 + (r > 1 ? 160 : 0), star = n === 1, p = pop(C(23) + .1 + n * .06, t, .4); if (!p) continue; const hop = Math.abs(Math.sin(t * 7 + n * 1.3)) * 14 * (1 - out);
      if (star) continue; const f = clamp((t - win - hash(n) * .35) / .8); if (f >= 1) continue; at(x + (hash(n + 3) - .5) * 260 * f, y - hop + 1500 * f * f, .92 * p, (hash(n + 8) - .5) * 5 * f, () => robot(COLS[n % 5], t, n));
      const mv = Math.floor(t * 6 + n * 3.7); if (t > C(23) + 1.6 && f === 0) at(x + 78, y - 150, .9, 0, () => iconNet(0, 0, hash(mv + n * 31) > .5 ? 24 : 12)); }
    const p = pop(C(23) + .4, t, .4); if (p) at(mix(415, 540, out), mix(700, 900, out) - Math.abs(Math.sin(t * 7)) * 14 * (1 - out) + mix(0, -430, rule), p * mix(.92, 2.5, out) * mix(1, .4, rule), 0, () => robot(CREAM, t, 1, { happy: out > .6 }));
    if (t > C(23) + 2.6 && t < win) { const r = Math.min(200, 1 + Math.floor((t - C(23) - 2.6) / (E(23) - C(23) - 2.8) * 200)); txt(`Round ${r} of 200`, 505, 400, 72, CREAM); } }
  if (rule > 0) { g.save(); g.globalAlpha = rule; const them = [0, 0, 1, 0], me = [0, 0, 0, 1], X = (i) => 308 + i * 158, y1 = 640, y2 = 930, step = (E(27) - C(27) - .3) / 4;
    txt("Them", 115, y1, 50, GOLD, "left"); txt("You", 115, y2, 50, CREAM, "left");
    for (let i = 0; i < 4; i++) { const tT = C(27) + i * step - .1, tM = i ? C(27) + i * step + .05 : C(26); const p1 = pop(tT, t), p2 = pop(tM, t);
      if (p1) at(X(i) + 40, y1, p1, 0, () => { ink(() => g.roundRect(-70, -82, 140, 164, 16), them[i] ? RED : "#fffaf0", 7); iconNet(0, them[i] ? -36 : -26, them[i] ? 46 : 24); });
      if (p2) at(X(i) + 40, y2, p2, 0, () => { ink(() => g.roundRect(-70, -82, 140, 164, 16), me[i] ? RED : i ? "#fffaf0" : GOLD, 7); iconNet(0, me[i] ? -36 : -26, me[i] ? 46 : 24); });
      if (i && p2) { const k = clamp((t - tM + .15) / .25); line([[X(i - 1) + 62, y1 + 96], [mix(X(i - 1) + 62, X(i) + 14, k), mix(y1 + 96, y2 - 102, k)]], them[i - 1] ? RED : CREAM, 10); if (k === 1) line([[X(i) - 16, y2 - 122], [X(i) + 14, y2 - 100], [X(i) + 16, y2 - 136]], them[i - 1] ? RED : CREAM, 10); } }
    g.restore(); } }

// ---- story state on the lake at time t
function state(t) { const s = { red: 0, dawn: 0, full: 1, dry: 0, a: 0, k: 0, da: 1, dk: 1, A: {}, K: {} };
  if (t < C(3) - .25) { const back = 0; s.a = s.k = 2; s.da = s.dk = ss(-.6, .5, t); s.full = 1 - ss(.5, 2.5, t) * 1.15; s.dry = ss(1.9, 3.3, t); s.red = ss(1.7, 3.0, t); const gl = ss(C(1), C(1) + .35, t), sm = ss(C(2), C(2) + .3, t); s.A = { look: gl, sly: sm, mood: t < 2 ? .6 : -.7 * (1 - sm) }; s.K = { look: -gl, sly: sm, mood: t < 2 ? .6 : -.7 * (1 - sm) }; return s; }
  if (t < C(12)) { const rw = ss(C(3) - .25, C(3) + .35, t); s.dry = 1 - rw; s.red = 1 - rw; s.full = rw >= 1 ? 1 : rw * .9; s.A = { look: .4 * Math.sin(t) }; s.K = { look: -.4 * Math.sin(t * 1.1) };
    const up = (a) => 1 - ss(a - .3, a - .05, t);
    if (t >= C(4) && t < C(5) - .05) { const m = C(4) + 1.05, two = t > m; s.a = two ? 2 : 1; s.k = two ? 1 : 2; s.da = s.dk = two ? ss(m, m + .35, t) * (1 - ss(C(5) - .3, C(5) - .06, t)) : ss(C(4) + .1, C(4) + .45, t) * (1 - ss(m - .2, m, t)); s.A = { look: .7 }; s.K = { look: -.7 }; }
    else if (t >= C(5) && t < C(7)) { s.a = s.k = 1; s.da = s.dk = ss(C(5), C(5) + .6, t) * up(C(7)); s.na = s.nk = 3; s.ta = s.tk = C(6); s.A = s.K = { mood: .9 }; s.full = 1 - .14 * ss(C(5) + .6, C(5) + 1.2, t) + .14 * ss(C(5) + 1.3, C(6) + .5, t); if (s.full > .999) s.full = 1; }
    else if (t >= C(7) && t < C(9)) { s.a = 2; s.k = 1; s.da = ss(C(7) + .3, C(7) + 1, t) * up(C(9)); s.dk = ss(C(7) + .5, C(7) + 1.1, t) * up(C(9)); s.full = 1 - .5 * ss(C(7) + .9, C(7) + 2.2, t) + .5 * ss(C(9) - .4, C(9), t); s.na = 5; s.ta = C(7) + 2.1; s.nk = 0; s.tk = C(8) + .5; const m = ss(C(8), C(8) + .3, t); s.A = { sly: 1, mood: .9, look: m }; s.K = { mood: -m, look: -m }; }
    else if (t >= C(9)) { s.a = s.k = 2; s.da = s.dk = ss(C(9) + .1, C(9) + .8, t); s.full = 1 - 1.15 * ss(C(9) + .7, C(10) + .5, t); s.dry = ss(C(10), C(10) + 1.1, t); s.red = s.dry; s.na = s.nk = 1; s.ta = s.tk = C(11) + .1; const m = ss(C(10), C(10) + .5, t); s.A = { mood: mix(.6, -.9, m) }; s.K = { mood: mix(.6, -.9, m) }; }
    return s; }
  if (t < C(24)) { s.a = s.k = 2; s.full = 1 - 1.15 * ss(C(19) + .1, C(19) + 1.1, t); s.dry = ss(C(19) + .8, C(20) + .55, t); s.red = s.dry; const m = ss(C(20), C(20) + .5, t); s.A = { mood: mix(.6, -.9, m), look: .6 * ss(C(21), C(21) + .4, t) }; s.K = { mood: mix(.6, -.9, m), look: -.6 * ss(C(21), C(21) + .4, t) }; return s; }
  // dawn: small nets, night after night
  const d = t - C(28), cyc = clamp(d / 3.4) * 3; s.dawn = 1; s.a = s.k = 1; const ph = cyc % 1; s.da = s.dk = cyc >= 3 ? 1 : .25 + .75 * Math.sin(ph * Math.PI); s.A = { mood: .9, look: .35 }; s.K = { mood: .9, look: -.35, ghost: t > C(29) + .85 ? 1 : 0 }; return s; }

function renderAt(t) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H);
  const T0 = C(12) - .4, Z = C(19) - .55, U = E(21) + .15, D = C(28) - .45;
  if (t < T0 + .55) { const z = t < C(3) ? 1 + .17 * ss(C(1) - .1, C(1) + .5, t) * (1 - ss(C(3) - .3, C(3) + .2, t)) : 1; g.save(); g.translate(540, 860); g.scale(z, z); g.translate(-540, -860); lake(t, state(t)); g.restore(); }
  if (t >= T0 && t < C(19) + .2) { const k = 1 - Math.pow(1 - clamp((t - T0) / .5), 3); g.save(); g.translate(0, (1 - k) * 1960); table(t); g.restore(); }
  if (t >= Z && t < U + 1.3) { const k = Math.pow(ss(Z, Z + .6, t), 1.4), [x, y, w, h] = cell(1, 1), X = mix(x, 0, k), Y = mix(y, 0, k), WW = mix(w, W, k), HH = mix(h, H, k), p = ss(U, U + 1.2, t); g.save(); g.translate(0, p * H); g.beginPath(); g.rect(X, Y, WW, HH); g.clip(); const sc = Math.max(WW / W, HH / H); g.translate(X + WW / 2, Y + HH / 2); g.scale(sc, sc); g.translate(-540, -mix(880, 960, k)); lake(t, state(t)); g.restore(); }
  if (t >= U && t < D + 1.1) { const p = ss(U, U + 1.2, t), q = ss(D, D + 1, t); g.save(); g.translate(0, -(1 - p) * H - q * H); space(t); g.restore(); }
  if (t >= D) { const q = ss(D, D + 1, t); g.save(); g.translate(0, (1 - q) * H); lake(t, state(Math.max(t, C(28)))); if (t > C(29) + .85) at(808, 742 - 60, pop(C(29) + .85, t), 0, () => txt("?", 0, 20, 150, CREAM)); g.restore(); }
  g.globalCompositeOperation = "source-over"; g.drawImage(grain, 0, 0, W, H); }

window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; let now = 0;
window.__hf.buildReady.film = Promise.all(['400 60px "Yatra One"', '700 60px "Mukta"'].map((f) => document.fonts.load(f))).then(() => renderAt(now));
window.addEventListener("hf-seek", (e) => { now = e.detail.time; renderAt(now); });
