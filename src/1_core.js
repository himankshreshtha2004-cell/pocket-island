import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ---------- utilities ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const TAU = Math.PI * 2, PI = Math.PI;
let _uc = 0;
const uid = () => Date.now().toString(36).slice(-5) + (_uc++).toString(36) + Math.random().toString(36).slice(2, 5);
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const loadSub = t => { const e = $('#loadSub'); if (e) e.textContent = t; };

/* ---------- renderer ---------- */
const canvas = $('#world');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('#loadText').textContent = 'Your browser could not start 3D graphics';
  loadSub('Pocket Island needs WebGL. Try another browser or turn on hardware acceleration.');
  throw e;
}
const LOWP = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, LOWP ? 1.6 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.3, 500);
const clock = new THREE.Clock();
const world = new THREE.Group(); scene.add(world);        // placed objects
const fxRoot = new THREE.Group(); scene.add(fxRoot);      // particles, rings

/* ---------- lights ---------- */
const hemi = new THREE.HemisphereLight(0xdcefff, 0x9c8a66, 0.85);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(LOWP ? 1536 : 2048, LOWP ? 1536 : 2048);
Object.assign(sun.shadow.camera, { left: -23, right: 23, top: 23, bottom: -23, near: 1, far: 140 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035;
scene.add(hemi, sun, sun.target);
const fill = new THREE.DirectionalLight(0xbfdcff, 0.35); fill.position.set(-20, 14, -10); scene.add(fill);
// fixed pool of point lights for lamps at night (fixed count avoids shader recompiles)
const lampPool = [];
for (let i = 0; i < 8; i++) { const l = new THREE.PointLight(0xffc27a, 0, 5.5, 1.6); l.position.set(0, -50, 0); scene.add(l); lampPool.push(l); }

/* ---------- sky dome ---------- */
const skyU = { top: { value: new THREE.Color('#7fc4e6') }, mid: { value: new THREE.Color('#bfe3ee') }, bot: { value: new THREE.Color('#e9f1e6') }, sunDir: { value: new THREE.Vector3(0.5, 0.6, 0.3) }, sunCol: { value: new THREE.Color('#fff2c9') }, glow: { value: 0.5 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(320, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top,mid,bot,sunCol,sunDir; uniform float glow; varying vec3 vP;
   void main(){ float h=vP.y; vec3 c = h>0.0 ? mix(mid,top,smoothstep(0.0,0.55,h)) : mix(mid,bot,smoothstep(0.0,-0.2,h));
     float s=max(dot(normalize(vP),normalize(sunDir)),0.0); c += sunCol*(pow(s,8.0)*0.35+pow(s,200.0)*0.8)*glow;
     gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`
}));
sky.renderOrder = -10; scene.add(sky);
// stars
const stars = (() => {
  const g = new THREE.BufferGeometry(), n = 900, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const th = rand(0, TAU), ph = Math.acos(rand(0.08, 1)); p.set([Math.sin(ph) * Math.cos(th) * 300, Math.cos(ph) * 300, Math.sin(ph) * Math.sin(th) * 300], i * 3); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ color: 0xfff6dd, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  const s = new THREE.Points(g, m); s.renderOrder = -9; scene.add(s); return s;
})();
// moon
const moon = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff4da, fog: false, transparent: true, opacity: 0 }));
scene.add(moon);
scene.fog = new THREE.Fog(0xcfe8ee, 90, 260);

/* ---------- environment map (soft studio-sky reflections) ---------- */
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
const envU = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() } };
envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: envU,
  vertexShader: 'varying float h; void main(){h=normalize(position).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform vec3 top,bot; varying float h; void main(){gl_FragColor=vec4(mix(bot,top,smoothstep(-0.3,0.6,h)),1.);}' })));
let envRT = null;
function rebuildEnv(top, bot) {
  envU.top.value.set(top); envU.bot.value.set(bot);
  const rt = pmrem.fromScene(envScene, 0.04);
  if (envRT) envRT.dispose(); envRT = rt; scene.environment = rt.texture;
}

/* ---------- procedural textures ---------- */
const TEX = new Map();
function canvasTex(key, size, draw, rep = 1) {
  if (TEX.has(key)) return TEX.get(key);
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); draw(g, size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; TEX.set(key, t); return t;
}
function noiseFill(g, s, lo, hi, n, r0 = 1, r1 = 3, rng = Math.random) {
  for (let i = 0; i < n; i++) { const v = Math.floor(lerp(lo, hi, rng()) * 255); g.fillStyle = `rgba(${v},${v},${v},${0.25 + rng() * 0.4})`; g.beginPath(); g.arc(rng() * s, rng() * s, lerp(r0, r1, rng()), 0, TAU); g.fill(); }
}
// grayscale detail maps tinted by material.color
const DETAIL = {
  wood: g => { const s = 256, r = mulberry(7); g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); for (let i = 0; i < 46; i++) { const y = r() * s, v = Math.floor(205 + r() * 40); g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= s; x += 16) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 3); g.stroke(); } },
  fabric: g => { const s = 128; g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); for (let i = 0; i < s; i += 3) { g.fillStyle = 'rgba(0,0,0,0.045)'; g.fillRect(i, 0, 1, s); g.fillRect(0, i, s, 1); } noiseFill(g, s, 0.85, 1, 60, 0.5, 1.5, mulberry(3)); },
  leather: g => { const s = 128; g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); noiseFill(g, s, 0.82, 0.97, 300, 0.6, 2, mulberry(5)); },
  stone: g => { const s = 256; g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); noiseFill(g, s, 0.72, 0.95, 500, 1, 4, mulberry(11)); },
  rattan: g => { const s = 128; g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 16) for (let x = 0; x < s; x += 16) { const o = ((x + y) / 16) % 2; g.fillStyle = o ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(x + 8, y + 8, o ? 7 : 3, o ? 3 : 7, 0, 0, TAU); g.fill(); } },
  ceramic: null, painted: null, metal: null
};
const MATKIND = {
  wood: { r: 0.72, m: 0, label: 'Natural wood' }, painted: { r: 0.62, m: 0, label: 'Painted wood' }, fabric: { r: 0.95, m: 0, label: 'Fabric' },
  leather: { r: 0.5, m: 0, label: 'Leather' }, stone: { r: 0.93, m: 0, label: 'Stone' }, ceramic: { r: 0.32, m: 0, label: 'Ceramic' },
  metal: { r: 0.36, m: 0.65, label: 'Metal' }, rattan: { r: 0.85, m: 0, label: 'Rattan' }
};
const PATTERNS = ['plain', 'stripes', 'checks', 'dots', 'geometric', 'botanical', 'abstract'];
const PATLABEL = { plain: 'Plain', stripes: 'Stripes', checks: 'Checks', dots: 'Polka dots', geometric: 'Geometric', botanical: 'Botanical', abstract: 'Abstract' };
function drawPattern(g, s, p, c1, c2) {
  g.fillStyle = c1; g.fillRect(0, 0, s, s); g.fillStyle = c2; g.strokeStyle = c2;
  if (p === 'stripes') { for (let x = 0; x < s; x += 32) g.fillRect(x, 0, 14, s); }
  else if (p === 'checks') { g.globalAlpha = 0.55; for (let x = 0; x < s; x += 32) g.fillRect(x, 0, 16, s); for (let y = 0; y < s; y += 32) g.fillRect(0, y, s, 16); g.globalAlpha = 1; }
  else if (p === 'dots') { for (let y = 0; y < s; y += 32) for (let x = 0; x < s; x += 32) { g.beginPath(); g.arc(x + ((y / 32) % 2 ? 16 : 0) + 8, y + 16, 6.5, 0, TAU); g.fill(); } }
  else if (p === 'geometric') { g.lineWidth = 5; for (let y = 0; y < s; y += 32) { g.beginPath(); for (let x = 0; x <= s; x += 32) { g.lineTo(x, y + 6); g.lineTo(x + 16, y + 24); } g.stroke(); } }
  else if (p === 'botanical') { const r = mulberry(21); for (let i = 0; i < 26; i++) { const x = r() * s, y = r() * s, a = r() * TAU; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 13, 5, 0, 0, TAU); g.fill(); g.globalAlpha = 0.5; g.fillRect(-15, -0.8, 30, 1.6); g.globalAlpha = 1; g.restore(); } }
  else if (p === 'abstract') { const r = mulberry(4); g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { g.beginPath(); const x = r() * s, y = r() * s; if (i % 3 === 0) { g.arc(x, y, 10 + r() * 22, 0, PI * (1 + r())); g.stroke(); } else if (i % 3 === 1) { g.globalAlpha = 0.6; g.arc(x, y, 8 + r() * 12, 0, TAU); g.fill(); g.globalAlpha = 1; } else { g.moveTo(x, y); g.quadraticCurveTo(x + 30, y - 30, x + 50, y + 10); g.stroke(); } } }
}
function patternTex(p, c1, c2, kind) {
  return canvasTex(`p:${p}:${c1}:${c2}:${kind}`, 256, (g, s) => {
    drawPattern(g, s, p, c1, c2);
    if (DETAIL[kind]) { const d = detailTex(kind).image; g.globalCompositeOperation = 'multiply'; g.drawImage(d, 0, 0, s, s); g.globalCompositeOperation = 'source-over'; }
  }, 2);
}
function detailTex(kind) { if (!DETAIL[kind]) return null; return canvasTex('d:' + kind, kind === 'wood' || kind === 'stone' ? 256 : 128, DETAIL[kind], kind === 'fabric' ? 3 : 1); }
function patternSwatch(p, c1 = '#F5E9D3', c2 = '#477653') { const c = document.createElement('canvas'); c.width = 80; c.height = 56; const g = c.getContext('2d'); g.scale(80 / 128, 56 / 128 * 1.6); drawPattern(g, 128, p, c1, c2); return c; }

/* ---------- snow: every lit material whitens on upward faces as snow settles ---------- */
const SNOW_U = { value: 0 };
const SNOW_GLSL = `
  float sUp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
  float sAmt = uSnowK * min(1.0, uSnow * 1.6) * smoothstep(0.9 - 0.55 * uSnow, 1.0 - 0.4 * uSnow, sUp);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.94, 0.96, 1.0), sAmt);`;
THREE.MeshStandardMaterial.prototype.onBeforeCompile = function (sh) {
  sh.uniforms.uSnow = SNOW_U; sh.uniforms.uSnowK = this.userData.snowU || (this.userData.snowU = { value: 1 });
  sh.fragmentShader = 'uniform float uSnow; uniform float uSnowK;\n' + sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + SNOW_GLSL);
};
const setSnowK = (m, v) => { if (!m) return; (m.userData.snowU || (m.userData.snowU = { value: v })).value = v; };
/* ---------- materials ---------- */
const tweens = [];
function tween(dur, fn, done) { tweens.push({ t: 0, dur, fn, done }); }
function paintMat(m, p, animate = true) {
  const k = MATKIND[p.m] || MATKIND.painted;
  m.roughness = k.r; m.metalness = k.m; m.envMapIntensity = p.m === 'metal' ? 1.0 : 0.55;
  const target = new THREE.Color();
  if (p.p && p.p !== 'plain') { m.map = patternTex(p.p, p.c, p.c2 || '#F5E9D3', p.m); target.set('#ffffff'); }
  else { m.map = detailTex(p.m); target.set(p.c); }
  m.needsUpdate = true;
  if (animate) { const from = m.color.clone(); tween(0.4, t => m.color.copy(from).lerp(target, smooth(0, 1, t))); }
  else m.color.copy(target);
}
const SH = {}; // shared non-paintable materials
function sharedMats() {
  const S = (c, r = 0.8, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, envMapIntensity: 0.5 }, o));
  Object.assign(SH, {
    _eye: S('#2b2f2d', 0.35), _white: S('#fbf6ec', 0.6), _dark: S('#3c4340', 0.7), _black: S('#2a2e2c', 0.6),
    _glass: new THREE.MeshStandardMaterial({ color: '#cfe9ef', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.35, envMapIntensity: 1.2, depthWrite: false }),
    _window: S('#bfe0ea', 0.25, { emissive: new THREE.Color('#ffc36b'), emissiveIntensity: 0 }),
    _glow: S('#fff1cf', 0.5, { emissive: new THREE.Color('#ffbf66'), emissiveIntensity: 0.15 }),
    _flame: new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.9 }),
    _flame2: new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.95 }),
    _screen: S('#33424a', 0.25, { emissive: new THREE.Color('#5fb2c9'), emissiveIntensity: 0.35 }),
    _water: S('#7fd0d6', 0.1, { transparent: true, opacity: 0.82, envMapIntensity: 1.1 }),
    _metal: S('#c9ccc8', 0.35, { metalness: 0.7 }), _gold: S('#d9b25a', 0.35, { metalness: 0.7 }),
    _soil: S('#7a5a3c', 0.95), _leaf: S('#5f9a5a', 0.85), _leaf2: S('#7fb36a', 0.85), _trunk: S('#8a6a48', 0.9),
    _cheek: S('#e7a48d', 0.8, { transparent: true, opacity: 0.55 }), _rope: S('#cdb48a', 0.95), _tire: S('#3d4442', 0.85),
    _red: S('#d06b55', 0.6), _orange: S('#e59a49', 0.6), _yellow: S('#ecc557', 0.6), _green: S('#79a85c', 0.7), _cream: S('#f5e9d3', 0.75), _pink: S('#e9a7a0', 0.7), _blue: S('#799cb8', 0.6)
  });
  for (const [k, m] of Object.entries(SH)) if (m.isMeshStandardMaterial) setSnowK(m, ['_leaf', '_leaf2', '_trunk'].includes(k) ? 1 : 0);
}
sharedMats();

/* ---------- geometry cache + helpers ---------- */
const GC = new Map();
const G = (key, fn) => { let g = GC.get(key); if (!g) { g = fn(); GC.set(key, g); } return g; };
const rbox = (w, h, d, r = 0.05) => { r = Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002); return G(`rb${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.max(r, 0.002))); };
const cylG = (rt, rb, h, s = 22) => G(`cy${rt},${rb},${h},${s}`, () => new THREE.CylinderGeometry(rt, rb, h, s));
const sphG = (r, ws = 16, hs = 11) => G(`sp${r},${ws},${hs}`, () => new THREE.SphereGeometry(r, ws, hs));
const capG = (r, l, s = 14) => G(`ca${r},${l},${s}`, () => new THREE.CapsuleGeometry(r, l, 5, s));
const torG = (R, r, arc = TAU, rs = 12, ts = 32) => G(`to${R},${r},${arc},${rs},${ts}`, () => new THREE.TorusGeometry(R, r, rs, ts, arc));
const coneG = (r, h, s = 22) => G(`co${r},${h},${s}`, () => new THREE.ConeGeometry(r, h, s));
const latheG = (key, pts, s = 28) => G('la' + key, () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), s));
const dodG = (r, d = 1) => G(`do${r},${d}`, () => new THREE.DodecahedronGeometry(r, d));
const extG = (key, shapeFn, depth, bevel = 0.03) => G('ex' + key, () => { const g = new THREE.ExtrudeGeometry(shapeFn(), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 18 }); g.translate(0, 0, -depth / 2); return g; });

