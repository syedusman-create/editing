// The Alder House: a continuous 3D take. Every frame is a pure function of t (seconds).
import * as THREE from "three";

const W = 1080, H = 1920;
const canvas = document.getElementById("stage");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xffffff, 40, 260);
const camera = new THREE.PerspectiveCamera(48, W / H, 0.1, 900);

// ---------- helpers ----------
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); };
const mix = (a, b, k) => a + (b - a) * k;

function tex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const planks = (base, n, spread) => (g, w, h) => {
  const ph = h / n;
  for (let i = 0; i < n; i++) {
    let x = -rnd() * w * 0.5;
    while (x < w) {
      const L = w * (0.35 + rnd() * 0.3), l = base[2] + (rnd() - 0.5) * spread;
      g.fillStyle = `hsl(${base[0]},${base[1]}%,${l}%)`; g.fillRect(x, i * ph, L, ph);
      for (let k = 0; k < 14; k++) {
        g.fillStyle = `hsla(${base[0]},${base[1]}%,${l - 12}%,${rnd() * 0.22})`;
        g.fillRect(x + rnd() * L * 0.4, i * ph + rnd() * ph, L * (0.3 + rnd() * 0.3), 1);
      }
      g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(x, i * ph, 1.5, ph); x += L;
    }
    g.fillStyle = "rgba(0,0,0,.4)"; g.fillRect(0, i * ph, w, 1.5);
  }
};
const speckle = (h0, s, l, sp, n) => (g, w, h) => {
  g.fillStyle = `hsl(${h0},${s}%,${l}%)`; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    g.fillStyle = `hsla(${h0 + (rnd() - .5) * 14},${s}%,${l + (rnd() - .5) * sp}%,.35)`;
    const r = 1 + rnd() * 5; g.fillRect(rnd() * w, rnd() * h, r, r);
  }
};
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.8, envMapIntensity: 0.6, ...o });
const M = {
  oak: std({ map: tex(1024, 1024, planks([31, 38, 56], 12, 9), 0.25, 0.25), roughness: 0.5 }),
  walnut: std({ map: tex(1024, 1024, planks([22, 38, 24], 12, 6), 0.25, 0.25), roughness: 0.65 }),
  cedar: std({ color: 0x8a4f2d, roughness: 0.75 }),
  deck: std({ map: tex(1024, 1024, planks([27, 22, 44], 14, 8), 0.25, 0.25) }),
  render: std({ color: 0xe9e2d3, roughness: 0.92 }),
  wall: std({ color: 0xeae4d8, roughness: 0.95 }),
  frame: std({ color: 0x1b1f1d, roughness: 0.45, metalness: 0.4 }),
  stone: std({ map: tex(512, 512, speckle(40, 7, 58, 16, 9000), 0.3, 0.3) }),
  tile: std({ color: 0xaebcb4, roughness: 0.35 }),
  sofa: std({ color: 0x2f4a3b, roughness: 1 }),
  linen: std({ color: 0xf1ebdf, roughness: 1 }),
  copper: std({ color: 0xb8683a, roughness: 0.45, metalness: 0.35 }),
  rug: std({ color: 0xd9cdb8, roughness: 1 }),
  dark: std({ color: 0x2a2622, roughness: 0.6 }),
  white: std({ color: 0xf7f5ef, roughness: 0.3 }),
  glass: new THREE.MeshStandardMaterial({ color: 0xbfd6d2, transparent: true, opacity: 0.13, roughness: 0.04, metalness: 0.2, envMapIntensity: 1.6, depthWrite: false }),
  water: new THREE.MeshStandardMaterial({ color: 0x123f45, roughness: 0.08, metalness: 0.25, emissive: 0x17777c, emissiveIntensity: 0.2, envMapIntensity: 1.3,
    bumpScale: 2.5, bumpMap: tex(256, 256, (g, w, h) => { const d = g.createImageData(w, h), q = Math.PI * 2 / w;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = 128 + 42 * Math.sin(q * (3 * x + 2 * y) + 1.6 * Math.sin(q * 2 * y)) + 34 * Math.sin(q * (5 * y - 2 * x) + 1.4 * Math.sin(q * 3 * x)), i = (y * w + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      g.putImageData(d, 0, 0); }, .4, .4) }),
  lamp: new THREE.MeshStandardMaterial({ color: 0xfff0d8, emissive: 0xffc27a, emissiveIntensity: 1 }),
};
const lamps = []; // {mat, light, on}

// Box from min corner to max corner; UVs in metres so textures never stretch.
function box(p, m, x0, x1, y0, y1, z0, z1, cast = true) {
  const sx = x1 - x0, sy = y1 - y0, sz = z1 - z0;
  const g = new THREE.BoxGeometry(sx, sy, sz), uv = g.attributes.uv, d = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
  for (let i = 0; i < uv.count; i++) { const f = d[(i / 4) | 0]; uv.setXY(i, uv.getX(i) * f[0], uv.getY(i) * f[1]); }
  const o = new THREE.Mesh(g, m);
  o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  o.castShadow = cast; o.receiveShadow = true; p.add(o); return o;
}
// Glazing run along an axis with slim mullions.
function glaze(p, axis, at, a, b, y0, y1, n) {
  const t = 0.05, q = (u0, u1, v0, v1, m, c, th = t) => axis === "x"
    ? box(p, m, u0, u1, v0, v1, at - th, at + th, c) : box(p, m, at - th, at + th, v0, v1, u0, u1, c);
  q(a, b, y0, y1, M.glass, false, 0.015).receiveShadow = false;
  q(a, b, y0, y0 + 0.09, M.frame, true); q(a, b, y1 - 0.09, y1, M.frame, true);
  for (let i = 0; i <= n; i++) { const u = mix(a, b, i / n); q(u - 0.035, u + 0.035, y0, y1, M.frame, true); }
}
function bed(p, x, y, z, rot = 0, w = 1.8) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot; p.add(g);
  box(g, M.dark, -w / 2 - .06, w / 2 + .06, .08, .32, -1.05, 1.05); box(g, M.linen, -w / 2, w / 2, .32, .58, -1, 1.02);
  box(g, M.sofa, -w / 2 - .03, w / 2 + .03, .4, .63, -.1, 1.06); box(g, M.walnut, -w / 2 - .5, w / 2 + .5, .1, 1.15, -1.14, -1.05);
  for (const s of [-1, 1]) { box(g, M.white, s * w / 4 - .36, s * w / 4 + .36, .58, .74, -.95, -.5); box(g, M.walnut, s * (w / 2 + .3) - .2, s * (w / 2 + .3) + .2, .08, .5, -1, -.6); }
}
function bath(p, x0, x1, y, z0, z1) {
  box(p, M.white, x0 + .3, x0 + 1.05, y, y + .55, z0 + .35, z0 + 2.05); box(p, M.water, x0 + .4, x0 + .95, y + .5, y + .56, z0 + .45, z0 + 1.95);
  box(p, M.walnut, x1 - 1.6, x1 - .25, y + .3, y + .8, z0 + .15, z0 + .65); box(p, M.white, x1 - 1.65, x1 - .2, y + .8, y + .87, z0 + .12, z0 + .7);
  box(p, M.white, x1 - .8, x1 - .35, y, y + .42, z1 - .95, z1 - .3);
}
const roomGlow = { bed: [], bath: [] };
function glow(p, kind, x0, x1, y, z0, z1) {
  const m = new THREE.MeshBasicMaterial({ color: 0xd9773c, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const o = box(p, m, x0 + .1, x1 - .1, y + .03, y + .05, z0 + .1, z1 - .1, false); o.receiveShadow = false;
  // a low curtain of colour so the room reads from the side as well
  const v = m.clone(); v.side = THREE.DoubleSide; const c = box(p, v, x0 + .12, x1 - .12, y + .05, y + 2.7, z0 + .12, z1 - .12, false); c.receiveShadow = false;
  roomGlow[kind].push({ f: o, v: c });
}
function lamp(p, x, y, z, power, dist) {
  const l = new THREE.PointLight(0xffb469, 0, dist, 1.6); l.position.set(x, y, z); p.add(l);
  lamps.push({ l, power }); return l;
}

// ---------- the house ----------
const G0 = new THREE.Group(), G1 = new THREE.Group(), G2 = new THREE.Group();
scene.add(G0, G1, G2);
const h = 3.1;
// ground floor
box(G0, M.stone, -6.3, 6.3, -.4, -.02, -5.8, 5.8); box(G0, M.oak, -6, 6, -.02, 0, -5.5, 5.5, false);
box(G0, M.deck, -8.6, 1.5, -.36, -.06, 5.8, 9.2); box(G0, M.stone, 1.5, 4.2, -.38, -.08, 5.8, 13);
glaze(G0, "x", 5.5, -6, 1.5, 0, h, 4); glaze(G0, "x", -5.5, -6, 1.5, 0, h, 4); glaze(G0, "z", -6, -5.5, 5.5, 0, h, 6);
box(G0, M.wall, 1.5, 1.65, 0, h, -1.5, 5.5);                        // living | entry
box(G0, M.wall, 2.9, 3.03, 0, h, 1, 5.5); box(G0, M.wall, 1.5, 6, 0, h, .94, 1.06); box(G0, M.wall, 1.5, 6, 0, h, -1.56, -1.44);
box(G0, M.wall, 5.85, 6, 0, h, -5.5, 5.5); box(G0, M.wall, 1.5, 6, 0, h, -5.5, -5.35);
box(G0, M.wall, 1.5, 3.2, 0, h, 5.38, 5.5); box(G0, M.wall, 5.3, 6, 0, h, 5.38, 5.5); glaze(G0, "x", 5.45, 3.2, 5.3, 0, h, 2);
box(G0, M.copper, 1.85, 2.85, 0, 2.5, 5.5, 5.58); box(G0, M.dark, 2.7, 2.74, .7, 1.7, 5.58, 5.64);
for (let x = 1.52; x < 3.2; x += .14) if (x < 1.8 || x > 2.88) box(G0, M.cedar, x, x + .08, 0, h, 5.5, 5.6);
for (let x = 5.3; x < 6; x += .14) box(G0, M.cedar, x, x + .08, 0, h, 5.5, 5.6);
box(G0, M.tile, 1.65, 5.85, 0, .015, -1.44, .94, false); bath(G0, 1.7, 5.8, .015, -1.4, .9);
bed(G0, 4.45, 0, 2.35, 0, 1.6);
for (let i = 0; i < 9; i++) box(G0, M.oak, 1.75, 2.8, i * .34, i * .34 + .07, 3.9 - i * .3, 4.25 - i * .3);
// kitchen
box(G0, M.sofa, 2.2, 5.8, 0, .88, -5.35, -4.7); box(G0, M.white, 2.15, 5.85, .88, .94, -5.35, -4.66); box(G0, M.walnut, 2.2, 5.8, 1.6, 2.5, -5.35, -4.95);
box(G0, M.walnut, 1.6, 4.6, 0, .88, -3.7, -2.8); box(G0, M.white, 1.45, 4.75, .88, .95, -3.8, -2.7);
for (const x of [2.1, 3, 3.9]) { box(G0, M.dark, x - .02, x + .02, 0, .66, -2.42, -2.38); box(G0, M.copper, x - .2, x + .2, .64, .7, -2.6, -2.2); }
// living
box(G0, M.rug, -5.1, -.9, .001, .025, -1.6, 2.2, false);
box(G0, M.sofa, -5.3, -4.3, .12, .45, -1.4, 2); box(G0, M.sofa, -5.55, -5.2, .12, .85, -1.4, 2); box(G0, M.sofa, -4.3, -2.1, .12, .45, -1.4, -.45); box(G0, M.sofa, -5.3, -2.1, .12, .85, -1.7, -1.35);
for (const [x, z, m] of [[-4.95, 1.5, M.copper], [-4.95, .7, M.linen], [-2.6, -1.1, M.copper], [-4.6, -1.05, M.linen]]) { const c = box(G0, m, x - .22, x + .22, .45, .85, z - .1, z + .1); c.rotation.set(-.25, x < -4.8 ? 1.3 : .2, 0); }
{ const top = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, .07, 48), M.walnut); top.position.set(-3, .36, .75); top.castShadow = top.receiveShadow = true; G0.add(top);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(.3, .4, .34, 32), M.dark); leg.position.set(-3, .17, .75); G0.add(leg);
  const v = new THREE.Mesh(new THREE.SphereGeometry(.15, 24, 16), M.linen); v.position.set(-2.8, .53, .6); v.castShadow = true; G0.add(v); }
