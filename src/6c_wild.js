/* ================= WILD GROWTH: weeds, stones, saplings sprout over time ================= */
const wdef = (id, name, slots, build, taps, extra = {}) => def(id, name, 'wild', 'Wild', slots, build, Object.assign({ wild: true, hidden: true, taps, small: true }, extra));
wdef('wild_weed', 'Weed', { a: ['Leaves', '#6f9a4e', 'painted'], b: ['Flower', '#E4D06A', 'painted'] }, k => {
  const r = mulberry(Math.floor(Math.random() * 1e6));
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r(), l = 0.18 + r() * 0.12; const m = k.s(0.06, 'a', Math.cos(a) * 0.07, 0.05 + l * 0.35, Math.sin(a) * 0.07, 0.35, l / 0.06 * 0.5, 0.12); m.rotation.set(Math.sin(a) * 0.7, -a, -Math.cos(a) * 0.7); }
  k.c(0.008, 0.01, 0.32, 'a', 0.02, 0.16, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.s(0.025, 'b', 0.02 + Math.cos(a) * 0.025, 0.33, Math.sin(a) * 0.025, 1, 0.5, 1); } k.s(0.015, '_orange', 0.02, 0.335, 0);
}, 1);
wdef('wild_thistle', 'Thistle', { a: ['Stem', '#5f8a52', 'painted'], b: ['Head', '#a98bb4', 'fabric'] }, k => {
  for (const [x, h] of [[0, 0.5], [0.08, 0.38], [-0.07, 0.42]]) { k.c(0.01, 0.014, h, 'a', x, h / 2, 0); k.s(0.045, 'a', x, h, 0, 1, 0.8, 1); k.n(0.035, 0.07, 'b', x, h + 0.05, 0, 10); for (let i = 0; i < 3; i++) k.n(0.03, 0.12, 'a', x + (i - 1) * 0.04, h * 0.4, 0.03, 4, 0.4, (i - 1) * 0.8); }
}, 1);
wdef('wild_sapling', 'Sapling', { a: ['Leaves', '#7fae5f', 'painted'], b: ['Stem', '#8a6a48', 'wood'] }, k => {
  k.c(0.018, 0.026, 0.5, 'b', 0, 0.25, 0); k.c(0.01, 0.012, 0.18, 'b', 0.05, 0.38, 0, 0, -0.8);
  for (const [x, y, z, s] of [[0, 0.55, 0, 0.11], [0.11, 0.45, 0.02, 0.08], [-0.06, 0.47, -0.04, 0.07]]) k.s(s, 'a', x, y, z, 1, 0.8, 1);
}, 1);
wdef('wild_tree', 'Scrubby tree', { a: ['Leaves', '#5d8a4c', 'painted'], b: ['Trunk', '#7d5f42', 'wood'] }, k => {
  const g = k.push(); k.c(0.08, 0.13, 1.0, 'b', 0.04, 0.5, 0, 0, -0.12, 9); k.c(0.04, 0.06, 0.55, 'b', -0.15, 0.85, 0.05, 0.2, 0.7, 8);
  canopy(k, 'a', 0.1, 1.3, 0, 0.45, 5, Math.floor(Math.random() * 99), 0.8); canopy(k, 'a', -0.35, 1.05, 0.1, 0.25, 3, 3, 0.85); k.pop(); swayAnim(k, g, 0.02);
}, 3, { small: false });
wdef('wild_stone', 'Stray stones', { a: ['Stone', '#ABA597', 'stone'] }, k => {
  const r = mulberry(Math.floor(Math.random() * 1e6)); for (let i = 0; i < 3; i++) { const m = k.m(dodG(0.12 + r() * 0.08), 'a', (r() - 0.5) * 0.35, 0.06, (r() - 0.5) * 0.35); m.scale.set(1.2, 0.65, 1); m.rotation.y = r() * 3; }
}, 2);
wdef('wild_bush', 'Bramble', { a: ['Leaves', '#4f7a45', 'painted'], b: ['Berries', '#7a3a4a', 'ceramic'] }, k => {
  canopy(k, 'a', 0, 0.22, 0, 0.24, 6, Math.floor(Math.random() * 99), 0.75); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.s(0.03, 'b', Math.cos(a) * 0.26, 0.2 + (i % 3) * 0.06, Math.sin(a) * 0.26); k.n(0.012, 0.08, '_trunk', Math.cos(a + 0.3) * 0.3, 0.25, Math.sin(a + 0.3) * 0.3, 4, Math.sin(a) * 1.2, -Math.cos(a) * 1.2); }
}, 2);

