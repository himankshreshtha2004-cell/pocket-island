/* ================= ENVIRONMENT ================= */
const TIMES = {
  morning: { sun: [-22, 13, 16], sunC: '#ffe0b8', sunI: 1.8, hs: '#d6e6ff', hg: '#a88f68', hI: 0.7, top: '#86bfe2', mid: '#f1dcc4', bot: '#f6e5cc', fog: '#e8ddcf', deep: '#3b93a8', shal: '#8bd8cf', nt: 0, exp: 0.9, eT: '#cfe3f2', eB: '#e9d6b8' },
  afternoon: { sun: [14, 26, 12], sunC: '#fff2dc', sunI: 2.05, hs: '#d4e8fa', hg: '#9a8762', hI: 0.7, top: '#5fb0de', mid: '#bfe2ee', bot: '#e2f0e8', fog: '#cfe6eb', deep: '#2f8fa6', shal: '#7fd6d2', nt: 0, exp: 0.9, eT: '#cfe8f6', eB: '#d8ccb0' },
  sunset: { sun: [22, 6, -8], sunC: '#ffb36b', sunI: 2.3, hs: '#f3c9a8', hg: '#8a6a5a', hI: 0.7, top: '#6d82bd', mid: '#f2ae86', bot: '#f6cf9c', fog: '#eebf9c', deep: '#3a7895', shal: '#c9b48c', nt: 0.25, exp: 0.92, eT: '#e9b896', eB: '#8a6f6a' },
  night: { sun: [-14, 22, -12], sunC: '#9fb6ff', sunI: 0.42, hs: '#3f5a92', hg: '#161c29', hI: 0.48, top: '#0b1630', mid: '#22345c', bot: '#2b3a59', fog: '#1d2943', deep: '#103449', shal: '#2a6474', nt: 1, exp: 1.0, eT: '#24325a', eB: '#0b0f18' }
};
const WEATHERS = { sunny: { cl: 0.35, dim: 1, rain: 0, fogN: 90, fogF: 260, grey: 0 }, cloudy: { cl: 1, dim: 0.66, rain: 0, fogN: 60, fogF: 210, grey: 0.35 }, rain: { cl: 1, dim: 0.5, rain: 1, fogN: 35, fogF: 140, grey: 0.55 }, mist: { cl: 0.55, dim: 0.78, rain: 0, fogN: 6, fogF: 58, grey: 0.25 }, snow: { cl: 0.95, dim: 0.72, rain: 0, snow: 1, fogN: 40, fogF: 170, grey: 0.5 } };
const ENV = { time: 'afternoon', weather: 'sunny', nightAmt: 0, rainAmt: 0, cloudAmt: 0.35, k: 1, envDirty: true, envAt: 0, snowAmt: 0, snowFall: 0 };
const envCur = {}; const envTgt = {};
const COLKEYS = ['sunC', 'hs', 'hg', 'top', 'mid', 'bot', 'fog', 'deep', 'shal', 'eT', 'eB'];
function envTarget() {
  const T = TIMES[ENV.time], W = WEATHERS[ENV.weather];
  for (const k of COLKEYS) { const c = new THREE.Color(T[k]); if (W.grey && k !== 'eB') { const g = (c.r + c.g + c.b) / 3; c.lerp(new THREE.Color(g, g, g * 1.05), W.grey); } envTgt[k] = c; }
  if (ENV.weather === 'mist') { envTgt.fog = new THREE.Color(ENV.time === 'night' ? '#2a3550' : '#dfe4e0').lerp(envTgt.fog, 0.3); }
  envTgt.sun = new THREE.Vector3(...T.sun); envTgt.sunI = T.sunI * W.dim; envTgt.hI = T.hI * (0.75 + W.dim * 0.25); envTgt.nt = T.nt; envTgt.exp = T.exp;
  if (ENV.weather === 'snow') { envTgt.top.lerp(new THREE.Color('#b9c8d8'), 0.5); envTgt.mid.lerp(new THREE.Color('#e3e9ef'), 0.5); envTgt.fog = new THREE.Color(ENV.time === 'night' ? '#2c3650' : '#dde4ea'); envTgt.sunC.lerp(new THREE.Color('#dfe8ff'), 0.4); }
  envTgt.snowF = W.snow || 0;
  envTgt.rain = W.rain; envTgt.cl = W.cl; envTgt.fogN = W.fogN; envTgt.fogF = W.fogF;
}
function setEnv(time, weather, instant) {
  if (time) ENV.time = time; if (weather) ENV.weather = weather; envTarget();
  if (instant || !envCur.sun) for (const k in envTgt) envCur[k] = envTgt[k].clone ? envTgt[k].clone() : envTgt[k];
  ENV.envDirty = true; ENV.envAt = performance.now() + (instant ? 0 : 1300); updateEnvButtons(); scheduleSave();
}
const PREFS = Object.assign({ autoW: true, autoT: false, wild: 'normal' }, (() => { try { return JSON.parse(LS.get('pocketIsland.prefs') || '{}'); } catch (e) { return {}; } })());
const savePrefs = () => LS.set('pocketIsland.prefs', JSON.stringify(PREFS));
let wTimer = rand(60, 110), tTimer = 110;
const WMSG = { snow: 'Snow is starting to fall — watch it settle', sunny: 'The sun is coming out', cloudy: 'Clouds are rolling in', rain: 'A gentle rain is starting', mist: 'A soft mist is drifting in' };
function stepAutoEnv(dt) {
  if (PREFS.autoW) { wTimer -= dt; if (wTimer <= 0) { wTimer = rand(70, 150); const opts = ['sunny', 'sunny', 'sunny', 'cloudy', 'cloudy', 'rain', 'rain', 'mist', 'snow'].filter(w => w !== ENV.weather); const w = pick(opts); setEnv(null, w); toast(WMSG[w]); } }
  if (PREFS.autoT) { tTimer -= dt; if (tTimer <= 0) { const order = ['morning', 'afternoon', 'sunset', 'night'], nx = order[(order.indexOf(ENV.time) + 1) % 4]; tTimer = nx === 'night' ? 80 : nx === 'sunset' ? 70 : 110; setEnv(nx, null); } }
}
function stepEnv(dt) {
  const a = 1 - Math.exp(-dt * 2.2);
  for (const k in envTgt) { const v = envTgt[k]; if (v.isColor || v.isVector3) envCur[k].lerp(v, a); else envCur[k] = lerp(envCur[k], v, a); }
  const c = envCur;
  sun.color.copy(c.sunC); sun.intensity = c.sunI; hemi.color.copy(c.hs); hemi.groundColor.copy(c.hg); hemi.intensity = c.hI;
  fill.intensity = 0.35 * (1 - c.nt * 0.6);
  const tgt = camCtl.target; sun.position.copy(c.sun).add(new THREE.Vector3(tgt.x * 0.5, 0, tgt.z * 0.5)); sun.target.position.set(tgt.x * 0.5, 0, tgt.z * 0.5);
  skyU.top.value.copy(c.top); skyU.mid.value.copy(c.mid); skyU.bot.value.copy(c.bot); skyU.sunDir.value.copy(c.sun).normalize(); skyU.sunCol.value.copy(c.sunC); skyU.glow.value = (1 - c.nt) * (1 - c.cl * 0.6);
  scene.fog.color.copy(c.fog); scene.fog.near = c.fogN; scene.fog.far = c.fogF;
  oceanU.uDeep.value.copy(c.deep); oceanU.uShallow.value.copy(c.shal); oceanU.uSunDir.value.copy(c.sun).normalize(); oceanU.uSunCol.value.copy(c.sunC).multiplyScalar(c.nt > 0.5 ? 0.8 : 1); oceanU.uSky.value.copy(c.mid);
  oceanU.uFoam.value.setRGB(0.97, 0.98, 0.96).multiplyScalar(1 - c.nt * 0.55);
  renderer.toneMappingExposure = c.exp;
  ENV.nightAmt = c.nt; ENV.rainAmt = c.rain; ENV.cloudAmt = c.cl; ENV.snowFall = c.snowF || 0;
  // snow settles slowly while it snows; melts slowly in grey weather, faster in sunshine (summer), slower at night
  if (ENV.weather === 'snow') ENV.snowAmt = Math.min(1, ENV.snowAmt + dt / 45);
  else if (ENV.snowAmt > 0) { const rate = ENV.weather === 'sunny' ? 1 / 35 : ENV.weather === 'rain' ? 1 / 55 : 1 / 130; ENV.snowAmt = Math.max(0, ENV.snowAmt - dt * rate * (ENV.nightAmt > 0.6 ? 0.45 : 1)); }
  SNOW_U.value = ENV.snowAmt; oceanU.uIce.value = smooth(0.35, 0.9, ENV.snowAmt);
  stars.material.opacity = smooth(0.5, 1, c.nt) * (1 - c.cl * 0.5); moon.material.opacity = smooth(0.6, 1, c.nt);
  moon.position.copy(c.sun).normalize().multiplyScalar(250);
  const glow = smooth(0.2, 0.8, c.nt); SH._window.emissiveIntensity = glow * 1.3 + (ENV.weather !== 'sunny' ? 0.15 : 0); SH._glow.emissiveIntensity = 0.15 + glow * 2.2; SH._screen.emissiveIntensity = 0.35 + glow * 0.6;
  if (ENV.envDirty && performance.now() >= ENV.envAt) { rebuildEnv(c.eT, c.eB); ENV.envDirty = false; }
}