function chair(x, z, r) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; G0.add(g); box(g, M.copper, -.38, .38, .3, .42, -.38, .38); const b = box(g, M.copper, -.38, .38, .4, .95, -.42, -.32); b.rotation.x = -.18; for (const a of [-.32, .32]) for (const c of [-.32, .32]) box(g, M.dark, a - .02, a + .02, 0, .3, c - .02, c + .02); }
chair(-1.2, .5, -1.75);
// dining
box(G0, M.walnut, -4.6, -1.6, .7, .77, -4.5, -3.4); for (const x of [-4.3, -1.95]) box(G0, M.dark, x, x + .06, 0, .7, -4.3, -3.6);
for (const x of [-4.1, -3.1, -2.1]) for (const [z, s] of [[-3.05, 1], [-4.85, -1]]) { box(G0, M.linen, x - .22, x + .22, .4, .46, z - .2, z + .2); box(G0, M.linen, x - .22, x + .22, .46, .9, z + s * .18 - .02, z + s * .18 + .02); box(G0, M.dark, x - .03, x + .03, 0, .4, z - .03, z + .03); }
for (const x of [-4, -3.1, -2.2]) { const s = new THREE.Mesh(new THREE.SphereGeometry(.15, 24, 16), M.lamp); s.position.set(x, 1.95, -3.95); G0.add(s); box(G0, M.dark, x - .008, x + .008, 2.1, 3.1, -3.958, -3.942, false); }
{ const pole = box(G0, M.dark, -5.42, -5.38, 0, 1.55, 2.68, 2.72); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.2, .28, .36, 32), M.lamp); sh.position.set(-5.4, 1.7, 2.7); G0.add(sh); }
box(G0, M.walnut, 1.38, 1.5, .25, .7, -.9, 3.2); { const a = box(G0, M.linen, 1.44, 1.5, 1.1, 2.4, .2, 2.2); box(G0, M.copper, 1.42, 1.45, 1.35, 1.9, .5, 1.3); box(G0, M.sofa, 1.41, 1.44, 1.6, 2.15, 1.05, 1.85); }
lamp(G0, -3, 2.3, .6, 26, 16); lamp(G0, 1, 2.4, -3.4, 18, 13); lamp(G0, 4.4, 2.2, 3.3, 12, 9);

