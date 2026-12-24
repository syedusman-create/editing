import * as T from "three";
import { city, township, tower, CAMPUS, SITE, FL, cl, mix, ss, back } from "./world.js";
import { C as CS, DUR, WORDS } from "./cues.js";
const C = i => CS[i];
const W = 1080, H = 1920, RW = 1080, RH = 1920, cv = document.getElementById("film"), g = cv.getContext("2d");
const at = (l, w) => WORDS.find(x => x.l === l && x.w.startsWith(w)).s, out3 = x => 1 - Math.pow(1 - cl(x), 3), io = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
let R, SC, cam, far = 1;
// camera poses: position, then what it looks at
const shot = (a, b, k) => { cam.position.set(...a[0].map((v, i) => mix(v, b[0][i], k))); const L = new T.Vector3(...a[1].map((v, i) => mix(v, b[1][i], k))); cam.position.sub(L).multiplyScalar(far).add(L); cam.lookAt(L); cam.updateMatrixWorld(); };
function path(keys, t) { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [t0, p0] = keys[i], [t1, p1] = keys[i + 1]; shot(p0, p1, (keys[i][2] || io)(cl((t - t0) / (t1 - t0)))); }
const lin = x => x;
const P2 = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z < 1]; };
function render(name, state, t) { SC[name].userData.set(t, state); R.render(SC[name], cam); g.drawImage(R.domElement, 0, 0, W, H); }

// ---- lettering
const pop = (t, a, d = .32) => back((t - a) / d);
function big(txt, x, y, size, c1, c2, k = 1, a = 1) { if (k <= .01 || a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(k, k); g.transform(1, 0, -.1, 1, 0, 0); g.font = `${size}px "Lilita One"`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round";
  g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 22; g.shadowOffsetY = 8; g.strokeStyle = "#14110d"; g.lineWidth = size * .17; g.strokeText(txt, 0, 0); g.shadowColor = "transparent"; const l = g.createLinearGradient(0, -size * .75, 0, size * .05); l.addColorStop(0, c1); l.addColorStop(1, c2); g.fillStyle = l; g.fillText(txt, 0, 0); g.restore(); }
const LIME = ["#eaff4a", "#41d321"], FIRE = ["#ffd23c", "#ff4a1c"], PINK = ["#ffb03a", "#ff2fa0"], ICE = ["#ffffff", "#8fd4ff"], WHITE = ["#ffffff", "#f1ead9"];
function pill(txt, x, y, fill, ink, k = 1, stem = 70, sub) { if (k <= .01) return; g.save(); g.translate(x, y); g.scale(k, k); g.font = `800 40px Archivo`; const w = Math.max(g.measureText(txt).width, 0) + 48, h = sub ? 104 : 66; g.strokeStyle = fill; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -stem); g.stroke(); g.fillStyle = fill; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill();
  const nx = cl(x, w / 2 + 40, 1040 - w / 2) - x; g.translate(nx, 0); g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 16; g.shadowOffsetY = 5; g.beginPath(); g.roundRect(-w / 2, -stem - h, w, h, 18); g.fill(); g.shadowColor = "transparent"; g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, -stem - h + 35); if (sub) { g.font = `46px "Lilita One"`; g.fillText(sub, 0, -stem - 25); } g.restore(); }