/* clouds, rain, fireflies, ambient gulls */
const clouds = [];
{ const cm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 0.95, envMapIntensity: 0.3 });
  for (let i = 0; i < 12; i++) { const g = new THREE.Group(), r = mulberry(i + 40); const n = 4 + Math.floor(r() * 4); for (let j = 0; j < n; j++) { const m = new THREE.Mesh(sphG(1, 16, 10), cm); m.position.set((j - n / 2) * 1.1 + r() * 0.5, r() * 0.6, (r() - 0.5) * 1.2); m.scale.setScalar(0.9 + r() * 0.9); m.scale.y *= 0.75; g.add(m); } { const a = rand(0, TAU), rr = rand(40, 75); g.position.set(Math.cos(a) * rr, rand(9, 16), Math.sin(a) * rr); g.scale.setScalar(rand(1.6, 2.6)); } g.userData.sp = rand(0.3, 0.7); g.userData.i = i; scene.add(g); clouds.push(g); }
  clouds.mat = cm; }
const rain = (() => { const n = 1400, g = new THREE.BufferGeometry(), p = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = rand(-22, 22), y = rand(0, 20), z = rand(-22, 22); p.set([x, y, z, x - 0.05, y - 0.45, z], i * 6); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#cfe0ea', transparent: true, opacity: 0 })); l.frustumCulled = false; scene.add(l); return l; })();
const snowFx = (() => { const n = 1600, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), ph = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([rand(-22, 22), rand(0, 18), rand(-22, 22)], i * 3); ph[i] = rand(0, TAU); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const tex = canvasTex('flake', 32, (c, s) => { const gr = c.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, s, s); }); const m = new THREE.PointsMaterial({ size: 0.13, map: tex, transparent: true, opacity: 0, depthWrite: false }); const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.userData.ph = ph; scene.add(pts); return pts; })();
function glowTex(col) { return canvasTex('glow' + col, 64, (g, s) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, col); gr.addColorStop(0.35, col.replace('1)', '0.5)')); gr.addColorStop(1, col.replace('1)', '0)')); g.fillStyle = gr; g.fillRect(0, 0, s, s); }); }
const flies = (() => { const n = 70, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([rand(-10, 10), rand(0.5, 1.6), rand(-10, 10)], i * 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.PointsMaterial({ size: 0.22, map: glowTex('rgba(255,236,150,1)'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts); pts.userData.base = p.slice(); return pts; })();
const gulls = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); const m = SH._white; const b = new THREE.Mesh(capG(0.06, 0.16, 8), m); b.rotation.x = PI / 2; g.add(b); const wl = new THREE.Mesh(rbox(0.36, 0.02, 0.12, 0.01), m), wr = wl.clone(); wl.position.x = -0.2; wr.position.x = 0.2; g.add(wl, wr); g.userData = { wl, wr, r: rand(14, 22), h: rand(6, 9), sp: rand(0.12, 0.2) * (i % 2 ? 1 : -1), ph: rand(0, TAU) }; scene.add(g); gulls.push(g); }
function stepAmbient(dt, t) {
  for (const c of clouds) { { const a = Math.atan2(c.position.z, c.position.x) + c.userData.sp * dt * 0.006 * (ENV.weather === 'rain' ? 1.8 : 1), rr = Math.hypot(c.position.x, c.position.z); c.position.x = Math.cos(a) * rr; c.position.z = Math.sin(a) * rr; } c.visible = c.userData.i < Math.round(4 + ENV.cloudAmt * 8); }
  const grey = 1 - smooth(0.4, 1, ENV.cloudAmt) * 0.35 - ENV.rainAmt * 0.15; clouds.mat.color.setRGB(grey, grey, grey * 1.02).multiplyScalar(1 - ENV.nightAmt * 0.7);
  rain.material.opacity = ENV.rainAmt * 0.55; rain.visible = ENV.rainAmt > 0.02;
  if (rain.visible) { const p = rain.geometry.attributes.position, a = p.array, tg = camCtl.target; for (let i = 0; i < a.length; i += 6) { a[i + 1] -= dt * 16; a[i + 4] -= dt * 16; a[i] -= dt * 1.5; a[i + 3] -= dt * 1.5; if (a[i + 4] < -0.5) { const x = tg.x + rand(-22, 22), z = tg.z + rand(-22, 22), y = rand(12, 20); a[i] = x; a[i + 1] = y; a[i + 2] = z; a[i + 3] = x - 0.08; a[i + 4] = y - 0.45; a[i + 5] = z; } } p.needsUpdate = true; }
  snowFx.material.opacity = ENV.snowFall * 0.95; snowFx.visible = ENV.snowFall > 0.02;
  if (snowFx.visible) { const a = snowFx.geometry.attributes.position.array, ph = snowFx.userData.ph, tg = camCtl.target; for (let i = 0, j = 0; i < a.length; i += 3, j++) { a[i + 1] -= dt * (0.9 + (j % 5) * 0.12); a[i] += Math.sin(t * 0.8 + ph[j]) * dt * 0.35; a[i + 2] += Math.cos(t * 0.6 + ph[j]) * dt * 0.25; if (a[i + 1] < -0.3 || Math.abs(a[i] - tg.x) > 24 || Math.abs(a[i + 2] - tg.z) > 24) { a[i] = tg.x + rand(-22, 22); a[i + 1] = rand(10, 18); a[i + 2] = tg.z + rand(-22, 22); } } snowFx.geometry.attributes.position.needsUpdate = true; }
  flies.material.opacity = smooth(0.5, 1, ENV.nightAmt) * (1 - ENV.rainAmt);
  if (flies.material.opacity > 0.01) { const p = flies.geometry.attributes.position.array, b = flies.userData.base; for (let i = 0; i < p.length; i += 3) { p[i] = b[i] + Math.sin(t * 0.5 + i) * 0.8; p[i + 2] = b[i + 2] + Math.cos(t * 0.4 + i * 1.3) * 0.8; p[i + 1] = groundY(p[i], p[i + 2]) + 0.4 + Math.sin(t * 1.3 + i) * 0.35; } flies.geometry.attributes.position.needsUpdate = true; }
  for (const g of gulls) { const u = g.userData; u.ph += u.sp * dt; g.position.set(Math.cos(u.ph) * u.r, u.h + Math.sin(u.ph * 3) * 0.4, Math.sin(u.ph) * u.r); g.rotation.y = -u.ph + (u.sp > 0 ? 0 : PI); const f = Math.sin(t * 6 + u.r) * 0.5; u.wl.rotation.z = f; u.wr.rotation.z = -f; g.visible = ENV.nightAmt < 0.6 && ENV.rainAmt < 0.5; }
}

/* ================= FX particles ================= */
const FXTEX = {
  heart: () => canvasTex('fx-heart', 64, g => { g.fillStyle = '#E07A6A'; g.beginPath(); g.moveTo(32, 54); g.bezierCurveTo(4, 36, 6, 10, 22, 10); g.bezierCurveTo(28, 10, 32, 16, 32, 20); g.bezierCurveTo(32, 16, 36, 10, 42, 10); g.bezierCurveTo(58, 10, 60, 36, 32, 54); g.fill(); }),
  note: () => canvasTex('fx-note', 64, g => { g.fillStyle = '#477653'; g.beginPath(); g.ellipse(22, 46, 11, 8, -0.4, 0, TAU); g.fill(); g.fillRect(30, 10, 5, 36); g.fillRect(30, 10, 18, 6); }),
  spark: () => glowTex('rgba(255,244,200,1)'),
  drop: () => canvasTex('fx-drop', 64, g => { g.fillStyle = '#61BCC5'; g.beginPath(); g.moveTo(32, 6); g.bezierCurveTo(46, 28, 50, 36, 50, 42); g.arc(32, 42, 18, 0, PI); g.bezierCurveTo(14, 36, 18, 28, 32, 6); g.fill(); }),
  zz: () => canvasTex('fx-z', 64, g => { g.fillStyle = '#799CB8'; g.font = '900 46px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('z', 32, 48); }),
  dust: () => glowTex('rgba(245,233,211,1)'),
  leaf: () => canvasTex('fx-leaf', 64, g => { g.fillStyle = '#7fae5f'; g.beginPath(); g.ellipse(32, 32, 26, 12, -0.6, 0, TAU); g.fill(); g.strokeStyle = '#4f7a45'; g.lineWidth = 3; g.beginPath(); g.moveTo(12, 46); g.lineTo(52, 18); g.stroke(); })
};
const fxList = [];
function fx(kind, pos, n = 1, o = {}) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.SpriteMaterial({ map: FXTEX[kind](), transparent: true, depthWrite: false, color: o.color || 0xffffff });
    const s = new THREE.Sprite(m); s.position.copy(pos); s.position.x += rand(-0.15, 0.15) * (o.spread || 1); s.position.z += rand(-0.15, 0.15) * (o.spread || 1);
    const sz = (o.size || 0.22) * rand(0.8, 1.2); s.scale.setScalar(sz); fxRoot.add(s);
    fxList.push({ s, v: new THREE.Vector3(rand(-0.3, 0.3) * (o.spread || 1), (o.up ?? 0.8) * rand(0.7, 1.2), rand(-0.3, 0.3) * (o.spread || 1)), life: o.life || 1.3, t: -i * (o.stagger || 0.05), g: o.grav || 0, sz });
  }
}
function stepFx(dt) {
  for (let i = fxList.length - 1; i >= 0; i--) { const f = fxList[i]; f.t += dt; if (f.t < 0) { f.s.visible = false; continue; } f.s.visible = true; f.v.y -= f.g * dt; f.s.position.addScaledVector(f.v, dt); const u = f.t / f.life; f.s.material.opacity = 1 - smooth(0.6, 1, u); f.s.scale.setScalar(f.sz * (0.6 + smooth(0, 0.15, u) * 0.4)); if (u >= 1) { fxRoot.remove(f.s); f.s.material.dispose(); fxList.splice(i, 1); } }
}

/* ================= OBJECTS ================= */
const OBJ = new Map();
let islandName = 'My Pocket Island';
const defaultPaint = sd => ({ c: sd[1], m: sd[2] || 'painted', p: sd[3] || 'plain', c2: sd[4] || CREAM });
const isCreature = d => d.kind === 'animal' || d.kind === 'person';
function localWalls(k) {
  const L = [], bb = new THREE.Box3(), c = new THREE.Vector3(), ax = new THREE.Vector3(), az = new THREE.Vector3();
  k.g.traverse(n => { if (!n.userData.wall) return; n.traverse(m => { if (!m.isMesh) return; for (let q = m; q && q !== n; q = q.parent) if (q.userData.door) return; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); bb.copy(g.boundingBox); const e = m.matrixWorld.elements; ax.set(e[0], e[1], e[2]); az.set(e[8], e[9], e[10]); const sx = Math.hypot(ax.x, ax.z) || 1e-6, sz = Math.hypot(az.x, az.z) || 1e-6; bb.getCenter(c).applyMatrix4(m.matrixWorld); const hx = (bb.max.x - bb.min.x) / 2 * sx, hz = (bb.max.z - bb.min.z) / 2 * sz; if (hx < 0.015 && hz < 0.015) return; L.push({ x: c.x, z: c.z, hx, hz, a: Math.atan2(-ax.z, ax.x) }); }); });
  return L;
}
function spawn(rec, opts = {}) {
  const d = CAT[rec.type]; if (!d) return null;
  rec.paint = rec.paint || {}; rec.s = rec.s || 1; rec.r = rec.r || 0;
  const k = new Kit(d, rec); d.build(k, rec);
  const slots = k.slots || d.slots;
  for (const [slot, sd] of Object.entries(slots)) { if (k.mats[slot]) paintMat(k.mats[slot], Object.assign(defaultPaint(sd), rec.paint[slot]), false); }
  if (!k.noMerge) mergeKit(k);
  k.g.updateMatrixWorld(true);
  const lb = new THREE.Box3().setFromObject(k.g); if (lb.isEmpty()) lb.set(new THREE.Vector3(-0.2, 0, -0.2), new THREE.Vector3(0.2, 0.4, 0.2));
  const root = new THREE.Group(); root.add(k.g); root.userData.oid = rec.id;
  root.traverse(m => { if (m.isMesh) { m.userData.oid = rec.id; if (opts.ghost) m.castShadow = false; else { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const sc = Math.max(m.scale.x, m.scale.y, m.scale.z); if (m.geometry.boundingSphere.radius * sc < 0.05) m.castShadow = false; } } });
  const o = { rec, def: d, root, kit: k, mats: k.mats, slots, interior: k.interior || d.interior, lb, lwalls: d.kind === 'building' ? localWalls(k) : null, anims: k.anims, lights: k.lights, seats: k.seats, rig: k.rig, inv: new THREE.Matrix4(), mat: new THREE.Matrix4(), box: new THREE.Box3(), col: null };
  root.rotation.y = rec.r;
  if (opts.ghost) return o;
  world.add(root); OBJ.set(rec.id, o); applyXform(o);
  if (isCreature(d)) aiInit(o);
  return o;
}
function despawn(id) { const o = OBJ.get(id); if (!o) return; if (o.ai && o.ai.act && o.ai.act.bike) { o.ai.act.bike.root.visible = true; } world.remove(o.root); o.root.traverse(m => { if (m.isMesh) { if (m.material && m.material.userData && m.material.userData.slot) m.material.dispose(); if (m.userData.merged) m.geometry.dispose(); } }); OBJ.delete(id); selection.delete(id); }
const _q = new THREE.Quaternion(), _up = new THREE.Vector3(0, 1, 0), _p3 = new THREE.Vector3(), _s3 = new THREE.Vector3();
function applyXform(o) {
  const r = o.rec;
  if (o.ai) { o.ai.pos.set(r.x, r.y, r.z); o.ai.home.set(r.x, r.y, r.z); o.ai.yaw = r.r; o.ai.st = 'idle'; o.ai.t = rand(0.5, 2); o.ai.zone = zoneAt(r.x, r.z, r.y); o.ai.act = null; o.root.rotation.y = r.r; }
  o.root.position.set(r.x, r.y + (r.lift || 0), r.z); o.root.scale.setScalar(r.s);
  o.mat.compose(_p3.set(r.x, r.y + (r.lift || 0), r.z), _q.setFromAxisAngle(_up, r.r), _s3.setScalar(r.s)); o.inv.copy(o.mat).invert();
  const ob = objObb(o, r.x, r.z, r.r, r.s), ex = ob.hx * Math.abs(ob.c) + ob.hz * Math.abs(ob.s), ez = ob.hx * Math.abs(ob.s) + ob.hz * Math.abs(ob.c);
  o.box.min.set(ob.x - ex, r.y + o.lb.min.y * r.s, ob.z - ez); o.box.max.set(ob.x + ex, r.y + (r.lift || 0) + o.lb.max.y * r.s, ob.z + ez);
  o.col = null;
  if (!o.ai && o.def.kind !== 'building') { const k = zoneAt(r.x, r.z, r.y) === 'out' ? 1 : 0; if (o.snowK !== k) { o.snowK = k; for (const m of Object.values(o.mats)) setSnowK(m, k); } }
}
const recClone = r => JSON.parse(JSON.stringify(r));
function newRec(type, x, y, z, r = 0, extra = {}) { return Object.assign({ id: uid(), type, x: +x.toFixed(3), y: +y.toFixed(3), z: +z.toFixed(3), r, s: 1, paint: {} }, extra); }