/* Kit: builds one object; parts tagged with paint slots */
class Kit {
  constructor(def, rec) { this.def = def; this.rec = rec || {}; this.g = new THREE.Group(); this.mats = {}; this.stack = [this.g]; this.anims = []; this.lights = []; this.seats = []; }
  get cur() { return this.stack[this.stack.length - 1]; }
  mat(slot) {
    if (slot && slot[0] === '_') return SH[slot];
    if (!this.mats[slot]) { const m = new THREE.MeshStandardMaterial({ roughness: 0.8, envMapIntensity: 0.55 }); m.userData.slot = slot; this.mats[slot] = m; }
    return this.mats[slot];
  }
  m(geo, s, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const mesh = new THREE.Mesh(geo, typeof s === 'string' ? this.mat(s) : s);
    mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz); mesh.scale.set(sx, sy, sz);
    mesh.castShadow = true; mesh.receiveShadow = true; if (typeof s === 'string') mesh.userData.slot = s;
    this.cur.add(mesh); return mesh;
  }
  b(w, h, d, s, x, y, z, ry = 0, r = 0.05) { return this.m(rbox(w, h, d, r), s, x, y, z, 0, ry); }
  c(rt, rb, h, s, x, y, z, rx = 0, rz = 0, seg = 22) { return this.m(cylG(rt, rb, h, seg), s, x, y, z, rx, 0, rz); }
  s(r, s, x, y, z, sx = 1, sy = 1, sz = 1) { return this.m(sphG(r), s, x, y, z, 0, 0, 0, sx, sy, sz); }
  p(r, l, s, x, y, z, rx = 0, rz = 0) { return this.m(capG(r, l), s, x, y, z, rx, 0, rz); }
  t(R, r, arc, s, x, y, z, rx = 0, ry = 0, rz = 0) { return this.m(torG(R, r, arc), s, x, y, z, rx, ry, rz); }
  n(r, h, s, x, y, z, seg = 22, rx = 0, rz = 0) { return this.m(coneG(r, h, seg), s, x, y, z, rx, 0, rz); }
  push(x = 0, y = 0, z = 0, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; this.cur.add(g); this.stack.push(g); return g; }
  pop() { this.stack.pop(); }
  surf(mesh) { mesh.userData.surface = true; return mesh; }
  anim(fn, touchesMeshes) { this.anims.push(fn); if (touchesMeshes) this.noMerge = true; }
  light(x, y, z, color = 0xffc27a) { this.lights.push(new THREE.Vector3(x, y, z)); }
  seat(x, y, z, ry = 0, kind = 'sit') { this.seats.push({ p: new THREE.Vector3(x, y, z), ry, kind }); }
}
// shorthand for horizontal arc torus centred toward -z
const arcRot = arc => [-PI / 2, 0, PI / 2 - arc / 2];

