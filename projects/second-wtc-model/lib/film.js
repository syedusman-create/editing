import * as T from "three";
import { city, tower, CAMPUS, cl, mix, ss } from "./world.js";
import { plaster, plasterTower, INK, SOFT, PAPER, CLAY, SAND, CLAY_TEXT, LAKE } from "./style.js";
import { C as CS, E as ES, DUR, WORDS } from "./cues.js";
const C = i => CS[i], W = 1080, H = 1920, cv = document.getElementById("film"), g = cv.getContext("2d");
const at = (l, w) => WORDS.find(x => x.l === l && x.w.startsWith(w)).s, settle = x => 1 - Math.pow(1 - cl(x), 4), hx = h => new T.Color(h), PL = hx(0xeef0ee);
let R, cam, CI, TW, parts = {}, tmp;
// One camera path for both sets, in the close-up tower's space. The city tower is the same shape, 1.4 times smaller.
const K = 1.4, B = CAMPUS.find(b => b.id === "wtc"), RY = new T.Matrix4().makeRotationY(B.r), toCity = v => v.clone().divideScalar(K).add(new T.Vector3(0, 0, B.d / 2)).applyMatrix4(RY).add(new T.Vector3(B.x, 0, B.z));
const RI = RY.clone().invert(), toTower = a => new T.Vector3(...a).sub(new T.Vector3(B.x, 0, B.z)).applyMatrix4(RI).sub(new T.Vector3(0, 0, B.d / 2)).multiplyScalar(K);
let keys;
function pose(t) { // monotone cubic through the keys: never stops, never overshoots
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1].t) i++; const a = keys[i], b = keys[i + 1], h = b.t - a.t, u = cl((t - a.t) / h), u2 = u * u, u3 = u2 * u;
  const f = k => { const j = n => { const p = keys[n - 1], q = keys[n], r = keys[n + 1]; if (!p) return (r.v[k] - q.v[k]) / (r.t - q.t) * .6; if (!r) return (q.v[k] - p.v[k]) / (q.t - p.t) * .35; const m = (q.v[k] - p.v[k]) / (q.t - p.t), o = (r.v[k] - q.v[k]) / (r.t - q.t); return m * o <= 0 ? 0 : 2 * m * o / (m + o); }; return (2 * u3 - 3 * u2 + 1) * a.v[k] + (u3 - 2 * u2 + u) * h * j(i) + (3 * u2 - 2 * u3) * b.v[k] + (u3 - u2) * h * j(i + 1); };
  const v = [0, 1, 2, 3, 4, 5].map(f); return [new T.Vector3(...v.slice(0, 3)), new T.Vector3(...v.slice(3))]; }
const aim = (p, l) => { cam.position.copy(p); cam.lookAt(l); cam.updateMatrixWorld(); };
const P2 = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const text = (s, x, y, f, c, ls = 0, al = "left") => { g.font = f; g.fillStyle = c; g.textAlign = al; g.letterSpacing = ls + "px"; g.textBaseline = "alphabetic"; g.fillText(s, x, y); g.letterSpacing = "0px"; };
// a line of type rising out of its own baseline
function rise(s, x, y, size, f, c, k, ls = 0) { if (k <= 0) return; const e = settle(k); g.save(); g.beginPath(); g.rect(x - 30, y - size * 1.02, W, size * 1.34); g.clip(); g.globalAlpha *= Math.min(1, k * 2.5); text(s, x, y + (1 - e) * size * .9, f, c, ls); g.restore(); }
const haze = a => { const l = g.createLinearGradient(0, 0, 0, 620); l.addColorStop(0, `rgba(${PAPER},${a})`); l.addColorStop(.55, `rgba(${PAPER},${a * .75})`); l.addColorStop(1, `rgba(${PAPER},0)`); g.fillStyle = l; g.fillRect(0, 0, W, 620); };
function label(b, val, name, up, t, a, o) { if (t < a || o <= 0) return; const [x, y] = P2(b.x, b.ly - 1, b.z), e = settle((t - a) / .8), top = y - up * e; g.save(); g.globalAlpha = o; g.strokeStyle = g.fillStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, top); g.stroke(); g.beginPath(); g.arc(x, y, 6 * Math.min(1, e * 2), 0, 7); g.fill();
  g.shadowColor = `rgba(236,240,240,1)`; g.shadowBlur = 16; const k = (t - a - .22) / .7; if (val) { rise(val, x + 17, y - up + 46, 68, `400 68px Newsreader`, INK, k, -1); rise(name, x + 18, y - up + 90, 38, `500 37px "Hanken Grotesk"`, INK, k - .15); } else rise(name, x + 18, y - up + 30, 40, `500 39px "Hanken Grotesk"`, INK, k); g.restore(); }