// upper floor
const u = 3.5, ut = u + 3;
box(G1, M.render, -5.35, 7.35, 3.12, u - .02, -5.85, 6.65); box(G1, M.walnut, -5.3, 7.3, 3.1, 3.12, -5.8, 6.6, false); box(G1, M.oak, -5, 7, u - .02, u, -5.5, 5.5, false);
box(G1, M.wall, -5, -4.87, u, ut, -5.5, .5); box(G1, M.wall, 6.87, 7, u, ut, -5.5, 5.5);
glaze(G1, "z", -4.95, .5, 5.5, u, ut, 3); glaze(G1, "x", 5.45, -5, 7, u, ut, 7);
box(G1, M.wall, -5, 7, u, ut, -5.5, -5.38);
box(G1, M.wall, -5, 7, u, ut, .44, .56); box(G1, M.wall, -5, 7, u, ut, -.76, -.64); box(G1, M.wall, 1.34, 1.46, u, ut, .5, 5.4);
box(G1, M.wall, -2.06, -1.94, u, ut, -5.5, -.7); box(G1, M.wall, 3.44, 3.56, u, ut, -5.5, -.7);
for (const x of [-3.4, 2.4, 4.6]) box(G1, M.walnut, x, x + .9, u, u + 2.15, .57, .6);
for (const x of [-3.9, .4, 4.2]) box(G1, M.walnut, x, x + .9, u, u + 2.15, -.64, -.61);
box(G1, M.tile, -4.87, -2.06, u, u + .015, -5.38, -.76, false); box(G1, M.tile, 3.56, 6.87, u, u + .015, -5.38, -.76, false);
bath(G1, -4.85, -2.1, u, -5.35, -.8); bath(G1, 3.6, 6.85, u, -5.35, -.8);
bed(G1, -1.4, u, 1.75, 0, 2); bed(G1, 4.2, u, 1.75, 0, 1.7); bed(G1, .7, u, -4.2, 0, 1.6);
box(G1, M.rug, -3.1, .3, u, u + .02, 1.5, 3.7, false); box(G1, M.rug, 2.7, 5.7, u, u + .02, 1.5, 3.6, false); box(G1, M.rug, -.8, 2.2, u, u + .02, -4.2, -2.2, false);
// cedar fins + balustrade on the balcony edge
for (let x = 4.6; x < 7.3; x += .2) box(G1, M.cedar, x, x + .07, u - .02, ut, 6.45, 6.6);
{ const g = box(G1, M.glass, -5.2, 4.5, u, u + 1, 6.5, 6.52, false); g.receiveShadow = false; box(G1, M.frame, -5.2, 4.5, u + 1, u + 1.04, 6.48, 6.54); }
for (const x of [-4.75, 1.05, 1.55]) for (let i = 0; i < 5; i++) box(G1, M.linen, x + i * .08, x + i * .08 + .06, u, ut - .05, 5.12 + (i % 2) * .06, 5.24 + (i % 2) * .06);
lamp(G1, -1.8, u + 2.3, 3.4, 18, 11); lamp(G1, 4.2, u + 2.3, 3.4, 18, 11);
glow(G0, "bed", 3.03, 5.85, 0, 1.06, 5.38); glow(G1, "bed", -5, 1.34, u, .56, 5.4); glow(G1, "bed", 1.46, 6.87, u, .56, 5.4); glow(G1, "bed", -1.94, 3.44, u, -5.38, -.76);
glow(G0, "bath", 1.65, 5.85, .015, -1.44, .94); glow(G1, "bath", -4.87, -2.06, u + .015, -5.38, -.76); glow(G1, "bath", 3.56, 6.87, u + .015, -5.38, -.76);
// roof
box(G2, M.render, -5.9, 7.9, ut + .02, ut + .4, -6.2, 7); box(G2, M.walnut, -5.85, 7.85, ut, ut + .02, -6.15, 6.95, false); box(G2, M.stone, -5.6, 7.6, ut + .4, ut + .44, -5.9, 6.7);
box(G2, M.render, 3.6, 5, ut + .4, ut + 1.3, -3.4, -2);