/* merge each group's static child meshes per material: far fewer draw calls, no lag */
function mergeKit(k) {
  const groups = []; k.g.traverse(n => { if (!n.isMesh) groups.push(n); });
  for (const grp of groups) {
    const buckets = new Map();
    for (const m of grp.children) {
      if (!m.isMesh || m.userData.keep || m.children.length || !m.material || Array.isArray(m.material)) continue;
      m.updateMatrix(); if (m.matrix.determinant() <= 0) continue;
      const key = m.material.uuid + (m.userData.surface ? 's' : '') + (m.castShadow ? 'c' : '');
      let b = buckets.get(key); if (!b) buckets.set(key, b = []); b.push(m);
    }
    for (const list of buckets.values()) {
      if (list.length < 2) continue;
      const geos = list.map(m => { let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal' && a !== 'uv') g.deleteAttribute(a); if (!g.attributes.normal) g.computeVertexNormals(); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); g.clearGroups(); g.morphAttributes = {}; g.applyMatrix4(m.matrix); return g; });
      let mg = null; try { mg = mergeGeometries(geos, false); } catch (e) { mg = null; } geos.forEach(g => g.dispose()); if (!mg) continue;
      mg.computeBoundingSphere(); mg.computeBoundingBox();
      const mesh = new THREE.Mesh(mg, list[0].material); mesh.userData = Object.assign({}, list[0].userData, { merged: true }); mesh.castShadow = list[0].castShadow; mesh.receiveShadow = true;
      for (const m of list) grp.remove(m); grp.add(mesh);
    }
  }
}
