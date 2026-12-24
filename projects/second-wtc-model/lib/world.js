// The 3D sets: a city, a township on farmland, and the tower seen from the front. Drawn from scratch; not a survey map.
import * as T from "three";
export const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, t) => { t = cl((t - a) / (b - a)); return t * t * (3 - 2 * t); };
export const back = x => { x = cl(x); const c = 1.4; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const col = h => new T.Color(h), pick = (r, a) => a[Math.floor(r() * a.length)];

// one material for every building: windows on the walls, a parapet on the roof, darker near the ground
function buildingMat() {
  const m = new T.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP; varying vec3 vNo; varying vec3 vS;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
      #ifdef USE_INSTANCING
      vS = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      #else
      vS = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
      #endif
      vP = position * vS; vNo = normal;`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vP; varying vec3 vNo; varying vec3 vS;")
      .replace("#include <color_fragment>", `#include <color_fragment>
      if (abs(vNo.y) < .5) {
        float u = abs(vNo.x) > .5 ? vP.z : vP.x; vec2 g = vec2(u / 1.5, vP.y / 1.7), f = fract(g), w = fwidth(g);
        float k = smoothstep(.2, .2 + w.x + .02, f.x) * smoothstep(.8, .8 - w.x - .02, f.x) * smoothstep(.28, .28 + w.y + .02, f.y) * smoothstep(.78, .78 - w.y - .02, f.y);
        k = mix(k, .3, clamp(max(w.x, w.y) * 1.4 - .3, 0., 1.));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.36, .46, .56), k * .85);
        diffuseColor.rgb *= mix(.66, 1., smoothstep(0., 4., vP.y));
      } else {
        float d = min(vS.x * .5 - abs(vP.x), vS.z * .5 - abs(vP.z));
        diffuseColor.rgb *= d < .4 ? 1.1 : .9;
        vec2 q = floor(vP.xz / 1.7); float h = fract(sin(dot(q, vec2(12.9, 78.2)) + vS.x * 7.) * 43758.5);
        if (d > .9 && h > .84) diffuseColor.rgb *= h > .92 ? .62 : 1.14;
      }`);
  };
  return m;
}
const box = new T.BoxGeometry(1, 1, 1); box.translate(0, .5, 0);
const O = new T.Object3D();
function boxes(list, mat) {
  const m = new T.InstancedMesh(box, mat, list.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  list.forEach((b, i) => { O.position.set(b.x, b.y || 0, b.z); O.rotation.set(0, b.r || 0, 0); O.scale.set(b.w, Math.max(.001, b.h), b.d); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, col(b.c)); });
  return m;
}
function trees(list) {
  const g = new T.IcosahedronGeometry(1, 0); const m = new T.InstancedMesh(g, new T.MeshLambertMaterial({ flatShading: true }), list.length);
  m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
  list.forEach((b, i) => { O.position.set(b.x, b.s * .8, b.z); O.rotation.set(b.s, b.x, b.z); O.scale.set(b.s, b.s * .95, b.s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, col(b.c || 0x4d7a35)); });
  return m;
}
const GREENS = [0x4b7a34, 0x5a8a3c, 0x3f6b2e, 0x6b9445, 0x527f38];
function lights(scene, size, dir = [-90, 150, 70]) {
  scene.add(new T.HemisphereLight(0xdcecff, 0xa58d6c, 1.75));
  const s = new T.DirectionalLight(0xffedcf, 3.1); s.position.set(...dir); s.castShadow = true; s.shadow.mapSize.set(4096, 4096);
  Object.assign(s.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 700 }); s.shadow.bias = -.0006; s.shadow.normalBias = .35; s.shadow.autoUpdate = false; s.shadow.needsUpdate = true;
  scene.add(s); return s;
}
function ground(w, h, px, paint) {
  const c = document.createElement("canvas"); c.width = Math.round(w * px); c.height = Math.round(h * px); const g = c.getContext("2d");
  g.scale(px, px); g.translate(w / 2, h / 2); paint(g);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}
const road = (g, pts, w, dash = true) => { const p = () => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); }; g.lineJoin = g.lineCap = "round"; g.setLineDash([]);
  g.strokeStyle = "#c9bda8"; g.lineWidth = w + 1.6; p(); g.strokeStyle = "#7f7d7c"; g.lineWidth = w; p(); if (dash) { g.strokeStyle = "#ded8cc"; g.lineWidth = .28; g.setLineDash([2, 2.4]); p(); g.setLineDash([]); } };

// ---------------------------------------------------------------- the city around the first tower
export const CAMPUS = [
  { id: "homes", name: "Homes", x: 28, z: 45, w: 9, d: 10, h: 24, c: 0xf0a35c, many: [[-14, 0], [0, 1], [14, 0]], ly: 25 },
  { id: "wtc", name: "World Trade Center", x: 27, z: -8, w: 30, d: 11, h: 43, c: 0x3f9bd8, r: -.12, ly: 44 },
  { id: "hotel", name: "Sheraton", x: -21, z: -26, w: 27, d: 14, h: 27, c: 0xa98be8, ly: 28 },
  { id: "mall", name: "Orion Mall", x: -26, z: 12, w: 30, d: 31, h: 11, c: 0xf3c65a, ly: 12 },
  { id: "hospital", name: "Hospital", x: 3, z: -45, w: 17, d: 12, h: 17, c: 0xf08aa6, ly: 18 },
];
const METRO = z => -58 + 16 * Math.sin((z + 60) / 95) - Math.max(0, -z - 90) * .18;
export function city() {
  const scene = new T.Scene(); scene.background = col(0xcfdde4); scene.fog = new T.Fog(0xcfdde4, 380, 820);
  const r = rnd(11), sun = lights(scene, 300), W = 640, H = 1000, rot = -.2, cs = Math.cos(rot), sn = Math.sin(rot);
  const inCampus = (x, z, m = 0) => x > -50 - m && x < 54 + m && z > -56 - m && z < 56 + m;
  const nearMetro = (x, z, m) => Math.abs(x - METRO(z)) < m, cross = (x, z, m) => Math.abs(z + 68 + x * .16) < m || Math.abs(z - 66 + x * .1) < m || Math.abs(x - 64 - z * .08) < m;
  const homes = [], tr = [], lots = [], BX = 40, BZ = 25, CREAM = [0xf1e3cd, 0xe9d6ba, 0xf6eddd, 0xdccbb2, 0xe6dccd, 0xefe0d0, 0xd8c4a8, 0xf4e7d8, 0xe3b48f, 0xcfd3d4];
  for (let i = -11; i <= 11; i++) for (let j = -24; j <= 24; j++) {
    const kind = r(), cx = i * BX, cz = j * BZ; lots.push([cx, cz, kind]);
    const put = (lx, lz, w, d, h, c) => { const x = (cx + lx) * cs + (cz + lz) * sn, z = -(cx + lx) * sn + (cz + lz) * cs, m = Math.max(w, d) * .7;
      if (Math.abs(x) > W / 2 - 8 || Math.abs(z) > H / 2 - 8 || inCampus(x, z, m + 2) || nearMetro(x, z, m + 6) || cross(x, z, m + 4)) return; homes.push({ x, z, w, d, h, r: rot, c }); };
    const tree = (lx, lz, s) => { const x = (cx + lx) * cs + (cz + lz) * sn, z = -(cx + lx) * sn + (cz + lz) * cs; if (Math.abs(x) < W / 2 && Math.abs(z) < H / 2 && !inCampus(x, z, 2) && !nearMetro(x, z, 7) && !cross(x, z, 5)) tr.push({ x, z, s, c: pick(r, GREENS) }); };
    if (kind < .05) { for (let k = 0; k < 22; k++) tree((r() - .5) * 32, (r() - .5) * 18, 1.4 + r() * 1.5); continue; }
    if (kind < .2) { put(-9, 0, 14, 13, 7 + r() * 16, pick(r, [0xe9e6df, 0xd5dade, 0xf2ead9])); put(9, 1, 13, 14, 6 + r() * 10, pick(r, CREAM)); for (let k = 0; k < 6; k++) tree((r() - .5) * 35, r() < .5 ? -10 : 10, 1.2 + r()); continue; }
    if (kind < .235) { put(-8, 0, 9, 9, 30 + r() * 16, 0xe5ddd2); put(8, 0, 9, 9, 28 + r() * 14, 0xcfd6dc); continue; }
    for (let a = 0; a < 5; a++) for (let b = 0; b < 2; b++) { if (r() < .06) { tree(-14.4 + a * 7.2, b ? 5 : -5, 1.8); continue; } put(-14.4 + a * 7.2, b ? 5.1 : -5.1, 5.5 + r() * 1, 7.6 + r() * 1.6, 3.4 + Math.floor(r() * 4) * 1.7, pick(r, CREAM)); }
    for (let k = 0; k < 5; k++) tree(-18 + r() * 36, r() < .5 ? -11.3 : 11.3, .9 + r() * .8);
  }
  scene.add(ground(W, H, 5, g => {
    g.fillStyle = "#8d8a86"; g.fillRect(-W / 2, -H / 2, W, H); g.save(); g.rotate(-rot);
    for (const [x, z, k] of lots) { g.fillStyle = k < .05 ? "#7f9d55" : k < .2 ? "#b9b1a0" : "#b5a88f"; g.fillRect(x - BX / 2 + 1.7, z - BZ / 2 + 1.7, BX - 3.4, BZ - 3.4); } g.restore();
    const line = f => { const p = []; for (let i = -52; i <= 52; i++) p.push(f(i * 10)); return p; };
    road(g, line(x => [x, -68 - x * .16]), 10); road(g, line(x => [x, 66 - x * .1]), 8); road(g, line(z => [64 + z * .08, z]), 8); road(g, line(z => [METRO(z), z]), 11);
    g.fillStyle = "#b8ad97"; g.fillRect(-49, -56, 103, 111); g.fillStyle = "#8fae5f"; g.fillRect(-46, -53, 97, 105);
    g.fillStyle = "#cfc4ae"; g.fillRect(-46, -8, 97, 5); g.fillRect(-46, 28, 97, 4); g.fillRect(-4, -53, 5, 105); g.fillRect(-44, -5, 38, 34); g.fillRect(9, -18, 38, 22);
  }));
  const M = buildingMat(); scene.add(boxes(homes, M));
  for (let i = 0; i < 330; i++) { const a = r(), x = -47 + r() * 98, z = a < .3 ? 53 : a < .6 ? -53 : a < .8 ? 29.5 : -5.5; tr.push({ x, z, s: 1.2 + r() * .9, c: pick(r, GREENS) }); }
  for (let i = 0; i < 26; i++) { const k = i / 26, e = [[5, 8], [44, 14], [12, 27]], q = Math.floor(k * 3), f = k * 3 - q, A = e[q], B = e[(q + 1) % 3]; tr.push({ x: mix(A[0], B[0], f), z: mix(A[1], B[1], f), s: 1.1, c: pick(r, GREENS) }); }
  scene.add(trees(tr));
  const lk = new T.Shape([new T.Vector2(8, -9.5), new T.Vector2(41, -14.5), new T.Vector2(13, -25.5)]), lake = new T.Mesh(new T.ShapeGeometry(lk), new T.MeshLambertMaterial({ color: 0x2f8fb0, emissive: 0x1f7fb0, emissiveIntensity: 0 })); lake.rotation.x = -Math.PI / 2; lake.position.y = .12; lake.receiveShadow = true; scene.add(lake);
  // elevated metro
  const deck = [], pil = []; for (let z = -480; z < 480; z += 5) { const a = Math.atan2(METRO(z + 5) - METRO(z), 5); deck.push({ x: METRO(z + 2.5), z: z + 2.5, y: 7, w: 7, d: 5.4, h: 1, r: a, c: 0xb9b8b4 }); if (z % 20 === 0) pil.push({ x: METRO(z), z, w: 1.8, d: 1.8, h: 7, c: 0xa3a29e }); }
  const flat = new T.MeshLambertMaterial(); scene.add(boxes(deck, flat), boxes(pil, flat));
  const car = Array.from({ length: 8 }, () => ({ x: 0, z: 0, y: 8, w: 3, d: 8.6, h: 3, c: 0xe8eef0 })), train = boxes(car, M); scene.add(train);
  // the campus
  const parts = {};
  for (const b of CAMPUS) {
    const grp = new T.Group(), base = col(b.id === "wtc" ? 0x5d9fae : 0xeee6d8), mat = buildingMat(); mat.color.copy(base); mat.emissive = col(b.c);
    const lineM = new T.LineBasicMaterial({ color: col(b.c).lerp(col(0xffffff), .45), transparent: true });
    for (const [ox, oz] of b.many || [[0, 0]]) { const m = new T.Mesh(box, mat); m.castShadow = m.receiveShadow = true; m.position.set(ox, 0, oz); m.scale.set(b.w, b.h, b.d); const e = new T.LineSegments(new T.EdgesGeometry(box), lineM); e.scale.setScalar(1.004); m.add(e); grp.add(m);
      const top = new T.Mesh(box, mat); top.position.set(ox, b.h, oz); top.scale.set(b.w * .4, 1.6, b.d * .45); top.castShadow = true; grp.add(top); }
    grp.position.set(b.x, 0, b.z); grp.rotation.y = b.r || 0; scene.add(grp); parts[b.id] = { grp, mat, lineM, base, tint: col(b.c), b };
  }
  // the spike of people
  const sg = new T.PlaneGeometry(110, 110, 220, 220); sg.rotateX(-Math.PI / 2);
  const sm = new T.ShaderMaterial({ uniforms: { uA: { value: 0 }, uT: { value: 0 } }, transparent: true, vertexShader: `
    uniform float uA, uT; varying float vH; varying vec3 vW; varying float vR;
    float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+vec2(1),vec2(127.1,311.7))))*43758.5453); return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y); }
    void main(){ vec3 p=position; float r=length(p.xz); vR = r + 9.*n2(p.xz*.16); float ridge=n2(p.xz*.55)*.65+n2(p.xz*1.5)*.35;
      float h = 66.*exp(-r*.3) + 34.*exp(-r*.13)*pow(ridge,2.2)*1.7 + 2.4*n2(p.xz*.3+uT*.6);
      h *= uA * smoothstep(46.*sqrt(uA)+.01, 18.*sqrt(uA), vR); p.y = h + .4; vH = h; vec4 w = modelMatrix*vec4(p,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uA; varying float vH; varying vec3 vW; varying float vR;
    void main(){ vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if(n.y<0.) n=-n; float l = max(0., dot(n, normalize(vec3(-.5,.75,.45))));
      vec3 c = mix(vec3(.13,.36,.85), vec3(.02,.07,.36), smoothstep(4.,48.,vH)); c = mix(c, vec3(.45,.75,1.), smoothstep(56.,92.,vH)); c *= .5 + .85*l; c += pow(l,14.)*.35;
      float a = smoothstep(46.*sqrt(uA)+.02, 40.*sqrt(uA), vR) * step(.01,uA); if(a<.02) discard; gl_FragColor = vec4(c, a*.95);
      #include <colorspace_fragment>
    }` });
  const spike = new T.Mesh(sg, sm); spike.position.set(27, 0, -8); spike.frustumCulled = false; scene.add(spike);
  let key = "";
  // grow: {id: 0..1}, tint: {id: 0..1}, lake 0..1, spike 0..1
  scene.userData.set = (t, s) => {
    car.forEach((c, i) => { const z = ((t * 26 + 60) % 420) - 200 + i * 9; O.position.set(METRO(z), 8, z); O.rotation.set(0, Math.atan2(METRO(z + 4) - METRO(z - 4), 8), 0); O.scale.set(3, 3, 8.6); O.updateMatrix(); train.setMatrixAt(i, O.matrix); }); train.instanceMatrix.needsUpdate = true;
    let k = ""; for (const id in parts) { const p = parts[id], g = s.grow[id] ?? 1, v = s.tint[id] ?? 0; p.grp.visible = g > .004; p.grp.scale.y = Math.max(.004, g); p.mat.color.copy(p.base).lerp(p.tint, v * .7); p.mat.emissiveIntensity = v * .22; p.lineM.opacity = v; k += g.toFixed(3) + ","; }
    lake.material.emissiveIntensity = (s.lake || 0) * .7; sm.uniforms.uA.value = s.spike || 0; sm.uniforms.uT.value = t; spike.visible = s.spike > .004;
    if (s.spike > 0) parts.wtc.grp.visible = false; k += parts.wtc.grp.visible; if (k !== key) { key = k; sun.shadow.needsUpdate = true; }
  };
  return scene;
}

// ---------------------------------------------------------------- farmland that becomes a township
export const SITE = [
  { id: "homes", name: "Homes", x: -20, z: 24, y: 40 }, { id: "offices", name: "Offices", x: 27, z: -46, y: 16 }, { id: "hospital", name: "Hospital", x: 36, z: 4, y: 22 },
  { id: "hotel", name: "Hotel", x: 30, z: 44, y: 32 }, { id: "wtc", name: "New WTC", x: -26, z: -32, y: 46 },
];
export function township() {
  const scene = new T.Scene(); scene.background = col(0xd9dfd8); scene.fog = new T.Fog(0xd9dfd8, 380, 800);
  const r = rnd(5), sun = lights(scene, 230, [-80, 130, 60]), W = 760, H = 900, fields = [], tr = [], far = [];
  const inSite = (x, z, m = 0) => Math.abs(x) < 50 + m && Math.abs(z) < 68 + m;
  const cut = (x, y, w, h, d) => { if (d > 0 && (w > 38 || h > 38 || r() < .72)) { const k = .3 + r() * .4; w > h ? (cut(x, y, w * k, h, d - 1), cut(x + w * k, y, w * (1 - k), h, d - 1)) : (cut(x, y, w, h * k, d - 1), cut(x, y + h * k, w, h * (1 - k), d - 1)); } else fields.push([x, y, w, h, pick(r, ["#8aa24f", "#6f8f43", "#a9a35a", "#c08a55", "#b0713f", "#9c8f4f", "#5f7f3b", "#c79c66", "#7d9a4a"]), r()]); };
  cut(-W / 2, -H / 2, W, H, 10);
  const mk = done => g => {
    for (const [x, y, w, h, c, a] of fields) { g.fillStyle = c; g.fillRect(x, y, w + .5, h + .5); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = a < .5 ? "rgba(60,50,20,.16)" : "rgba(255,240,200,.13)"; g.lineWidth = .7; g.beginPath(); for (let i = -h; i < w + h; i += 2.6) a < .5 ? (g.moveTo(x, y + i), g.lineTo(x + w, y + i)) : (g.moveTo(x + i, y), g.lineTo(x + i, y + h)); g.stroke(); g.restore(); }
    const R = [[[-60, -450], [-58, 450]], [[60, -450], [62, 450]], [[-380, 78], [380, 74]], [[-380, -84], [380, -80]]]; R.forEach(p => road(g, p, 8));
    g.fillStyle = done ? "#a6b277" : "#c39363"; g.fillRect(-52, -72, 106, 142);
    if (!done) { for (let i = 0; i < 260; i++) { g.fillStyle = r() < .5 ? "rgba(120,80,45,.18)" : "rgba(235,200,150,.2)"; g.beginPath(); g.ellipse(-50 + r() * 100, -68 + r() * 134, 2 + r() * 9, 1 + r() * 4, r() * 3, 0, 7); g.fill(); } g.strokeStyle = "rgba(110,75,45,.5)"; g.lineWidth = .5; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(-50, -60 + i * 11); g.bezierCurveTo(-10, -70 + i * 12, 10, -50 + i * 10, 50, -62 + i * 11); g.stroke(); } }
    else { road(g, [[1, -72], [1, 70]], 6); road(g, [[-52, -12], [54, -12]], 5); road(g, [[-52, 58], [54, 58]], 4, false); g.strokeStyle = "#ded3bd"; g.lineWidth = 3; g.beginPath(); g.arc(-26, 22, 21, 0, 7); g.stroke(); g.beginPath(); g.arc(28, 22, 13, 0, 7); g.stroke(); g.fillStyle = "#3f9fc4"; g.beginPath(); g.ellipse(28, 22, 9, 6.5, .3, 0, 7); g.fill(); g.beginPath(); g.ellipse(-26, 22, 7, 7, 0, 0, 7); g.fill(); g.fillStyle = "#7fa04c"; for (const [x, y, w, h] of [[-48, -8, 16, 8], [8, -8, 14, 8], [-14, 40, 12, 14], [8, 46, 10, 9]]) g.fillRect(x, y, w, h); }
  };
  scene.add(ground(W, H, 4.5, mk(false)));
  const lawn = ground(106, 142, 12, g => { g.beginPath(); g.rect(-53, -71, 106, 142); g.clip(); g.translate(-1, 1); mk(true)(g); }); lawn.position.set(1, .06, -1); lawn.material.transparent = true; scene.add(lawn);
  for (const [x, y, w, h, , a] of fields) { const n = Math.floor((w + h) / 5); for (let i = 0; i < n; i++) { const s = r() < .5, px = s ? x + r() * w : x, pz = s ? y : y + r() * h; if (!inSite(px, pz, 14) && Math.abs(Math.abs(px) - 60) > 7 && Math.abs(Math.abs(pz) - 79) > 9) tr.push({ x: px, z: pz, s: 1.3 + r() * 2, c: pick(r, GREENS) }); } }
  for (let z = -440; z < 440; z += 7) for (const x of [-66, -53, 54, 67]) if (Math.abs(Math.abs(z) - 78) > 9) tr.push({ x: x + r(), z: z + r() * 2, s: 1.5, c: pick(r, GREENS) });
  scene.add(trees(tr));
  for (let i = 0; i < 90; i++) { const a = i < 40, x = a ? 92 + r() * 60 : -300 + r() * 600, z = a ? -70 + r() * 150 : -300 + r() * 190; if (!inSite(x, z, 30) && Math.abs(Math.abs(x) - 60) > 14 && Math.abs(z + 82) > 14) far.push({ x, z, w: a ? 14 + r() * 14 : 6, d: a ? 10 + r() * 10 : 6, h: 3 + r() * 4, c: pick(r, [0xefece4, 0xdcd9d0, 0xe5c9a8]) }); }
  const M = buildingMat(); scene.add(boxes(far, M));
  const B = [], put = (id, x, z, w, d, h, c = 0xf3f1ec, rr = 0) => B.push({ id, x, z, w, d, h, c, r: rr, k: 0 });
  const ring = (id, cx, cz, R, n, w, d, h, a0 = 0, a1 = 6.283, c) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n; put(id, cx + Math.cos(a) * R, cz + Math.sin(a) * R, w, d, typeof h === "function" ? h(i) : h, c, -a + Math.PI / 2); } };
  ring("homes", -26, 22, 15, 7, 9, 7.5, i => 27 + (i * 7 % 11), .3, 6.58); put("homes", -40, 50, 10, 8, 30); put("homes", -22, 52, 10, 8, 26); put("homes", -42, -2, 10, 8, 25); put("homes", -10, 3, 9, 8, 29);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) put("offices", 14 + i * 14, -61 + j * 15, 11, 11, 10 + (i * 5 + j * 3) % 7, 0xeef2f4);
  put("wtc", -28, -36, 26, 10, 44, 0x4fa7b8, .15); put("wtc", -28, -54, 34, 12, 8); put("wtc", -28, -20, 22, 6, 6);
  put("hospital", 36, -1, 22, 10, 18, 0xf6f4f0); put("hospital", 43, 7, 8, 9, 13, 0xf6dfe2);
  ring("hotel", 28, 22, 18, 9, 7.4, 6, 9, .3, 2.9, 0xf4ead8); put("hotel", 38, 48, 14, 10, 30, 0xf4ead8); put("hotel", 22, 50, 12, 9, 8);
  const st = []; for (let i = 0; i < 420; i++) { const x = -50 + r() * 102, z = -70 + r() * 138; if (B.some(b => Math.hypot(b.x - x, b.z - z) < Math.max(b.w, b.d) * .68) || Math.abs(x - 1) < 4.5 || Math.abs(z + 12) < 4 || Math.hypot(x - 28, z - 22) < 11) continue; st.push({ x, z, s: 1.1 + r() * .9, c: pick(r, GREENS) }); }
  const siteTrees = trees(st); scene.add(siteTrees);
  const bm = boxes(B, M); scene.add(bm); let key = "";
  // grow: {id: 0..1}, lit: id highlighted
  scene.userData.set = (t, s) => {
    let k = ""; const n = {}; B.forEach((b, i) => { n[b.id] = (n[b.id] || 0) + 1; const g = back(((s.grow[b.id] ?? 0) * 1.7 - (n[b.id] - 1) * .07) / .9), h = b.h * Math.max(.0005, g), v = (s.lit || {})[b.id] || 0; O.position.set(b.x, g < .004 ? -3 : 0, b.z); O.rotation.set(0, b.r, 0); O.scale.set(b.w, h, b.d); O.updateMatrix(); bm.setMatrixAt(i, O.matrix); bm.setColorAt(i, col(b.c).lerp(col(0xffb938), v * .85)); k += h.toFixed(1); });
    bm.instanceMatrix.needsUpdate = true; bm.instanceColor.needsUpdate = true; const g = s.green ?? 0; lawn.material.opacity = g; lawn.visible = g > .01; siteTrees.visible = g > .02; siteTrees.scale.y = Math.max(.01, g); k += g.toFixed(2);
    if (k !== key) { key = k; sun.shadow.needsUpdate = true; }
  };
  return scene;
}

// ---------------------------------------------------------------- the tower, close, that opens to show its floors
export const FL = 30, TH = 60, TW = 42, FH = TH / FL;
export function tower() {
  const scene = new T.Scene(), r = rnd(3), sky = document.createElement("canvas"); sky.width = 8; sky.height = 512; const q = sky.getContext("2d"), gr = q.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#1558c4"); gr.addColorStop(.5, "#3d8fe6"); gr.addColorStop(.85, "#a9d6f7"); gr.addColorStop(1, "#dceefa"); q.fillStyle = gr; q.fillRect(0, 0, 8, 512);
  const st = new T.CanvasTexture(sky); st.colorSpace = T.SRGBColorSpace; scene.background = st; const sun = lights(scene, 75, [-50, 90, 90]);
  const curve = u => -5 * Math.cos((u - .5) * Math.PI) , P = (u, y, o = 0) => [(u - .5) * TW, y, curve(u) + o];
  const sheet = (y0, y1, o, nu = 48, nv = 1) => { const g = new T.PlaneGeometry(1, 1, nu, nv), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) + .5, v = a.getY(i) + .5; a.setXYZ(i, ...P(u, mix(y0, y1, v), o)); } g.computeVertexNormals(); return g; };
  // offices behind the glass
  const c = document.createElement("canvas"); c.width = 2048; c.height = 3000; const g = c.getContext("2d"), fh = 100;
  for (let f = 0; f < FL; f++) { const y = 3000 - (f + 1) * fh, am = f < 18, rr = rnd(f + 40); g.fillStyle = am ? "#1d3f63" : "#8a5a16"; g.fillRect(0, y, 2048, fh); let x = 0;
    while (x < 2048) { const w = 110 + rr() * 210, lit = rr(); const lg = g.createLinearGradient(0, y, 0, y + fh); lg.addColorStop(0, am ? (lit < .8 ? "#cfe9ff" : "#4f7fae") : (lit < .8 ? "#ffd98a" : "#b57a24")); lg.addColorStop(1, am ? "#4a7fb0" : "#c98a2c"); g.fillStyle = lg; g.fillRect(x + 5, y + 14, w - 10, fh - 22);
      g.fillStyle = am ? "#17324f" : "#5a3a0c"; for (let d = x + 18; d < x + w - 34; d += 40) { g.fillRect(d, y + 66, 28, 4); g.fillRect(d + 3, y + 70, 3, 20); g.fillRect(d + 22, y + 70, 3, 20); g.fillRect(d + 8, y + 52, 13, 10); if (rr() < .62) { g.beginPath(); g.arc(d + 32, y + 50, 5.5, 0, 7); g.fill(); g.fillRect(d + 26, y + 56, 12, 22); } }
      g.fillStyle = "#fff"; for (let d = x + 26; d < x + w - 26; d += 52) g.fillRect(d, y + 17, 26, 3); x += w; } }
  const it = new T.CanvasTexture(c); it.colorSpace = T.SRGBColorSpace; it.anisotropy = 8; const inner = new T.Mesh(sheet(0, TH, -2.4), new T.MeshBasicMaterial({ map: it })); scene.add(inner);
  for (let f = 0; f <= FL; f++) { const s = new T.Mesh(sheet(f * FH - .14, f * FH + .14, -.12), new T.MeshLambertMaterial({ color: 0xe8edf0 })), d = new T.Mesh(new T.BoxGeometry(TW, .22, 2.2), new T.MeshLambertMaterial({ color: 0xc9d2d8 })); d.position.set(0, f * FH, -4.6); scene.add(s); }
  // glass
  const gm = new T.ShaderMaterial({ transparent: true, uniforms: { uR: { value: 0 }, uX: { value: 0 } }, vertexShader: `varying vec2 vU; varying vec3 vW; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uR,uX; varying vec2 vU; varying vec3 vW; float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
    void main(){ vec2 g=vec2(vU.x*46.,vU.y*60.), i=floor(g), f=fract(g), w=fwidth(g); float fl=floor(vU.y*30.);
      float edge = uR*1.35 - vU.x - .22*h(vec2(fl,3.)) - .05*h(i); if (edge > 0.) discard;
      vec3 R=reflect(normalize(vW-cameraPosition), normalize(vec3((vU.x-.5)*-.6,0.,1.))); float sk=clamp(R.y*1.4+.45,0.,1.);
      vec3 c=mix(vec3(.02,.30,.36),vec3(.05,.52,.58),sk); c=mix(c,vec3(.02,.17,.24),h(i)*.4*step(.5,fract(fl*.5)+.2)); c=mix(c,vec3(.45,.88,.88),step(.965,h(i+7.))*.55);
      float bx=vU.x*9.+uX, b=floor(bx); float top=.2+.34*h(vec2(b,9.)); c=mix(c,vec3(.01,.13,.2),smoothstep(top+.004,top,vU.y)*.62); c=mix(c,vec3(.55,.9,.95),smoothstep(.05,.0,abs(fract(vU.x*1.1+vU.y*.32+uX*.25)-.5)-.05)*.16);
      float m=max(smoothstep(.05+w.x,.05,f.x),smoothstep(.09+w.y,.09,f.y)); c=mix(c,vec3(.55,.75,.78),m*.42); c+=smoothstep(-.03,0.,edge)*step(.001,uR)*vec3(.6,.9,1.);
      gl_FragColor=vec4(pow(c,vec3(1.35))*1.25,1.);
      #include <colorspace_fragment>
    }` });
  const glass = new T.Mesh(sheet(0, TH, .1), gm); scene.add(glass);
  const wh = new T.MeshLambertMaterial({ color: 0xf0f2f3 }), add = (geo, m, x, y, z, sh = true) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; scene.add(o); return o; };
  add(new T.BoxGeometry(1.2, TH + 2.6, 9), wh, -TW / 2 - .4, TH / 2 + .6, -3.4); add(new T.BoxGeometry(1.2, TH + 4.4, 9), wh, TW / 2 + .4, TH / 2 + 1.4, -3.4); add(new T.BoxGeometry(TW, TH, 3), new T.MeshLambertMaterial({ color: 0x1c4a5a }), 0, TH / 2, -9.4);
  const crown = new T.Mesh(sheet(TH, TH + 1.7, .9), wh); crown.material.side = T.DoubleSide; scene.add(crown);
  add(new T.PlaneGeometry(700, 700), new T.MeshLambertMaterial({ color: 0x86b04e }), 0, -.6, -100, false).rotation.x = -Math.PI / 2;
  add(new T.BoxGeometry(150, .3, 17), new T.MeshLambertMaterial({ color: 0xe0d8c8 }), 0, -.5, 12, false);
  const dome = add(new T.SphereGeometry(8, 28, 12, 0, 6.3, 0, 1.2), new T.MeshLambertMaterial({ color: 0xe9eef2, flatShading: true }), -9, -2.6, 5); dome.scale.set(1.5, .95, .8);
  // pool with faceted reflections
  const pg = new T.PlaneGeometry(120, 26, 30, 8); pg.rotateX(-Math.PI / 2); const pool = new T.Mesh(pg.toNonIndexed(), new T.MeshBasicMaterial({ vertexColors: true })); { const a = pool.geometry.attributes.position, cc = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i += 3) { const k = r(), cx = Math.abs(a.getX(i)), v = col(cx < 22 ? 0x14707f : 0x2c8fd0).lerp(col(cx < 22 ? 0x2aa0a8 : 0x86cdf2), k * .7); for (let j = 0; j < 3; j++) v.toArray(cc, (i + j) * 3); } pool.geometry.setAttribute("color", new T.BufferAttribute(cc, 3)); } pool.position.set(0, -.3, 40); scene.add(pool);
  add(new T.BoxGeometry(122, .7, 1), wh, 0, -.2, 26.6);
  const ico = new T.IcosahedronGeometry(1, 1), leaf = x => new T.MeshLambertMaterial({ color: x, flatShading: true }), L = [leaf(0x5d9a2f), leaf(0x74b03a), leaf(0x4c8428)];
  for (let i = 0; i < 26; i++) { const x = -55 + i * 4.4 + r(), z = 20 + r() * 3, s = 1.5 + r() * .7; const o = add(ico, L[i % 3], x, 2.1, z); o.scale.setScalar(s); o.rotation.set(r() * 3, r() * 3, 0); add(new T.CylinderGeometry(.16, .22, 2), new T.MeshLambertMaterial({ color: 0x6b4a2c }), x, .4, z); }
  for (const [X, Z, S] of [[25, 11, 1.15], [-30, 9, .8], [36, 4, .9]]) { add(new T.CylinderGeometry(.5 * S, .9 * S, 8 * S), new T.MeshLambertMaterial({ color: 0x5c4128 }), X, 3.5 * S, Z); for (let i = 0; i < 9; i++) { const o = add(ico, L[i % 3], X + (r() - .5) * 14 * S, (8 + r() * 2.6) * S, Z + (r() - .5) * 7 * S); o.scale.set(4 * S, 1.9 * S, 3.4 * S); o.rotation.y = r() * 6; } }
  const back2 = []; for (let i = 0; i < 70; i++) { const x = -170 + r() * 340; back2.push({ x, z: -60 - r() * 90, w: 8 + r() * 12, d: 9, h: 8 + r() * 20, c: pick(r, [0xe9dcc8, 0xd7dde2, 0xf1e8da]) }); } scene.add(boxes(back2, buildingMat()));
  const cloudM = new T.MeshLambertMaterial({ color: 0xffffff, flatShading: true, emissive: 0x9fc4e8, emissiveIntensity: .45 }), clouds = new T.Group(); for (let i = 0; i < 9; i++) { const cx = -130 + i * 33, cy = 48 + r() * 62; for (let k = 0; k < 5; k++) { const o = new T.Mesh(ico, cloudM); o.position.set(cx + (k - 2) * 6 + r() * 3, cy + r() * 3, -120); o.scale.set(7 + r() * 5, 4 + r() * 3.5, 5); o.rotation.y = r() * 6; clouds.add(o); } } scene.add(clouds);
  scene.userData.set = (t, s) => { gm.uniforms.uR.value = s.open || 0; gm.uniforms.uX.value = t * .12; clouds.position.x = t * 1.2 - 50; };
  scene.userData.at = (u, f) => new T.Vector3(...P(u, f * FH));
  return scene;
}