const WILD = { level: 'normal', timer: 14, cleared: 0, hinted: false };
const WILD_RATE = { gentle: [70, 110], normal: [28, 50], busy: [9, 16] };
function spawnWild(type, x, z, silent) {
  const rec = newRec(type, x, groundY(x, z), z, rand(0, TAU), { s: +rand(0.85, 1.15).toFixed(2), age: 0 });
  const o = spawn(rec); if (!o) return null; o.growT = 0; o.root.scale.setScalar(0.001);
  if (!silent) fx('spark', new THREE.Vector3(x, rec.y + 0.2, z), 3, { size: 0.14, up: 0.6 });
  return o;
}
function freeGround(x, z) { for (const q of OBJ.values()) { if (q.ai) { if (Math.hypot(q.ai.pos.x - x, q.ai.pos.z - z) < 0.5) return false; continue; } const b = q.box; if (x > b.min.x - 0.35 && x < b.max.x + 0.35 && z > b.min.z - 0.35 && z < b.max.z + 0.35) return false; } return true; }
function trySpawnWild() {
  let land = 0, wild = 0; for (let k = 0; k < N * N; k++) if (terr.t[k] !== 'w') land++; for (const o of OBJ.values()) if (o.def.wild) wild++;
  if (wild >= clamp(Math.round(land / 22), 4, 26)) return;
  for (let tries = 0; tries < 30; tries++) {
    const i = Math.floor(rand(0, N)), j = Math.floor(rand(0, N)), k = tIdx(i, j), t = terr.t[k];
    if (t === 'w' || t === 'd' || t === 'k' || coveredCells.has(k)) continue;
    const [cx, cz] = cellCenter(i, j), x = cx + rand(-0.3, 0.3), z = cz + rand(-0.3, 0.3);
    if (zoneAt(x, z, groundY(x, z)) !== 'out' || !freeGround(x, z)) continue;
    const r = Math.random(); const type = (t === 'g' || t === 'm') ? (r < 0.42 ? 'wild_weed' : r < 0.56 ? 'wild_thistle' : r < 0.82 ? 'wild_sapling' : 'wild_bush') : (r < 0.7 ? 'wild_stone' : 'wild_weed');
    spawnWild(type, x, z); scheduleSave();
    if (!WILD.hinted) { WILD.hinted = true; toast('Something sprouted on your island — tap it to clear it'); }
    return;
  }
}
function stepWild(dt) {
  for (const o of [...OBJ.values()]) {
    if (!o.def.wild) continue;
    o.rec.age = (o.rec.age || 0) + dt;
    if (o.growT != null && o.growT < 1) { o.growT = Math.min(1, o.growT + dt * 0.6); const e = 1 - Math.pow(1 - o.growT, 3); o.root.scale.setScalar(o.rec.s * Math.max(0.001, e)); }
    if (o.shakeT > 0) { o.shakeT -= dt; o.root.rotation.z = Math.sin(o.shakeT * 55) * 0.16 * (o.shakeT / 0.35); } else o.root.rotation.z = 0;
    if (o.def.id === 'wild_sapling' && o.rec.age > 150 && !o.shakeT) { const { x, z } = o.rec; despawn(o.rec.id); const n = spawnWild('wild_tree', x, z, true); if (n) n.growT = 0.3; scheduleSave(); }
  }
  if (WILD.level === 'off' || booting) return;
  WILD.timer -= dt; if (WILD.timer > 0) return; const [a, b] = WILD_RATE[WILD.level] || WILD_RATE.normal; WILD.timer = rand(a, b); trySpawnWild();
}
function hitWild(o) {
  if (!o || !o.def.wild) return; o.hits = (o.hits || 0) + 1; o.shakeT = 0.35;
  const p = o.root.position.clone(); p.y += 0.25; const stony = o.def.id === 'wild_stone', woody = o.def.id === 'wild_tree';
  sfx(stony ? 'clink' : woody ? 'chop' : 'pull'); fx(stony ? 'dust' : 'leaf', p, 4, { size: stony ? 0.3 : 0.16, up: 0.9, spread: 1.6, grav: stony ? 0 : 1.2, life: 0.9 });
  if (o.hits >= o.def.taps) {
    fx('dust', o.root.position.clone().setY(o.root.position.y + 0.1), 7, { size: 0.4, up: 0.5, spread: 2.5, life: 0.7 }); despawn(o.rec.id); WILD.cleared++;
    sfx('pop'); if (WILD.cleared % 5 === 0) toast(`Island tidy — ${WILD.cleared} cleared`); scheduleSave();
  }
}
function clearWildUnder(o) { const b = o.box; for (const q of [...OBJ.values()]) { if (!q.def.wild) continue; const { x, z } = q.rec; if (x > b.min.x - 0.1 && x < b.max.x + 0.1 && z > b.min.z - 0.1 && z < b.max.z + 0.1) { fx('dust', q.root.position.clone(), 3, { size: 0.25, up: 0.3, spread: 1.5, life: 0.5 }); despawn(q.rec.id); } } }