// captions: up to three words, the one being said in yellow on black
const GROUPS = []; for (const w of WORDS) { const l = GROUPS.at(-1); if (!l || l[0].l !== w.l || l.length > 2 || /[.,?!]$/.test(l.at(-1).w) || l.map(x => x.w).join(" ").length + w.w.length > 17) GROUPS.push([w]); else l.push(w); }
function captions(t) { const i = GROUPS.findIndex((q, i) => t >= q[0].s && t < Math.min(q.at(-1).e + .3, GROUPS[i + 1]?.[0].s ?? DUR)); if (i < 0) return; const q = GROUPS[i]; g.save(); g.font = `800 60px Archivo`; g.textBaseline = "middle"; g.textAlign = "left"; const sp = 24, ws = q.map(w => g.measureText(w.w.toUpperCase()).width); let x = 504 - (ws.reduce((a, b) => a + b) + sp * (q.length - 1)) / 2; const y = 1206;
  let cur = 0; q.forEach((w, j) => { if (t >= w.s) cur = j; });
  q.forEach((w, j) => { const s = w.w.toUpperCase(); if (j === cur) { g.fillStyle = "#0b0b0b"; g.beginPath(); g.roundRect(x - 12, y - 40, ws[j] + 24, 78, 12); g.fill(); g.fillStyle = "#fff200"; g.fillText(s, x, y + 2); } else { g.lineJoin = "round"; g.strokeStyle = "rgba(0,0,0,.85)"; g.lineWidth = 11; g.strokeText(s, x, y + 2); g.fillStyle = "#fff"; g.fillText(s, x, y + 2); } x += ws[j] + sp; }); g.restore(); }
function note(a) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = "600 34px Archivo"; g.textAlign = "center"; g.lineJoin = "round"; g.strokeStyle = "rgba(0,0,0,.7)"; g.lineWidth = 8; g.strokeText("Illustration, not the real layout", 504, 1284); g.fillStyle = "#fff"; g.fillText("Illustration, not the real layout", 504, 1284); g.restore(); }
const dark = a => { if (a > 0) { g.fillStyle = `rgba(8,10,16,${a})`; g.fillRect(0, 0, W, H); } };

