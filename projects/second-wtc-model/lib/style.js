// The architect's model: plaster-white city, soft green-grey trees, colour only on what is being talked about.
import * as T from "three";
export const INK = "#16342f", SOFT = "rgba(22,52,47,.66)", PAPER = "223,229,230", CLAY = 0xc9683f, SAND = 0xd9a487, CLAY_TEXT = "#a8481f", LAKE = 0x8fb7c2;
const hx = h => new T.Color(h), PLASTER = hx(0xf4f5f3), SAGE = hx(0xa9bdb0);
function light(sc) { sc.traverse(o => { if (o.isHemisphereLight) { o.color.set(0xffffff); o.groundColor.set(0xc9d2d4); o.intensity = 2.3; } if (o.isDirectionalLight) { o.color.set(0xfff6ea); o.intensity = 2.5; o.position.set(-120, 120, 60); o.shadow.radius = 5; o.shadow.needsUpdate = true; } }); }
function instances(sc) { const c = new T.Color(), h = {}; sc.traverse(o => { if (!o.isInstancedMesh || !o.instanceColor) return; const tree = o.geometry.type === "IcosahedronGeometry"; for (let i = 0; i < o.count; i++) { o.getColorAt(i, c); c.getHSL(h); o.setColorAt(i, tree ? SAGE.clone().multiplyScalar(.85 + h.l * .48) : PLASTER.clone().multiplyScalar(.93 + h.l * .07)); } o.instanceColor.needsUpdate = true; }); }
const canvasTex = b => { const t = new T.CanvasTexture(b); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
export function plaster(sc) { // city or township
  light(sc); instances(sc); sc.background = hx(0xdfe5e6); sc.fog.color = hx(0xdfe5e6); sc.fog.near = 330; sc.fog.far = 720;
  sc.traverse(o => { if (o.isMesh && o.material.map && o.geometry.type === "PlaneGeometry") { const a = o.material.map.image, b = document.createElement("canvas"); b.width = a.width; b.height = a.height; const q = b.getContext("2d"); q.filter = "grayscale(1) contrast(.45) brightness(1.42)"; q.drawImage(a, 0, 0); q.filter = "none"; q.globalCompositeOperation = "multiply"; q.fillStyle = "#e3e9e9"; q.fillRect(0, 0, b.width, b.height); if (o.material.transparent) { q.globalCompositeOperation = "destination-in"; q.drawImage(a, 0, 0); } o.material = o.material.clone(); o.material.map = canvasTex(b); }
    if (o.isMesh && o.geometry.type === "ShapeGeometry") { o.material.emissive.set(0); sc.userData.lake = o.material; } });
}
export function plasterTower(sc) {
  light(sc); instances(sc); const sky = document.createElement("canvas"); sky.width = 8; sky.height = 512; const q = sky.getContext("2d"), l = q.createLinearGradient(0, 0, 0, 512); l.addColorStop(0, "#d9e1e3"); l.addColorStop(1, "#e8eded"); q.fillStyle = l; q.fillRect(0, 0, 8, 512); sc.background = canvasTex(sky);
  const seen = new Set(); sc.traverse(o => { if (!o.isMesh || o.isInstancedMesh || seen.has(o.material)) return; const m = o.material; seen.add(m);
    if (m.isShaderMaterial) { sc.userData.glass = m; m.uniforms.uN = { value: 0 }; m.uniforms.uW = { value: 0 }; m.fragmentShader = m.fragmentShader.replace("uniform float uR,uX;", "uniform float uR,uX,uN,uW;").replace(/float edge = [^\n]*\n/, "float pr = clamp(uN-fl,0.,1.), edge = vU.x < pr ? 1. : -1.; if (edge > 0.) discard; float lip = smoothstep(.03,0.,vU.x-pr)*step(.001,pr);\n").replace(/c\+=smoothstep\(-\.03[^;]*;/, "")
      .replace(/gl_FragColor=[^\n]*\n/, `float win=smoothstep(.1,.16,f.x)*smoothstep(.95,.89,f.x)*smoothstep(.2,.26,f.y)*smoothstep(.9,.84,f.y); float L=dot(c,vec3(.25,.5,.25));
      vec3 clay=mix(vec3(.63,.18,.06),vec3(.36,.085,.03),win*(.75+.25*h(i))); vec3 pl=mix(vec3(.80,.83,.82),vec3(.50,.57,.59),win*(.7+.3*h(i)))+(L-.3)*.12;
      vec3 o=mix(clay+(L-.3)*.1,pl,uW); o=mix(o,vec3(1.,.86,.74),lip*.7); gl_FragColor=vec4(o,1.);\n`); m.needsUpdate = true; return; }
    if (m.isMeshBasicMaterial && m.map) { const a = m.map.image, b = document.createElement("canvas"); b.width = a.width; b.height = a.height; const z = b.getContext("2d"); z.filter = "grayscale(1) contrast(.8) brightness(1.55)"; z.drawImage(a, 0, 0); z.filter = "none"; z.globalCompositeOperation = "multiply"; z.fillStyle = "#f6b491"; z.fillRect(0, 0, b.width, b.height); o.material = new T.MeshBasicMaterial({ map: canvasTex(b) }); return; }
    if (m.vertexColors) { const c = o.geometry.attributes.color; for (let j = 0; j < c.count; j++) { const L = new T.Color().fromBufferAttribute(c, j).getHSL({}).l; hx(0xb9cccf).multiplyScalar(.85 + L * .35).toArray(c.array, j * 3); } return; }
    if (m.isMeshLambertMaterial) { const h = m.color.getHSL({}); m.color.set(h.h > .2 && h.h < .4 && h.s > .2 ? 0xb3c6b8 : 0xf0f3f2); if (m.emissive.r > 0) m.emissive.set(0xc9d6d9); } });
}