/* zones: building interiors */
const _v = new THREE.Vector3();
function zoneAt(x, z, y) {
  for (const o of OBJ.values()) { const I = o.interior; if (!I) continue; _v.set(x, 0, z).applyMatrix4(o.inv); if (_v.x > I[0] && _v.x < I[2] && _v.z > I[1] && _v.z < I[3]) { const fy = o.rec.y + I[4] * o.rec.s; if (y == null || (y > fy - 0.45 && y < fy + 2.4 * o.rec.s)) return o.rec.id; } }
  return 'out';
}
function zoneFloor(zone) { const o = OBJ.get(zone); return o ? o.rec.y + (o.interior[4] - 0) * o.rec.s : 0; }
function obstacle(o) { const d = o.def; return !isCreature(d) && !d.flat && !d.small && !d.float && !d.walk && d.kind !== 'building' && d.id !== 'waterfall'; }
function blockedAt(x, z, zone, ignore) {
  for (const o of OBJ.values()) {
    if (o.rec.id === ignore || isCreature(o.def)) continue;
    if (o.def.kind === 'building') { if (zone === 'out') { const I = o.interior; _v.set(x, 0, z).applyMatrix4(o.inv); if (_v.x > I[0] - 0.35 && _v.x < I[2] + 0.35 && _v.z > I[1] - 0.35 && _v.z < I[3] + 0.35) return true; } continue; }
    if (!obstacle(o)) continue; const b = o.box; if (x > b.min.x - 0.12 && x < b.max.x + 0.12 && z > b.min.z - 0.12 && z < b.max.z + 0.12) { if (zone !== 'out' && zoneAt(o.rec.x, o.rec.z, o.rec.y) !== zone) continue; return true; }
  }
  return false;
}
function walkable(x, z, zone, o) {
  if (zone !== 'out') { const b = OBJ.get(zone); if (!b) return false; const I = b.interior; _v.set(x, 0, z).applyMatrix4(b.inv); return _v.x > I[0] + 0.2 && _v.x < I[2] - 0.2 && _v.z > I[1] + 0.2 && _v.z < I[3] - 0.2 && !blockedAt(x, z, zone, o && o.rec.id); }
  return isLand(x, z) && !blockedAt(x, z, zone, o && o.rec.id);
}
function pathClear(x0, z0, x1, z1, zone, o, maxStep = 0.5) {
  const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.3); let py = groundY(x0, z0);
  for (let i = 1; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n); if (!walkable(x, z, zone, o)) return false; if (zone === 'out') { const y = groundY(x, z); if (Math.abs(y - py) > maxStep) return false; py = y; } }
  return true;
}