// pool
box(scene, M.stone, -8.8, -1.2, -.42, -.1, 10, 15.4); { const w = box(scene, M.water, -8.4, -1.6, -.12, -.08, 10.4, 15, false); }
for (const z of [11.2, 13]) { box(scene, M.linen, .1, 1, -.1, .18, z, z + 1.9); const b = box(scene, M.linen, .1, 1, .12, .22, z - .6, z + .1); b.rotation.x = .7; }
for (let i = 0; i < 6; i++) { box(scene, M.lamp, 1.2, 1.28, -.3, .12, 6.6 + i * 1.5, 6.68 + i * 1.5, false); }

// ---------- land ----------
const nz = (x, z) => Math.sin(x * .021 + 1.3) * Math.cos(z * .026 + .4) + .5 * Math.sin(x * .05 + z * .043) + .25 * Math.sin(x * .11 - z * .09 + 2);
const ground = (x, z) => {
  const d = Math.hypot(x, z * 1.05), k = smooth(24, 150, d);
  const back = smooth(20, -120, z);
  return -.42 + k * ((nz(x, z) + 1.1) * mix(17, 11, back) * (0.5 + back * .5) ) - smooth(18, 70, -z) * (1 - smooth(70, 130, -z)) * 7;
};
{ const g = new THREE.PlaneGeometry(700, 700, 260, 260); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const m = std({ map: tex(512, 512, speckle(105, 24, 25, 14, 14000), 70, 70), roughness: 1, envMapIntensity: .3 });
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; scene.add(o); }
{ // conifers and round alders, instanced
  const con = [], ald = [];
  for (let i = 0; i < 2600 && con.length < 900; i++) {
    const a = rnd() * 6.283, r = 22 + Math.pow(rnd(), 1.3) * 200, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (z > 0 && Math.abs(x) < 20 + z * .2) continue; if (z < 0 && Math.abs(x + 3) < 9 - z * .4 && z > -95) continue;
    con.push([x, z, 5 + rnd() * 7]);
  }
  for (const [x, z, s] of [[-11.5, 1, 6.2], [-13, -6, 7.5], [10.5, 3, 6], [12.5, -4, 7.8], [9.6, 9.5, 4.2], [-13.5, 9, 5], [15, 8, 6], [-9.5, -10, 6.5], [9, -10, 7]]) ald.push([x, z, s]);
  const o3 = new THREE.Object3D(), col = new THREE.Color();
  const tiers = 4, cone = new THREE.ConeGeometry(1, 1, 9), cm = std({ color: 0xffffff, roughness: 1, envMapIntensity: .3, flatShading: true });
  const im = new THREE.InstancedMesh(cone, cm, con.length * tiers);
  con.forEach(([x, z, s], i) => { const y = ground(x, z), l = .1 + rnd() * .05; for (let k = 0; k < tiers; k++) {
    o3.position.set(x, y + s * (.27 + k * .2), z); const w = s * (.21 - k * .042); o3.scale.set(w, s * .36, w); o3.rotation.y = rnd() * 6; o3.updateMatrix(); im.setMatrixAt(i * tiers + k, o3.matrix); im.setColorAt(i * tiers + k, col.setHSL(.38, .28, l + k * .015)); } });
  im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false; scene.add(im);
  const leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), std({ color: 0xffffff, roughness: 1, flatShading: true, envMapIntensity: .3 }), ald.length * 26); let n = 0;
  for (const [x, z, s] of ald) { const y = -.4;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.07, .15, s * .6, 8), M.dark); tr.position.set(x, y + s * .3, z); tr.castShadow = true; scene.add(tr);
    for (let k = 0; k < 26; k++) { const a = rnd() * 6.28, e = rnd() * 2 - 1, r = s * .2 * Math.sqrt(1 - e * e) * (.6 + rnd() * .5); o3.position.set(x + Math.cos(a) * r, y + s * .72 + e * s * .28, z + Math.sin(a) * r); const q = s * (.07 + rnd() * .06); o3.scale.set(q, q * .85, q); o3.rotation.set(rnd() * 6, rnd() * 6, 0); o3.updateMatrix(); leaf.setMatrixAt(n, o3.matrix); leaf.setColorAt(n++, col.setHSL(.26 + rnd() * .05, .32, .2 + rnd() * .09)); } }
  leaf.castShadow = true; leaf.receiveShadow = true; leaf.frustumCulled = false; scene.add(leaf);
  // planting along the terrace
  const sh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), leaf.material, 70);
  for (let i = 0; i < 70; i++) { const s = .28 + rnd() * .35; const side = i % 2; o3.position.set(side ? 4.6 + rnd() * 3 : -9.4 - rnd() * .8, -.25, side ? 6.3 + rnd() * 1.6 : -5 + rnd() * 14); o3.scale.set(s, s * .8, s); o3.rotation.set(rnd() * 6, rnd() * 6, 0); o3.updateMatrix(); sh.setMatrixAt(i, o3.matrix); sh.setColorAt(i, col.setHSL(.27 + rnd() * .07, .28, .16 + rnd() * .12)); }
  sh.castShadow = sh.receiveShadow = true; scene.add(sh);
}