// captions: a calm sentence; words darken as they are said
const LINES = []; for (const id of new Set(WORDS.map(w => w.l))) { const ws = WORDS.filter(w => w.l === id), len = a => a.map(x => x.w).join(" ").length, n = Math.ceil(len(ws) / 28); let from = 0;
  for (let k = n; k > 0; k--) { const rest = ws.slice(from), goal = len(rest) / k; let best = rest.length, score = 1e9; if (k > 1) for (let j = 1; j < rest.length; j++) { const v = Math.abs(len(rest.slice(0, j)) - goal) - (/[,.]$/.test(rest[j - 1].w) ? 5 : 0) - (/^(of|and|in|to|around|as|up)$/i.test(rest[j].w) ? 4 : 0); if (v < score) { score = v; best = j; } } LINES.push(rest.slice(0, best)); from += best; } }
function captions(t) { LINES.forEach((q, i) => { const s = q[0].s - .1, e = Math.min(q.at(-1).e + .45, (LINES[i + 1]?.[0].s ?? 1e9) - .1), o = Math.min(ss(s, s + .16, t), 1 - ss(e - .1, e + .02, t)); if (o <= 0) return; g.save(); g.globalAlpha = o; g.font = `500 48px "Hanken Grotesk"`; g.textAlign = "left"; const sp = g.measureText(" ").width, ws = q.map(w => g.measureText(w.w).width), tw = ws.reduce((a, b) => a + b) + sp * (q.length - 1); let x = 504 - tw / 2;
  g.fillStyle = "rgba(238,242,242,.9)"; g.beginPath(); g.roundRect(x - 30, 1172, tw + 60, 88, 44); g.fill(); q.forEach((w, j) => { g.globalAlpha = o * mix(.42, 1, ss(w.s - .06, w.s + .12, t)); text(w.w, x, 1232, `500 48px "Hanken Grotesk"`, INK); x += ws[j] + sp; }); g.restore(); }); }

const born = { wtc: -9, hotel: -9, mall: C(6) + .02, hospital: C(7), homes: at(7, "1,200") - .25 };
function cityFrame(t) { const s = { grow: {}, tint: {}, lake: 0 }; for (const k in born) s.grow[k] = settle((t - born[k]) / 1.25);
  s.grow.homes *= 1 - ss(C(8) + .1, C(8) + .8, t); CI.userData.set(t + 12, s);
  for (const k in parts) { const a = ss(born[k], born[k] + .5, t), quiet = ss(C(8) - .2, C(8) + .5, t); parts[k].forEach(m => { m.color.copy(PL).lerp(hx(k === "wtc" ? CLAY : SAND), k === "wtc" ? 1 : a * (1 - quiet)); m.emissiveIntensity = 0; }); }
  CI.userData.lake.color.set(0xcfd8d9).lerp(hx(LAKE), ss(at(7, "lake") - .15, at(7, "lake") + .45, t)); R.render(CI, cam); g.drawImage(R.domElement, 0, 0); }