/* ================= SELECTION / OUTLINE ================= */
const selection = new Set();
let primarySel = null;
const outlineMat = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uW: { value: 0.022 }, uC: { value: new THREE.Color('#E4B653') } },
  vertexShader: 'uniform float uW; void main(){ vec3 p = position + normal * uW; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }',
  fragmentShader: 'uniform vec3 uC; void main(){ gl_FragColor = vec4(uC,1.);\n#include <colorspace_fragment>\n}' });
function setOutline(o, on) {
  if (on && !o.outlined) { const list = []; o.root.traverse(m => { if (m.isMesh && !m.userData.outline && m.visible && m.geometry.attributes.normal && !(m.material && m.material.transparent && m.material.opacity < 0.5)) list.push(m); }); for (const m of list) { const ol = new THREE.Mesh(m.geometry, outlineMat); ol.userData.outline = true; ol.raycast = () => { }; m.add(ol); } o.outlined = true; }
  else if (!on && o.outlined) { const rm = []; o.root.traverse(m => { if (m.userData.outline) rm.push(m); }); rm.forEach(m => m.parent.remove(m)); o.outlined = false; }
}
function select(id, add = false) {
  if (!add) { for (const s of selection) { const o = OBJ.get(s); if (o) setOutline(o, false); } selection.clear(); }
  if (id && OBJ.has(id)) { if (add && selection.has(id)) { selection.delete(id); setOutline(OBJ.get(id), false); } else { selection.add(id); setOutline(OBJ.get(id), true); } }
  primarySel = selection.size ? (selection.has(id) ? id : [...selection][selection.size - 1]) : null;
  if (primarySel) { const o = OBJ.get(primarySel); o.popT = 0; if (o.ai) creatureReact(o); else sfx('pick'); }
  onSelectionChange();
}

/* ================= HISTORY + SAVE ================= */
const HIST = { stack: [], idx: -1 };
const snapshot = () => JSON.stringify({ n: islandName, t: encodeTerrain(), o: [...OBJ.values()].filter(o => !o.def.wild).map(o => o.rec) });
function commit() { const s = snapshot(); if (HIST.stack[HIST.idx] === s) return; HIST.stack.length = HIST.idx + 1; HIST.stack.push(s); if (HIST.stack.length > 80) HIST.stack.shift(); HIST.idx = HIST.stack.length - 1; updateUndo(); scheduleSave(); coverDirty = true; }
function restoreSnap(str, keepSel = true) {
  let d; try { d = JSON.parse(str); } catch (e) { return false; }
  if (d.t && d.t !== encodeTerrain()) { decodeTerrain(d.t); terrainDirty = true; }
  if (d.n) { islandName = d.n; $('#islandName').value = islandName; }
  const next = new Map((d.o || []).map(r => [r.id, r]));
  for (const id of [...OBJ.keys()]) if (!next.has(id) && !OBJ.get(id).def.wild) despawn(id);
  for (const [id, r] of next) { const o = OBJ.get(id); if (o && JSON.stringify(o.rec) === JSON.stringify(r)) continue; if (o) despawn(id); spawn(recClone(r)); }
  const sel = [...selection].filter(id => OBJ.has(id)); select(null); if (keepSel) sel.forEach(id => select(id, true));
  coverDirty = true; return true;
}
function undo() { if (HIST.idx > 0) { HIST.idx--; restoreSnap(HIST.stack[HIST.idx]); updateUndo(); scheduleSave(); toast('Undone'); sfx('tick'); } }
function redo() { if (HIST.idx < HIST.stack.length - 1) { HIST.idx++; restoreSnap(HIST.stack[HIST.idx]); updateUndo(); scheduleSave(); toast('Redone'); sfx('tick'); } }
const LS = { ok: (() => { try { const k = '__pi'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch (e) { return false; } })(), get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };
let curSlot = +(LS.get('pocketIsland.cur') || 0) || 0;
const slotKey = i => 'pocketIsland.slot.' + i;
let saveTimer = null;
function scheduleSave() { if (booting) return; setSaveState('busy'); clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 700); }
function islandData() { const d = JSON.parse(snapshot()); d.v = 2; d.env = { time: ENV.time, weather: ENV.weather, snow: +ENV.snowAmt.toFixed(3) }; d.saved = Date.now(); d.cleared = WILD.cleared; for (const o of OBJ.values()) if (o.def.wild) d.o.push(o.rec); for (const r of d.o) { const o = OBJ.get(r.id); if (o && o.ai) { r.x = +o.ai.pos.x.toFixed(3); r.z = +o.ai.pos.z.toFixed(3); r.y = +o.ai.home.y.toFixed(3); } } return d; }
function saveNow() { clearTimeout(saveTimer); if (!LS.ok) { setSaveState('err'); return false; } const ok = LS.set(slotKey(curSlot), JSON.stringify(islandData())) && LS.set('pocketIsland.cur', String(curSlot)); setSaveState(ok ? 'ok' : 'err'); return ok; }
function loadIsland(data, resetHist = true) {
  if (!data || !data.t || !Array.isArray(data.o)) return false;
  select(null); for (const id of [...OBJ.keys()]) despawn(id);
  if (!decodeTerrain(data.t)) return false; terrainDirty = true;
  islandName = data.n || 'My Pocket Island'; $('#islandName').value = islandName;
  for (const r of data.o) if (CAT[r.type] && typeof r.x === 'number') spawn(r);
  WILD.cleared = data.cleared || 0; ENV.snowAmt = data.env && +data.env.snow || 0;
  if (data.env) setEnv(TIMES[data.env.time] ? data.env.time : 'afternoon', WEATHERS[data.env.weather] ? data.env.weather : 'sunny', true);
  coverDirty = true;
  if (resetHist) { HIST.stack = []; HIST.idx = -1; commit(); }
  return true;
}
function readSlot(i) { const s = LS.get(slotKey(i)); if (!s) return null; try { return JSON.parse(s); } catch (e) { return null; } }