// ---- scenes. each draws itself fully at time t
const grow1 = (t, a, d) => cl((t - a) / d);
function A(t) { // farmland to township, then the question
  far = 1.32; const q = C(2) - .1; path([[0, [[-6, 190, 176], [2, 0, -20]], lin], [q, [[8, 168, 158], [3, 0, -18]]], [C(3) + .3, [[26, 118, 120], [6, 6, 0]]]], t);
  const st = i => cl((t - .1 - i * .42) / 1.7); render("site", { green: ss(-1.2, 1.6, t), grow: { offices: st(0), wtc: 1, homes: st(1.6), hospital: st(3), hotel: st(3.6) } }, t);
  const o = 1 - ss(q - .15, q + .05, t); big("BENGALURU'S 2ND", 504, 470, 104, ...LIME, mix(1, pop(t, .12, .4), t > .12 && t < .5 ? .12 : 0), o); big("World Trade Center", 504, 580, 92, ...FIRE, 1, o);
  if (t > at(1, "75") - .05) big("75 acres · Devanahalli", 504, 670, 56, ...WHITE, pop(t, at(1, "75") - .05), o);
  note(o); dark(.62 * ss(q, q + .3, t)); const k = at(2, "good") - .15; big("GOOD", 504, 640, 170, ...FIRE, pop(t, k)); big("INVESTMENT?", 504, 790, 138, ...PINK, pop(t, k + .22));
}
const when = { wtc: () => C(4) + .05, hotel: () => C(5) + .3, mall: () => C(6) + .3, hospital: () => C(7), homes: () => at(7, "1,200") - .1 };
const YEAR = { wtc: "2010", hotel: "2011", mall: "2012", homes: "1,200+" }, FILL = { wtc: "#cfeaff", hotel: "#e4d9ff", mall: "#ffeab0", hospital: "#ffd2dd", homes: "#ffdcb8" }, INK = { wtc: "#0b4774", hotel: "#43287e", mall: "#6b4700", hospital: "#8a1f3f", homes: "#7a3b00" };
const STEM = { wtc: 60, hotel: 90, mall: 60, hospital: 95, homes: 50 };
function cityState(t, all) { const s = { grow: {}, tint: {}, lake: all ? 1 : ss(at(7, "lake") - .1, at(7, "lake") + .4, t) }; for (const k in when) { const a = when[k](); s.grow[k] = all ? 1 : back(grow1(t, a, .75)); s.tint[k] = all ? 1 : ss(a, a + .3, t); } return s; }
function labels(t, all, fade = 1) { for (const b of [...CAMPUS].sort((p, q) => p.z - q.z)) { const a = when[b.id]() + .3, [x, y, ok] = P2(b.x, b.ly, b.z); if (ok) { g.globalAlpha = fade; pill(b.name, x, y, FILL[b.id], INK[b.id], all ? 1 : pop(t, a), STEM[b.id], YEAR[b.id]); g.globalAlpha = 1; } } }
function B(t) { // the first one, building by building
  far = 1.5; path([[C(3) - .3, [[-40, 210, 250], [0, 0, -30]]], [C(4) - .1, [[-14, 128, 150], [2, 4, -8]], lin], [C(8) - .3, [[14, 116, 140], [3, 4, -4]]], [C(8) + .8, [[27, 52, 70], [27, 30, -8]]]], t);
  render("city", cityState(t), t); const o = 1 - ss(C(4) - .25, C(4) - .05, t); big("THE FIRST ONE", 504, 520, 132, ...ICE, pop(t, at(3, "first") - .25), o); if (t < C(8) - .1) labels(t, false, 1 - ss(C(8) - .35, C(8) - .1, t));
}
function D(t) { // inside the tower
  far = 1; path([[C(8) + .3, [[-20, 12, 158], [0, 33, 0]]], [C(9) + .2, [[-4, 18, 138], [0, 30, 0]], lin], [C(10) + .4, [[8, 24, 128], [0, 30, 0]]]], t);
  const open = io((t - C(9) - .05) / 1.7); render("tower", { open }, t); const at_ = SC.tower.userData.at, p = (u, f) => { const v = at_(u, f); return P2(v.x, v.y, v.z + .4); };
  const k = ss(at(9, "18") - .1, at(9, "18") + .5, t); if (k > 0) { const u = .035, [x0, y0] = p(u, 0), [x1, y1] = p(u, 18 * k), [x2, y2] = p(u, 30); g.lineCap = "round"; g.lineWidth = 12; g.strokeStyle = "#fff200"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.moveTo(x0, y0); g.lineTo(x0 + 34, y0); g.moveTo(x1, y1); g.lineTo(x1 + 34, y1); g.stroke();
    const [cx, cy] = p(.5, 14.4); big("AMAZON", cx, cy, 150, ...ICE, pop(t, at(9, "18") - .1)); big(`${Math.round(18 * k)} of 30 floors`, cx, cy + 100, 84, ...LIME, pop(t, at(9, "18") + .1));
    const [ox, oy] = p(.5, 24); big("everyone else", ox, oy + 20, 66, ...WHITE, pop(t, at(9, "floors") - .1)); }
  if (t < C(9)) big("AMAZON", 504, 560, 190, ...FIRE, pop(t, at(8, "giant") + .1), 1 - ss(C(9) - .2, C(9), t));
}
function F(t) { // the spike
  far = 1.3; path([[C(10) - .4, [[-10, 150, 215], [16, 34, -8]], lin], [C(11) + .2, [[24, 132, 196], [22, 38, -8]]]], t); const n = at(10, "5,300"), k = out3((t - C(10) - .25) / 1.7);
  render("city", { ...cityState(t, true), tint: { mall: .4, hotel: .4, hospital: .4, homes: .4 }, spike: k * (1 + .02 * Math.sin(t * 7)) }, t);
  dark(.12); const v = Math.round(5300 * out3((t - n + .3) / 1.1) / 50) * 50; if (t > n - .3) { const [tx, ty] = P2(27, 100, -8), x = cl(tx, 400, 620), y = cl(ty - 130, 500, 640); big(v.toLocaleString("en-IN"), x, y, 200, ...ICE, pop(t, n - .3)); big("people, one building", x, y + 92, 72, ...LIME, pop(t, n + .5)); }
}
// night map: a drawn road web, not a survey map
const web = []; { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const a = r() * 6.28, x = 420 + Math.cos(a) * r() * 640, y = 1240 + Math.sin(a) * r() * 700, p = [[x, y]]; let d = r() * 6.28; for (let k = 0; k < 14; k++) { d += (r() - .5) * .8; p.push([p.at(-1)[0] + Math.cos(d) * 62, p.at(-1)[1] + Math.sin(d) * 62]); } web.push([p, r()]); } }
const dots = []; { let s = 99; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 2600; i++) { const a = r() * 6.28, q = Math.pow(r(), .7) * 560; dots.push([400 + Math.cos(a) * q, 1230 + Math.sin(a) * q * .95, 1 + r() * 2.2, r()]); } }
const RT = [[330, 1060], [360, 985], [450, 930], [440, 850], [540, 800], [560, 745]], RT2 = [[560, 745], [640, 700], [650, 640], [720, 600], [760, 560]];
function spline(p, k) { const o = []; const n = 24; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j <= n; j++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], t = j / n, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); o.push([f(0), f(1)]); } return o.slice(0, Math.max(2, Math.ceil(o.length * k))); }
const line = p => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); };
function pin(x, y, k, c, name, side = 0, dy = -118) { if (k < .01) return; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 34; g.beginPath(); g.arc(0, -44, 28, Math.PI * .85, Math.PI * .15); g.lineTo(0, 0); g.closePath(); g.fill(); g.shadowBlur = 0; g.fillStyle = "#0a1420"; g.beginPath(); g.arc(0, -46, 11, 0, 7); g.fill(); g.font = "800 42px Archivo"; g.textAlign = side ? (side > 0 ? "left" : "right") : "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#0a1420"; g.lineWidth = 12; name.split("|").forEach((s, i, a) => { const yy = dy + (i - a.length + 1) * 48; g.strokeText(s, side * 46, yy); g.fillStyle = "#fff"; g.fillText(s, side * 46, yy); }); g.restore(); }
function M(t) { // the twist: the road north
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#0d2b2f"); bg.addColorStop(1, "#0a1626"); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.save(); const z = mix(1.0, 1.09, cl((t - C(11)) / (C(14) - C(11)))); g.translate(540, 840); g.scale(z, z); g.translate(-540, -840);
  g.lineCap = g.lineJoin = "round"; for (const [p, a] of web) { g.strokeStyle = `rgba(150,190,205,${.2 + a * .3})`; g.lineWidth = 2 + a * 4; line(p); } for (const [x, y, r, a] of dots) { g.fillStyle = `rgba(255,${200 + a * 40 | 0},130,${.25 + a * .6})`; g.fillRect(x, y, r * 1.9, r * 1.9); }
  const a0 = at(12, "opened"), a1 = at(12, "towards"), b0 = C(13), b1 = at(13, "new"); const glow = (p, c) => { for (const [w, a] of [[30, .16], [16, .35], [7, 1]]) { g.globalAlpha = a; g.strokeStyle = w === 7 ? "#fff" : c; g.lineWidth = w; line(p); } g.globalAlpha = 1; };
  if (t > a0) glow(spline(RT, io((t - a0) / (a1 - a0 + .3))), "#ffb84a"); if (t > b0) glow(spline(RT2, io((t - b0) / (b1 - b0))), "#5fd0ff");
  pin(330, 1060, pop(t, C(11) + .1), "#ffcf5a", "First WTC", 1, -20); pin(560, 745, pop(t, a1), "#ff9a3c", "Amazon's new|office, 2026", -1, -30); pin(760, 560, pop(t, b1 - .1), "#6fd6ff", "New WTC", 0, -106); g.restore();
  const k = at(11, "twist") - .15; dark(.5 * (1 - ss(C(12) - .25, C(12), t))); big("THE TWIST", 504, 680, 176, ...PINK, pop(t, k), 1 - ss(C(12) - .2, C(12), t));
}
function G(t) { // a name is not a location
  far = 1.42; path([[C(14) - .3, [[30, 92, 118], [22, 14, -6]], lin], [C(15) + .3, [[6, 168, 206], [2, 0, -10]]]], t); const v = cityState(t, true), f = 1 - ss(at(14, "doesn't"), at(14, "doesn't") + .4, t); v.tint = { wtc: f, mall: 1 - f, hotel: 1 - f, hospital: 1 - f, homes: 1 - f }; v.lake = 1 - f; render("city", v, t);
  const a = 1; big("BIG NAME", 504, 500, 150, ...ICE, pop(t, at(14, "big") - .1), a); big("ISN'T A LOCATION", 504, 630, 112, ...FIRE, pop(t, at(14, "location") - .15), a);
}
const lit = { homes: 16, offices: 17, hospital: 18, hotel: 19 };
function K(t) { // so watch what grows around it
  far = 1.34; path([[C(15) - .3, [[-34, 132, 158], [0, 4, 6]], lin], [C(20), [[22, 122, 148], [2, 8, 4]]], [C(22), [[2, 150, 176], [2, 0, -12]], lin], [DUR, [[-12, 162, 188], [2, 0, -14]]]], t);
  const s = { green: ss(C(15) - .1, C(16), t), grow: { wtc: 1 }, lit: {} }; for (const k in lit) { const a = C(lit[k]) - .15; s.grow[k] = cl((t - a) / 1.1); s.lit[k] = ss(a, a + .25, t) * (1 - ss(C(20), C(20) + .6, t)); } render("site", s, t);
  for (const b of [...SITE].sort((p, q) => p.z - q.z)) { const a = b.id === "wtc" ? C(15) + .1 : C(lit[b.id]) + .05, [x, y] = P2(b.x, b.y, b.z), o = 1 - ss(C(22) - .3, C(22), t); if (o > 0) { g.globalAlpha = o; pill(b.name, x, y, b.id === "wtc" ? "#cfeaff" : "#15202b", b.id === "wtc" ? "#0b4774" : "#fff", pop(t, a), 60); g.globalAlpha = 1; } }
  const o2 = t > C(20) ? 1 - ss(C(22) - .2, C(22), t) : 0; big("WHAT'S AROUND IT?", 504, 480, 104, ...LIME, pop(t, at(21, "around") - .15), o2);
  note(ss(C(15) + .2, C(15) + .5, t)); big("WOULD YOU", 504, 470, 140, ...LIME, pop(t, C(22) - .02)); big("BUY HERE?", 504, 610, 150, ...FIRE, pop(t, at(22, "buy") - .05));
}
const CUT = [[0, A], [C(3) - .12, B], [C(8) + .62, D], [C(10) - .12, F], [C(11) - .1, M], [C(14) - .12, G], [C(15) - .1, K]], X = .22;
let tmp;
function draw(t) { let i = CUT.length - 1; while (t < CUT[i][0]) i--; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; const k = cl((t - CUT[i][0]) / X);
  if (i && k < 1) { CUT[i - 1][1](t); tmp.getContext("2d").drawImage(cv, 0, 0); CUT[i][1](t); g.save(); g.globalAlpha = 1 - io(k); const z = 1 + .16 * k; g.translate(540, 960); g.scale(z, z); g.drawImage(tmp, -540, -960); g.restore(); } else CUT[i][1](t); captions(t); }
let last = 0, ready = false;
const hf = window.__hf = window.__hf || {}; hf.buildReady = hf.buildReady || {};
hf.buildReady.film = (async () => { await Promise.all(['100px "Lilita One"', "800 60px Archivo", "600 60px Archivo"].map(f => document.fonts.load(f))); tmp = document.createElement("canvas"); tmp.width = W; tmp.height = H;
  R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(RW, RH, false); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .82;
  cam = new T.PerspectiveCamera(38, RW / RH, 2, 1400); g.imageSmoothingQuality = "high"; SC = { site: township(), city: city(), tower: tower() }; ready = true; draw(last); })();
window.addEventListener("hf-seek", e => { last = e.detail.time; if (ready) draw(last); });
window.__draw = draw;