function draw(t) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; const [p, l] = pose(t), X0 = C(8) + .72, X1 = X0 + .62, x = ss(X0, X1, t), n9 = at(9, "18") - .35;
  if (x < 1) { aim(toCity(p), toCity(l)); cityFrame(t); haze(.95 * (1 - ss(C(8), C(8) + .5, t))); const o = 1 - ss(C(8) - .15, C(8) + .3, t), b = id => CAMPUS.find(c => c.id === id);
    if (x <= 0) { label(b("wtc"), "2010", "The tower", 150, t, -9, o); label(b("hotel"), "2011", "Sheraton", 175, t, -9, o); label(b("mall"), "2012", "Orion Mall", 120, t, born.mall + .45, o); label(b("hospital"), "", "Hospital", 150, t, born.hospital + .4, o); label(b("homes"), "1,200+", "homes", 145, t, born.homes + .45, o); } }
  if (x > 0) { aim(p, l); TW.userData.set(t, {}); const N = 18 * (1 - Math.pow(1 - cl((t - n9) / 1.75), 2.2)); TW.userData.glass.uniforms.uN.value = N; TW.userData.glass.uniforms.uW.value = ss(X1 + .05, X1 + .75, t); R.render(TW, cam); g.save(); g.globalAlpha = x; g.drawImage(R.domElement, 0, 0); g.restore(); haze(.5 * x);
    rise("Amazon", 116, 440, 148, `300 148px Newsreader`, INK, (t - at(9, "Amazon") + .15) / .9, -4);
    if (N > .02) { const k = (t - n9) / .8, num = String(Math.max(1, Math.round(N))); const nw = (g.font = `400 92px Newsreader`, g.letterSpacing = "-2px", g.measureText("18").width - g.measureText(num).width); g.letterSpacing = "0px"; g.save(); rise(num, 118 + nw, 556, 96, `400 92px Newsreader`, CLAY_TEXT, k, -2); g.font = `400 92px Newsreader`; g.letterSpacing = "-2px"; const w = g.measureText("18").width; g.letterSpacing = "0px"; rise("of 30 floors", 118 + w + 22, 556, 96, `400 92px Newsreader`, INK, k - .1, -2); g.restore(); } }
  captions(t); }
let last = 0, ready = false; const hf = window.__hf = window.__hf || {}; hf.buildReady = hf.buildReady || {};
hf.buildReady.film = (async () => { await Promise.all(['300 100px Newsreader', '400 100px Newsreader', '500 48px "Hanken Grotesk"'].map(f => document.fonts.load(f)));
  R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .8; cam = new T.PerspectiveCamera(38, W / H, 2, 1400);
  CI = city(); plaster(CI); TW = tower(); plasterTower(TW);
  for (const o of CI.children) if (o.isGroup) { const b = CAMPUS.find(q => Math.abs(q.x - o.position.x) < .1 && Math.abs(q.z - o.position.z) < .1); parts[b.id] = []; o.traverse(m => { if (m.isMesh) parts[b.id].push(m.material); if (m.isLineSegments) m.visible = false; }); }
  const k = (t, p, l, own) => { const a = own ? new T.Vector3(...p) : toTower(p), b = own ? new T.Vector3(...l) : toTower(l); return { t, v: [a.x, a.y, a.z, b.x, b.y, b.z] }; };
  keys = [k(-.6, [-14, 186, 226], [1, 2, -16]), k(C(7) + 1.2, [10, 180, 214], [3, 3, -13]), k(C(8) - .1, [20, 168, 204], [6, 5, -12]), k(C(8) + 1.1, [-30, 34, 186], [0, 37, 0], 1), k(C(9) + 1, [-17, 25, 172], [0, 39.5, 0], 1), k(DUR, [-9, 25, 163], [0, 39.5, 0], 1)];
  ready = true; draw(last); })();
window.addEventListener("hf-seek", e => { last = e.detail.time; if (ready) draw(last); }); window.__draw = draw;