/* ================= STARTER ISLAND ================= */
function shorePoint(angle) { const dx = Math.cos(angle), dz = Math.sin(angle); let last = [0, 0]; for (let r = 2; r < 16; r += 0.1) { const x = dx * r, z = dz * r; if (!isLand(x, z)) return { x, z, dx, dz, lx: last[0], lz: last[1] }; last = [x, z]; } return { x: dx * 12, z: dz * 12, dx, dz, lx: dx * 11, lz: dz * 11 }; }
function starterObjects() {
  const L = []; const add = (type, x, z, r = 0, extra = {}) => { const d = CAT[type]; let y = extra.y != null ? extra.y : groundY(x, z); if (d.float && !isLand(x, z)) y = WATER_Y; const rec = newRec(type, x, z === undefined ? 0 : 0, 0); Object.assign(rec, { x, y, z, r }, extra); delete rec.yy; L.push(rec); return rec; };
  const cx = 2, cz = -0.6, fy = groundY(cx, cz) + 0.29;
  add('cottage', cx, cz, 0);
  const inF = (type, x, z, r = 0, dy = 0, extra) => add(type, cx + x, cz + z, r, Object.assign({ y: fy + dy }, extra || {}));
  // living
  inF('rug', -2.35, 1.25); inF('sofa_curved', -2.4, 0.5, 0); inF('coffee_table', -2.4, 1.35); inF('floor_lamp', -3.3, 0.35); inF('indoor_plant', -1.55, 2.0); inF('fruit_basket', -2.4, 1.35, 0, 0.36);
  // kitchen
  inF('counter', -0.25, 0.37); inF('stove', 0.8, 0.36); inF('dining_table', 0, 1.35, 0); inF('dining_chair', -0.95, 1.35, PI / 2); inF('dining_chair', 0.95, 1.35, -PI / 2); inF('plates_cups', 0.1, 1.35, 0, 0.75); inF('toaster', -0.6, 0.35, 0, 0.88);
  // study
  inF('study_desk', 2.4, 0.37); inF('bookshelf', 3.37, 1.25, -PI / 2); inF('armchair', 1.8, 1.7, PI * 0.8); inF('indoor_plant', 3.2, 2.05);
  // bedroom
  inF('bed_double', -2.4, -1.25); inF('bedside_table', -1.45, -2.05); inF('night_lamp', -1.45, -2.05, 0, 0.52); inF('rug_rect', -2.4, -0.55, 0, 0, { s: 0.7 });
  // bathroom
  inF('bathtub', 0, -1.95); inF('washbasin', -0.95, -0.6, PI / 2); inF('toilet', 0.95, -0.75, -PI / 2); inF('towel_rack', 0.6, -0.25, PI);
  // gaming
  inF('computer_desk', 2.4, -1.97); inF('gaming_chair', 2.4, -1.3, PI); inF('beanbag', 3.1, -0.5); inF('speaker', 3.3, -2.0);
  // patio
  add('bench', cx - 1.2, cz + 3.25, 0, { y: fy - 0.01 }); add('indoor_plant', cx + 1.6, cz + 3.2, 0, { y: fy });
  // garden + nature
  const trees = [['palm', 8.2, 4.5], ['coconut', -8.2, 5.8], ['palm', 9.6, 3.0], ['coconut', -2.8, 9.2], ['palm', 4.6, 8.6], ['oak', -6.0, -1.4], ['mango', 7.8, -6.8], ['pine', -8.6, -6.2], ['pine', -2.2, -9.2], ['blossom', -1.2, -6.4], ['bamboo', 9.6, -7.2], ['oak', 8.4, 4.6]];
  for (const [t, x, z] of trees) if (isLand(x, z)) add(t, x, z, rand(0, TAU));
  for (const [t, x, z] of [['bush', -1.8, 2.6], ['flower_bush', 6.6, 3.0], ['flower_bush', -2.2, -2.7], ['flowers', -0.8, 3.6], ['flowers', 5.0, 3.4], ['rock', -2.6, -6.4], ['rock', 9.4, 2.4], ['mushrooms', -6.8, -0.4], ['tulips', 0.3, 3.0], ['grass_patch', -4, 6]]) if (isLand(x, z)) add(t, x, z, rand(0, TAU));
  add('waterfall', -4.5, -6.02, 0, { y: WATER_Y, s: 0.82 });
  add('water_lily', -3.6, -4.2, 0, { y: WATER_Y }); add('water_lily', -5.2, -3.6, 1, { y: WATER_Y });
  add('veg_patch', 6.2, -7.6, 0); add('fence', 6.2, -6.3, 0); add('lantern', cx - 0.9, 4.0); add('lantern', cx + 1.4, 6.4); add('lantern', -1.3, 1.9);
  add('fire_pit', -5.0, 4.3); add('bench', -5.0, 3.0, 0); add('hammock', -6.2, 6.8, 0.45);
  // beach + jetty
  const sp = shorePoint(1.05); const jr = Math.atan2(sp.dx, sp.dz);
  add('jetty', sp.x + sp.dx * 0.9, sp.z + sp.dz * 0.9, jr, { y: WATER_Y });
  add('rowboat', sp.x + sp.dx * 1.7 + Math.cos(jr) * 1.3, sp.z + sp.dz * 1.7 - Math.sin(jr) * 1.3, jr + 0.3, { y: WATER_Y });
  const s2 = shorePoint(2.25); add('sailboat', s2.x + s2.dx * 4.5, s2.z + s2.dz * 4.5, Math.atan2(s2.dx, s2.dz) + 1.2, { y: WATER_Y });
  const s3 = shorePoint(2.5); add('umbrella', s3.lx - s3.dx * 0.6, s3.lz - s3.dz * 0.6, 0); add('deck_chair', s3.lx - s3.dx * 0.6 + 0.8, s3.lz - s3.dz * 0.6 + 0.3, Math.atan2(s3.dx, s3.dz)); add('deck_chair', s3.lx - s3.dx * 0.6 - 0.6, s3.lz - s3.dz * 0.6 + 0.7, Math.atan2(s3.dx, s3.dz) + 0.3);
  // animals + people
  for (const [t, x, z] of [['dog', 1.0, 4.6], ['cat', cx + 0.9, cz + 3.0], ['chicken', 7.4, -5.6], ['chicken', 5.0, -5.8], ['chick', 6.6, -5.4], ['chick', 5.6, -5.5], ['duck', -4.3, -4.5], ['duckling', -4.9, -4.1], ['duckling', -4.0, -3.8], ['sheep', -4.2, -0.6], ['rabbit', -3.2, 2.4], ['butterfly', 5.2, 3.6], ['butterfly', -1, 4], ['bird', -7, -1], ['parrot', 7.5, -6.5], ['turtle', s3.lx - s3.dx, s3.lz - s3.dz], ['capybara', -2.0, -3.9]]) if (CAT[t].sp.mv === 'swim' || isLand(x, z)) add(t, x, z, rand(0, TAU), CAT[t].sp.mv === 'swim' ? { y: WATER_Y } : {});
  const s4 = shorePoint(0.6); for (let i = 0; i < 3; i++) add('fish', s4.x + s4.dx * (2 + i), s4.z + s4.dz * (2 + i) + i, 0, { y: -0.35 });
  add('p_woman', 1.6, 4.2, 0.3); add('p_boy', 0.0, 5.4, -0.5); add('p_grandpa', -4.0, 2.4, 0.8); add('p_girl', 4.0, 4.6, -1);
  return L;
}
function newIsland() { generateIsland(); const data = { n: 'My Pocket Island', t: encodeTerrain(), o: [] }; loadIsland(data, false); for (const r of starterObjects()) spawn(r); coverDirty = true; HIST.stack = []; HIST.idx = -1; commit(); }