// ---------- sky and light ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sun: { value: new THREE.Vector3() }, stars: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 32), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: "varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `varying vec3 d; uniform vec3 top,hor,sunC,sun; uniform float stars;
    float hs(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
    void main(){ vec3 n=normalize(d); float e=max(n.y,0.); vec3 c=mix(hor,top,pow(clamp(e*1.55,0.,1.),.62));
      float s=max(dot(n,normalize(sun)),0.); c+=sunC*(pow(s,6.)*.35+pow(s,60.)*.5);
      vec3 g=n*170.; vec3 id=floor(g); float r=hs(id); float st=step(.992,r)*smoothstep(.5,.0,length(fract(g)-.5));
      c+=st*stars*smoothstep(.08,.35,n.y);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
scene.add(sky);
const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(3072, 3072);
Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 22, bottom: -14, near: 1, far: 120 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
scene.add(sun, sun.target); const hemi = new THREE.HemisphereLight(0xffffff, 0x4a4a38, 1); scene.add(hemi);

const C = (x) => new THREE.Color(x);
const MOOD = {
  dusk:  { top: C(0x24406a), hor: C(0xf0935a), sunC: C(0xff8a3c), dir: [-60, 13, -70], sun: C(0xffa56a), si: 1.5, hemi: C(0x8fa3c4), hi: 1.0, fog: C(0xb57f6c), exp: .92, lamp: 1, stars: 0, env: .55, water: .28 },
  day:   { top: C(0x4d8fc4), hor: C(0xdcebee), sunC: C(0xfff0cc), dir: [-46, 40, -30], sun: C(0xffefd2), si: 4.2, hemi: C(0xdfeaf2), hi: 2.5, fog: C(0xc3d6d6), exp: 1.0, lamp: .06, stars: 0, env: .8, water: .15 },
  night: { top: C(0x060d1f), hor: C(0x24405c), sunC: C(0x1d3550), dir: [40, 46, 50], sun: C(0x86a5dc), si: .65, hemi: C(0x41597f), hi: .62, fog: C(0x1c3146), exp: 1.08, lamp: 1.45, stars: 1, env: .22, water: .55 },
};
const st = { top: C(0), hor: C(0), sunC: C(0), sun: C(0), hemi: C(0), fog: C(0) };
function mood(a, b, k, sweep) {
  for (const c of ["top", "hor", "sunC", "sun", "hemi", "fog"]) st[c].copy(a[c]).lerp(b[c], k);
  const n = (p) => mix(a[p], b[p], k), d = a.dir.map((v, i) => mix(v, b.dir[i], k));
  const ca = Math.cos(sweep), sa = Math.sin(sweep), x = d[0] * ca - d[2] * sa, z = d[0] * sa + d[2] * ca;
  skyU.top.value.copy(st.top); skyU.hor.value.copy(st.hor); skyU.sunC.value.copy(st.sunC); skyU.sun.value.set(x, d[1], z); skyU.stars.value = n("stars");
  sun.position.set(x, d[1], z).normalize().multiplyScalar(60); sun.color.copy(st.sun); sun.intensity = n("si");
  hemi.color.copy(st.hemi); hemi.intensity = n("hi"); scene.fog.color.copy(st.fog); renderer.toneMappingExposure = n("exp");
  scene.environmentIntensity = n("env"); M.water.emissiveIntensity = n("water"); return n("lamp");
}

// ---------- camera path: smooth curve through keyed poses ----------
//      t     position              target             fov
const K = [
  [0.0,  [-15.5, 1.7, 26],     [0.6, 6.3, 0],     46],
  [3.4,  [-10, 1.8, 24],       [0.3, 6.1, 0],     45],
  [6.0,  [-5.4, 1.75, 20.6],   [-.7, 6.3, 0],    48],
  [7.3,  [-2.1, 1.6, 7.6],     [-2.2, 2.3, -4],   56],
  [8.3,  [-.7, 1.6, 4.9],    [-3.3, 1.95, -4],  62],
  [10.4, [.2, 1.6, 4.2],     [-4.2, 1.9, -3.4],   62],
  [11.4, [-1.6, 1.9, 9.5],     [-1.4, 3.6, -2],   56],
  [12.8, [-16.5, 24, 32.5],      [.7, 9.6, .4],     46],
  [15.6, [-12.5, 26, 34],       [.7, 9.5, .4],     46],
  [17.4, [-9.5, 2.4, 26],      [.6, 6.6, 0],      45],
  [21.0, [-7.8, 1.9, 24.8],    [.6, 6.5, 0],      45],
];
function track(get, t) {
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const tm = (j) => { if (j <= 0 || j >= K.length - 1) return 0;
    const a = (get(K[j]) - get(K[j - 1])) / (K[j][0] - K[j - 1][0]), b = (get(K[j + 1]) - get(K[j])) / (K[j + 1][0] - K[j][0]);
    return a * b <= 0 ? 0 : 2 * a * b / (a + b); }; // monotone: never overshoots a pose
  const t0 = K[i][0], d = K[i + 1][0] - t0, s = clamp((t - t0) / d), s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * get(K[i]) + (s3 - 2 * s2 + s) * d * tm(i) + (-2 * s3 + 3 * s2) * get(K[i + 1]) + (s3 - s2) * d * tm(i + 1);
}
const pose = (n, t) => [0, 1, 2].map((a) => track((k) => k[n][a], t));

function renderAt(t) {
  const toDay = smooth(6.4, 8.2, t), toNight = smooth(15.5, 17.4, t);
  const sweep = mix(-.35, .12, smooth(7.6, 11.4, t)) * toDay;
  const L = toNight > 0 ? mood(MOOD.day, MOOD.night, toNight, sweep * (1 - toNight)) : mood(MOOD.dusk, MOOD.day, toDay, sweep);
  // rooms come on one after another in the opening
  const on = [-0.6, 1.45, 1.9, 0.6, 1.05];
  lamps.forEach((o, i) => { o.l.intensity = o.power * L * smooth(on[i], on[i] + .35, t); });
  M.lamp.emissiveIntensity = mix(.4, 2.2, clamp(L)) * smooth(.1, .5, t);
  const e = smooth(10.7, 12.7, t) * (1 - smooth(15.4, 17.0, t));
  G1.position.y = 6 * e; G2.position.y = 34 * smooth(10.5, 12.5, t) * (1 - smooth(15.6, 17.2, t));
  const pulse = (a, b) => smooth(a, a + .4, t) * (1 - smooth(b, b + .3, t));
  for (const [k, a, b] of [["bed", 12.6, 13.6], ["bath", 13.7, 14.7]]) roomGlow[k].forEach((r, i) => {
    const p = pulse(a + i * .1, b); r.f.visible = r.v.visible = p > .001; r.f.material.opacity = p * .85; r.v.material.opacity = p * .3; });
  camera.position.set(...pose(1, t)); camera.lookAt(...pose(2, t)); camera.fov = track((k) => k[3], t); camera.updateProjectionMatrix();
  sky.position.copy(camera.position);
  renderer.render(scene, camera);
}

// soft environment for glass and water reflections
{ mood(MOOD.dusk, MOOD.day, .55, 0); const es = new THREE.Scene(); es.add(sky.clone()); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, .02).texture; pm.dispose(); }

window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady.house = renderer.compileAsync(scene, camera).then(() => renderAt(window.__houseT || 0));
window.addEventListener("hf-seek", (ev) => { window.__houseT = ev.detail.time; renderAt(ev.detail.time); });
window.__renderHouse = renderAt;