/* ================= CREATURE AI ================= */
function aiInit(o) {
  const r = o.rec; o.ai = { st: 'idle', t: rand(0.5, 3), pos: new THREE.Vector3(r.x, r.y, r.z), home: new THREE.Vector3(r.x, r.y, r.z), yaw: r.r || 0, tgt: new THREE.Vector3(), ph: rand(0, 10), zone: zoneAt(r.x, r.z, r.y), act: null, hop: 0, react: 0, air: 0 };
  o.root.matrixAutoUpdate = true;
}
function creatureReact(o) { o.ai.react = 1; const p = o.ai.pos.clone(); p.y += 0.6 * o.rec.s; fx(o.def.kind === 'person' ? 'spark' : 'heart', p, 3, { size: 0.2 }); sfx(o.def.kind === 'animal' ? 'animal:' + o.def.id : 'hello'); if (o.def.kind === 'person' && !o.ai.act) startAct(o, 'wave'); }
function aiPickWander(o) {
  const a = o.ai, sp = o.def.sp, mv = o.def.kind === 'person' ? 'walk' : sp.mv, home = a.home;
  for (let i = 0; i < 14; i++) {
    const far = a.pos.distanceTo(home) > 5, ang = far && i < 8 ? Math.atan2(home.z - a.pos.z, home.x - a.pos.x) + rand(-0.6, 0.6) : rand(0, TAU), d = rand(0.8, mv === 'fly' ? 6 : 3.2);
    const x = a.pos.x + Math.cos(ang) * d, z = a.pos.z + Math.sin(ang) * d;
    if (mv === 'swim' || mv === 'fish') { if (isLand(x, z) || Math.hypot(x - home.x, z - home.z) > 7) continue; let ok = true; for (let s = 1; s <= 4; s++) if (isLand(lerp(a.pos.x, x, s / 4), lerp(a.pos.z, z, s / 4))) ok = false; if (!ok) continue; a.tgt.set(x, mv === 'fish' ? -0.35 : WATER_Y, z); return true; }
    if (mv === 'flutter') { a.tgt.set(home.x + rand(-2.5, 2.5), 0, home.z + rand(-2.5, 2.5)); a.tgt.y = groundY(a.tgt.x, a.tgt.z) + rand(0.4, 1.3); return true; }
    if (mv === 'fly' && a.air) { a.tgt.set(home.x + rand(-7, 7), rand(2.6, 4.6), home.z + rand(-7, 7)); return true; }
    if (sp && sp.amph && a.zone === 'out') { if (!isLand(x, z) && Math.hypot(x - home.x, z - home.z) > 6) continue; if (blockedAt(x, z, 'out', o.rec.id)) continue; a.tgt.set(x, 0, z); return true; }
    if (!pathClear(a.pos.x, a.pos.z, x, z, a.zone, o)) continue;
    a.tgt.set(x, 0, z); return true;
  }
  return false;
}
function yAt(o, x, z) { const a = o.ai; if (a.zone !== 'out' && OBJ.has(a.zone)) return zoneFloor(a.zone); if (!isLand(x, z)) return o.def.sp && o.def.sp.amph ? WATER_Y - 0.08 : groundY(x, z); return groundY(x, z); }
function moveToward(o, dt, speed) {
  const a = o.ai, dx = a.tgt.x - a.pos.x, dz = a.tgt.z - a.pos.z, d = Math.hypot(dx, dz);
  if (d < 0.06) return true;
  const want = Math.atan2(dx, dz); a.yaw += angDiff(a.yaw, want) * Math.min(1, dt * 6);
  const st = Math.min(d, speed * dt * (Math.abs(angDiff(a.yaw, want)) > 1.2 ? 0.3 : 1)); a.pos.x += Math.sin(a.yaw) * st; a.pos.z += Math.cos(a.yaw) * st;
  return d < 0.08;
}
function aiUpdate(o, dt, t) {
  const a = o.ai, d = o.def, person = d.kind === 'person', sp = d.sp || { mv: 'walk', sp: 0.75 }, mv = person ? 'walk' : sp.mv, R = o.rig || {};
  if (dragging && selection.has(o.rec.id)) return;
  a.ph += dt; a.t -= dt; let moving = false;
  const speed = (person ? 0.75 : sp.sp) * Math.max(0.6, o.rec.s);
  if ((a.snowT = (a.snowT || 0) - dt) < 0) { a.snowT = 1; const k = a.zone === 'out' ? 1 : 0; if (o.snowK !== k) { o.snowK = k; for (const m of Object.values(o.mats)) setSnowK(m, k); } }
  if (person && a.act) { personAct(o, dt, t); return; }
  if (a.follow && OBJ.has(a.follow)) { const p = OBJ.get(a.follow).ai; if (p) { const back = new THREE.Vector3(-Math.sin(p.yaw), 0, -Math.cos(p.yaw)).multiplyScalar(0.45 + a.fIdx * 0.3); a.tgt.set(p.pos.x + back.x, a.tgt.y, p.pos.z + back.z); if (a.pos.distanceTo(new THREE.Vector3(a.tgt.x, a.pos.y, a.tgt.z)) > 0.15) { a.st = 'walk'; moving = !moveToward(o, dt, speed * 1.3); } else a.st = 'idle'; } }
  else if (a.st === 'idle') { if (a.t <= 0) { if (mv === 'fly' && !a.air && Math.random() < 0.5) { a.air = 1; } if (aiPickWander(o)) { a.st = 'walk'; a.t = 12; } else a.t = rand(1, 3); } }
  else if (a.st === 'walk') { moving = !moveToward(o, dt, speed * (mv === 'fly' && a.air ? 2.4 : 1)); if (!moving || a.t <= 0) { a.st = 'idle'; a.t = mv === 'flutter' ? 0.1 : rand(1.5, person ? 5 : 6); if (mv === 'fly' && a.air && Math.random() < 0.45) { for (let i = 0; i < 8; i++) { const x = a.home.x + rand(-5, 5), z = a.home.z + rand(-5, 5); if (isLand(x, z) && !blockedAt(x, z, 'out')) { a.tgt.set(x, groundY(x, z), z); a.st = 'land'; break; } } } if (person && Math.random() < 0.18) autoActivity(o); } }
  else if (a.st === 'land') { moving = !moveToward(o, dt, speed * 1.6); a.pos.y = lerp(a.pos.y, a.tgt.y, Math.min(1, dt * 1.5)); if (!moving && Math.abs(a.pos.y - a.tgt.y) < 0.08) { a.air = 0; a.st = 'idle'; a.t = rand(3, 7); } }
  // vertical position
  if (mv === 'fly' && a.air) { const ty = a.st === 'walk' ? a.tgt.y : a.pos.y; a.pos.y = lerp(a.pos.y, ty, Math.min(1, dt * 1.2)); }
  else if (mv === 'flutter') a.pos.y = lerp(a.pos.y, a.tgt.y || a.pos.y, Math.min(1, dt * 1.5));
  else if (mv === 'swim') a.pos.y = WATER_Y + Math.sin(a.ph * 2) * 0.015;
  else if (mv === 'fish') a.pos.y = -0.35 + Math.sin(a.ph) * 0.05;
  else if (a.st !== 'land') a.pos.y = lerp(a.pos.y, yAt(o, a.pos.x, a.pos.z), Math.min(1, dt * 10));
  // pose
  const sw = moving ? Math.sin(a.ph * (mv === 'hop' ? 9 : person ? 9 : 11) * Math.min(1.4, speed + 0.4)) : 0;
  let lift = 0;
  if (mv === 'hop' && moving) lift = Math.abs(Math.sin(a.ph * 8)) * 0.14 * o.rec.s;
  if (a.react > 0) { a.react -= dt * 1.6; lift += Math.sin(Math.max(0, a.react) * PI) * 0.22 * o.rec.s; }
  if (R.legs) R.legs.forEach((l, i) => { l.rotation.x = person ? sw * 0.6 * (i ? 1 : -1) : sw * 0.55 * (i % 2 ? 1 : -1) * (i < 2 ? 1 : -1); });
  if (person) { personIdlePose(o, moving, sw, t); }
  if (R.tail) { const dogg = d.sp && d.sp.fam === 'dog', wag = d.sp && (['wag', 'cat', 'plume', 'bushy', 'thin', 'fluffy', 'stub'].includes(d.sp.tail)) ? Math.sin(t * (dogg ? 14 : 3)) * (dogg ? 0.5 : 0.2) : 0; R.tail.rotation.y = wag; if (mv === 'fish') R.tail.rotation.y = Math.sin(t * 8 + a.ph) * 0.5; }
  if (R.head && !moving) { R.head.rotation.y = Math.sin(t * 0.7 + a.ph) * 0.4; R.head.rotation.x = sp.peck && a.st === 'idle' ? Math.max(0, Math.sin(t * 3 + a.ph)) * 0.9 : (d.id === 'sheep' || d.id === 'cow' || d.id === 'horse' || d.id === 'goat' ? Math.max(0, Math.sin(t * 0.4 + a.ph)) * 0.7 : 0); }
  else if (R.head) { R.head.rotation.y *= 0.9; R.head.rotation.x *= 0.9; }
  if (R.fan) { const open = !moving && a.st === 'idle' && Math.sin(t * 0.3 + a.ph * 3) > 0.1; const k2 = Math.min(1, dt * 3); R.fan.scale.x = lerp(R.fan.scale.x, open ? 1 : 0.35, k2); R.fan.scale.y = lerp(R.fan.scale.y, open ? 1 : 0.35, k2); R.fan.scale.z = lerp(R.fan.scale.z, open ? 1 : 0.6, k2); R.fan.rotation.x = lerp(R.fan.rotation.x, open ? -1.35 : -0.25, k2); }
  if (R.wings) { const flap = mv === 'flutter' ? Math.sin(t * 22) * 0.9 : (a.air || a.st === 'land') ? Math.sin(t * 16) * 0.8 : (moving && mv !== 'swim' ? 0.05 : 0); R.wings[0].rotation.z = flap; R.wings[1].rotation.z = -flap; if (mv === 'flutter') { R.wings[0].rotation.z = flap * 0.7 + 0.2; R.wings[1].rotation.z = -flap * 0.7 - 0.2; } }
  if (R.body) { R.body.position.y = moving && mv === 'walk' ? Math.abs(sw) * 0.02 : Math.sin(t * 2 + a.ph) * 0.004; if (d.sp && d.sp.fam === 'cat' && a.st === 'idle' && a.t > 3.5) R.body.scale.y = 0.85; else R.body.scale.y = 1; }
  o.root.position.set(a.pos.x, a.pos.y + lift + (o.rec.lift || 0), a.pos.z); o.root.rotation.y = a.yaw; o.root.scale.setScalar(o.rec.s);
  if (mv === 'flutter') o.root.position.y += Math.sin(t * 3 + a.ph) * 0.08;
  if (mv === 'fly' && a.air) o.root.rotation.z = angDiff(a.yaw, Math.atan2(a.tgt.x - a.pos.x, a.tgt.z - a.pos.z)) * -0.4;
}

/* ---------- people: poses + activities ---------- */
const ACTS = [['wave', 'Wave', 'i-person'], ['sit', 'Sit down', 'i-sofa'], ['sleep', 'Sleep', 'i-moon'], ['read', 'Read a book', 'i-leaf'], ['water', 'Water plants', 'i-leaf'], ['pet', 'Pet an animal', 'i-paw'], ['relax', 'Relax on the beach', 'i-sun'], ['fish', 'Go fishing', 'i-island'], ['ride', 'Ride a bicycle', 'i-move'], ['music', 'Play music', 'i-music']];
function resetPose(R) { R.legs.forEach(l => l.rotation.set(0, 0, 0)); R.arms.forEach(l => l.rotation.set(0, 0, 0)); R.body.rotation.set(0, 0, 0); R.body.position.set(0, 0, 0); R.head.rotation.set(0, 0, 0); }
function personIdlePose(o, moving, sw, t) { const R = o.rig; R.arms[0].rotation.x = -sw * 0.6; R.arms[1].rotation.x = sw * 0.6; R.arms[0].rotation.z = -0.08; R.arms[1].rotation.z = 0.08; R.body.rotation.set(0, 0, 0); R.body.position.z = 0; }
function seatList(zone, kinds) { const L = []; for (const s of OBJ.values()) { if (!s.seats || !s.seats.length || !s.root.visible) continue; s.root.updateMatrixWorld(); s.seats.forEach((st, i) => { if (!kinds.includes(st.kind)) return; const p = st.p.clone().applyMatrix4(s.root.matrixWorld); if (zoneAt(p.x, p.z, p.y) !== zone && !(zone === 'out' && zoneAt(s.rec.x, s.rec.z, s.rec.y) === 'out')) return; const key = s.rec.id + ':' + i; for (const q of OBJ.values()) if (q.ai && q.ai.act && q.ai.act.seatKey === key) return; L.push({ p, yaw: s.rec.r + st.ry, key, kind: st.kind, obj: s }); }); } return L; }
function nearest(list, pos, getP = x => x.p, max = 14) { let b = null, bd = max; for (const it of list) { const p = getP(it), dd = Math.hypot(p.x - pos.x, p.z - pos.z); if (dd < bd) { bd = dd; b = it; } } return b; }
function approachPoint(o, p, dist = 0.5) { const a = o.ai; for (let i = 0; i < 12; i++) { const ang = Math.atan2(a.pos.x - p.x, a.pos.z - p.z) + (i ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.5 : 0); const x = p.x + Math.sin(ang) * dist, z = p.z + Math.cos(ang) * dist; if (walkable(x, z, a.zone, o)) return new THREE.Vector3(x, 0, z); } return null; }
function startAct(o, kind, silent) {
  const a = o.ai, pos = a.pos; let plan = null;
  const fail = msg => { if (!silent) toast(msg); return false; };
  endAct(o);
  if (kind === 'wave') plan = { kind, dur: 2.6 };
  else if (kind === 'sit' || kind === 'sleep' || kind === 'music') {
    const st = nearest(seatList(a.zone, kind === 'sleep' ? ['lie'] : kind === 'music' ? ['music'] : ['sit', 'lounge']), pos);
    if (!st) { if (kind === 'music') plan = { kind: 'guitar', dur: 9 }; else return fail(kind === 'sleep' ? 'Place a bed or hammock nearby first' : 'No free seat nearby — add a bench or sofa'); }
    else plan = { kind: kind === 'sleep' ? 'lie' : kind === 'music' ? 'piano' : (st.kind === 'lounge' ? 'lounge' : 'sit'), seat: st, seatKey: st.key, go: st.p, dur: kind === 'sleep' ? 16 : 10 };
  } else if (kind === 'read') { const st = nearest(seatList(a.zone, ['sit', 'lounge']), pos, x => x.p, 6); plan = st ? { kind: 'readsit', seat: st, seatKey: st.key, go: st.p, dur: 11 } : { kind: 'read', dur: 8 }; }
  else if (kind === 'water') { const pl = nearest([...OBJ.values()].filter(q => q.def.cat === 'plants' && !q.def.water && q.def.id !== 'rock' && q.def.id !== 'mushrooms' && zoneAt(q.rec.x, q.rec.z, q.rec.y) === a.zone), pos, q => q.rec); if (!pl) return fail('No plants nearby to water'); plan = { kind: 'water', go: approachPoint(o, pl.rec, 0.7 + (pl.box.max.x - pl.box.min.x) * 0.2), look: pl.rec, dur: 5 }; }
  else if (kind === 'pet') { const an = nearest([...OBJ.values()].filter(q => q.def.kind === 'animal' && q.ai && q.ai.zone === a.zone && !['fly', 'fish', 'flutter', 'swim'].includes(q.def.sp.mv)), pos, q => q.ai.pos); if (!an) return fail('No animal nearby to pet'); an.ai.st = 'idle'; an.ai.t = 9; an.ai.tgt.copy(an.ai.pos); plan = { kind: 'pet', go: approachPoint(o, an.ai.pos, 0.45), look: an.ai.pos, pet: an, dur: 5 }; }
  else if (kind === 'relax') { if (a.zone !== 'out') return fail('Head outside first'); let best = null, bd = 16; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (terr.t[tIdx(i, j)] !== 's') continue; const [x, z] = cellCenter(i, j), dd = Math.hypot(x - pos.x, z - pos.z); if (dd < bd && !blockedAt(x, z, 'out')) { bd = dd; best = new THREE.Vector3(x, 0, z); } } if (!best) return fail('No sandy beach nearby'); plan = { kind: 'beach', go: best, dur: 12 }; }
  else if (kind === 'fish') { if (a.zone !== 'out') return fail('Head outside first'); let best = null, bd = 18, look = null; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (terr.t[tIdx(i, j)] === 'w') continue; const [x, z] = cellCenter(i, j); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!isLand(x + dx, z + dz)) { const dd = Math.hypot(x - pos.x, z - pos.z); if (dd < bd && !blockedAt(x + dx * 0.3, z + dz * 0.3, 'out')) { bd = dd; best = new THREE.Vector3(x + dx * 0.35, 0, z + dz * 0.35); look = new THREE.Vector3(x + dx * 3, 0, z + dz * 3); } } } if (!best) return fail('No shoreline nearby'); plan = { kind: 'fish', go: best, look, dur: 14 }; }
  else if (kind === 'ride') { if (a.zone !== 'out') return fail('Head outside first'); const b = nearest([...OBJ.values()].filter(q => q.def.bike && q.root.visible), pos, q => q.rec); if (!b) return fail('Place a bicycle nearby first'); plan = { kind: 'ride', go: approachPoint(o, b.rec, 0.4), bike: b, dur: 14 }; }
  if (!plan) return false;
  if (plan.go === null) return fail('Can’t reach that spot');
  a.act = Object.assign({ phase: plan.go ? 'go' : 'do', t: 0, path: null }, plan);
  if (plan.go) { a.tgt.set(plan.go.x, 0, plan.go.z); }
  else beginDo(o);
  return true;
}
function autoActivity(o) { const r = Math.random(), opts = ['sit', 'read', 'water', 'pet', 'sit', 'music']; if (ENV.nightAmt > 0.7) startAct(o, Math.random() < 0.6 ? 'sleep' : 'sit', true); else startAct(o, opts[Math.floor(r * opts.length)], true); }
function addProp(o, kind) {
  const R = o.rig; R.prop.clear(); const k = new Kit(); k.stack = [R.prop];
  if (kind === 'book') { k.b(0.16, 0.12, 0.03, '_red', 0, 0.05, 0.02, 0, 0.01); k.b(0.15, 0.11, 0.025, '_cream', 0, 0.05, 0.035, 0, 0.005); }
  else if (kind === 'can') { k.c(0.05, 0.055, 0.1, '_blue', 0, -0.02, 0.05); k.c(0.012, 0.015, 0.14, '_blue', 0, 0.0, 0.14, PI / 2 - 0.5); }
  else if (kind === 'rod') { k.c(0.008, 0.012, 1.2, '_trunk', 0, 0.3, 0.45, 1.0); k.c(0.002, 0.002, 0.7, '_white', 0, 0.45, 1.0, 0); }
  else if (kind === 'guitar') { const g = k.push(0, 0, 0.1); g.rotation.set(-0.3, 0.2, -1.1); k.s(0.12, '_orange', 0, 0, 0, 1, 1.05, 0.38); k.s(0.09, '_orange', 0, 0.16, 0, 1, 1, 0.38); k.b(0.04, 0.34, 0.025, '_trunk', 0, 0.38, 0.01, 0, 0.01); k.pop(); }
}
function endAct(o) { const a = o.ai; if (!a || !a.act) return; const R = o.rig; if (a.act.bike) { a.act.bike.root.visible = true; if (a.act.bikeProp) o.root.remove(a.act.bikeProp); } R.prop.clear(); resetPose(R); a.act = null; a.st = 'idle'; a.t = rand(1, 3); }
function beginDo(o) {
  const a = o.ai, act = a.act; act.phase = 'do'; act.t = 0; const R = o.rig;
  if (act.seat) { a.pos.copy(act.seat.p); a.yaw = act.seat.yaw; }
  if (act.look) a.yaw = Math.atan2(act.look.x - a.pos.x, act.look.z - a.pos.z);
  if (act.kind === 'read' || act.kind === 'readsit') addProp(o, 'book');
  if (act.kind === 'water') addProp(o, 'can');
  if (act.kind === 'fish') addProp(o, 'rod');
  if (act.kind === 'guitar') addProp(o, 'guitar');
  if (act.kind === 'ride') { act.bike.root.visible = false; const k = new Kit(act.bike.def, act.bike.rec); bicycle(k); for (const [s, m] of Object.entries(k.mats)) { const src = act.bike.mats[s]; if (src) m.copy(src); } act.bikeProp = k.g; o.root.add(k.g); act.center = new THREE.Vector3(a.pos.x, 0, a.pos.z); act.ang = 0; act.bikeHome = act.bike.rec; }
}
function personAct(o, dt, t) {
  const a = o.ai, act = a.act, R = o.rig, s = o.rec.s; act.t += dt;
  if (act.phase === 'go') {
    const moving = !moveToward(o, dt, 0.85 * Math.max(0.7, s)); a.pos.y = lerp(a.pos.y, yAt(o, a.pos.x, a.pos.z), Math.min(1, dt * 10));
    const sw = moving ? Math.sin(a.ph * 9) : 0; R.legs[0].rotation.x = sw * 0.6; R.legs[1].rotation.x = -sw * 0.6; personIdlePose(o, moving, sw, t);
    if (!moving || act.t > 15) { if (act.t > 15 && moving) { a.pos.x = a.tgt.x; a.pos.z = a.tgt.z; } beginDo(o); }
  } else {
    resetPose(R); const k = act.kind, hip = (o.rig.legs[0].position.y) * (o.rig.root.scale.x) * s;
    a.pos.y = (act.seat ? act.seat.p.y : yAt(o, a.pos.x, a.pos.z));
    if (k === 'wave') { R.arms[1].rotation.z = 2.6 + Math.sin(t * 9) * 0.35; R.head.rotation.z = Math.sin(t * 4) * 0.08; }
    else if (k === 'sit' || k === 'readsit' || k === 'piano') { a.pos.y = act.seat.p.y - hip; R.legs.forEach(l => l.rotation.x = -PI / 2 + 0.1); R.arms.forEach(l => l.rotation.x = -0.6); if (k === 'readsit') { R.arms.forEach(l => l.rotation.x = -1.2); R.head.rotation.x = 0.3; } if (k === 'piano') { R.arms.forEach((l, i) => l.rotation.x = -1.25 + Math.sin(t * 10 + i * 2) * 0.12); R.head.rotation.z = Math.sin(t * 2) * 0.1; if (Math.random() < dt * 2.5) fx('note', o.root.position.clone().add(new THREE.Vector3(0, 1, 0)), 1, { size: 0.2 }); } }
    else if (k === 'lounge') { a.pos.y = act.seat.p.y - hip * 0.3; R.body.rotation.x = -1.0; R.legs.forEach(l => l.rotation.x = -0.55); R.arms.forEach(l => l.rotation.z = 0.0); R.arms[0].rotation.z = -0.4; R.arms[1].rotation.z = 0.4; }
    else if (k === 'lie' || k === 'beach') { R.body.rotation.x = -PI / 2; const fwd = new THREE.Vector3(Math.sin(a.yaw), 0, Math.cos(a.yaw)); if (k === 'lie') { o.root.position.copy(act.seat.p).addScaledVector(fwd, 0.5 * s); o.root.position.y = act.seat.p.y + 0.02; } else { a.pos.y = groundY(a.pos.x, a.pos.z) + 0.08 * s; } R.body.position.y = 0.0; R.arms[0].rotation.z = -0.25; R.arms[1].rotation.z = 0.25; R.head.rotation.y = k === 'beach' ? Math.sin(t * 0.5) * 0.3 : 0.4; if (k === 'lie' && Math.random() < dt * 0.8) fx('zz', o.root.position.clone().add(new THREE.Vector3(0, 0.4, 0)).addScaledVector(fwd, -0.4 * s), 1, { size: 0.18, up: 0.4 }); }
    else if (k === 'read') { R.arms.forEach(l => l.rotation.x = -1.2); R.arms[0].rotation.z = 0.25; R.arms[1].rotation.z = -0.25; R.head.rotation.x = 0.35; }
    else if (k === 'water') { R.arms[1].rotation.x = -1.1; R.arms[1].rotation.z = Math.sin(t * 2) * 0.1; R.body.rotation.x = 0.1; if (Math.random() < dt * 8) fx('drop', R.prop.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(Math.sin(a.yaw) * 0.25, -0.05, Math.cos(a.yaw) * 0.25)), 1, { size: 0.08, up: -0.4, grav: 3, life: 0.6, spread: 0.3 }); }
    else if (k === 'pet') { R.legs.forEach(l => l.rotation.x = -0.9); R.body.position.y = -0.12; R.body.rotation.x = 0.35; R.arms[1].rotation.x = -1.0 + Math.sin(t * 6) * 0.25; R.arms[0].rotation.x = -0.4; if (Math.random() < dt * 1.5) fx('heart', act.pet.ai.pos.clone().add(new THREE.Vector3(0, 0.5, 0)), 1, { size: 0.18 }); if (act.pet.ai) { act.pet.ai.st = 'idle'; act.pet.ai.t = 2; act.pet.ai.yaw += angDiff(act.pet.ai.yaw, Math.atan2(a.pos.x - act.pet.ai.pos.x, a.pos.z - act.pet.ai.pos.z)) * dt * 4; } }
    else if (k === 'fish') { R.arms.forEach(l => l.rotation.x = -0.9); R.arms[1].rotation.z = -0.15; R.prop.rotation.x = Math.sin(t * 1.3) * 0.08; }
    else if (k === 'guitar') { R.arms[0].rotation.x = -0.9; R.arms[0].rotation.z = 0.6; R.arms[1].rotation.x = -0.7 + Math.sin(t * 12) * 0.15; R.head.rotation.z = Math.sin(t * 2) * 0.12; if (Math.random() < dt * 2.5) fx('note', o.root.position.clone().add(new THREE.Vector3(0, 0.9, 0)), 1, { size: 0.2 }); }
    else if (k === 'ride') {
      act.ang += dt * 0.55; const r = 2.2, nx = act.center.x + Math.sin(act.ang) * r - Math.sin(0) * r, nz = act.center.z + Math.cos(act.ang) * r - r; const tx = act.center.x + Math.sin(act.ang) * r, tz = act.center.z + (Math.cos(act.ang) - 1) * r;
      if (walkable(tx, tz, 'out', o)) { a.yaw = Math.atan2(tx - a.pos.x, tz - a.pos.z); a.pos.x = tx; a.pos.z = tz; } else act.ang -= dt * 1.1;
      a.pos.y = groundY(a.pos.x, a.pos.z); R.body.position.y = 0.3; R.legs.forEach((l, i) => l.rotation.x = -1.1 + Math.sin(t * 7 + i * PI) * 0.4); R.arms.forEach(l => l.rotation.x = -1.1); R.body.rotation.x = 0.2;
      act.bikeProp.position.set(0, -0.0, 0.0); act.bikeProp.scale.setScalar(1 / Math.max(0.5, s * o.rig.root.scale.x) * o.rig.root.scale.x);
    }
    if (k !== 'lie') { o.root.position.set(a.pos.x, a.pos.y + (o.rec.lift || 0), a.pos.z); }
    o.root.rotation.y = a.yaw; o.root.rotation.z = 0;
    if (act.t > act.dur) { if (k === 'ride' || k === 'lie' || k === 'sit' || k === 'readsit' || k === 'lounge' || k === 'piano') { if (act.seat) { const back = approachPoint(o, act.seat.p, 0.55); if (back) { a.pos.x = back.x; a.pos.z = back.z; } } if (k === 'ride') { a.pos.x = act.center.x + 0.4; a.pos.z = act.center.z; } } endAct(o); }
  }
}
