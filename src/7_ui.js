/* ================= CAMERA (orbit by drag, pan with right button / two fingers) ================= */
const camCtl = { target: new THREE.Vector3(1, 0.6, 0.5), dist: 40, yaw: 0.62, pitch: 0.78, g: { target: new THREE.Vector3(1, 0.6, 0.5), dist: 30, yaw: 0.62, pitch: 0.78 }, moving: 0, vy: 0, vp: 0, held: false };
let insideId = null, eyeLevel = false; const _cv = new THREE.Vector3();
function camUpdate(dt) {
  const g = camCtl.g, a = 1 - Math.exp(-dt * 10);
  if (!camCtl.held) { g.yaw += camCtl.vy * dt; g.pitch += camCtl.vp * dt; const f = Math.exp(-dt * 4.5); camCtl.vy *= f; camCtl.vp *= f; if (Math.abs(camCtl.vy) < 0.002) camCtl.vy = 0; if (Math.abs(camCtl.vp) < 0.002) camCtl.vp = 0; }
  const ins = insideId && OBJ.get(insideId); if (insideId && !ins) exitHouse();
  g.dist = clamp(g.dist, ins ? 1.6 : 4, ins ? 16 : 70); g.pitch = clamp(g.pitch, ins ? 0.04 : 0.1, 1.45);
  if (ins) { const I = ins.interior; _cv.copy(g.target).applyMatrix4(ins.inv); _cv.x = clamp(_cv.x, I[0] + 0.2, I[2] - 0.2); _cv.z = clamp(_cv.z, I[1] + 0.2, I[3] - 0.2); _cv.y = I[4] + (g.pitch < 0.35 ? 0.62 : 0.4); _cv.applyMatrix4(ins.mat); g.target.copy(_cv); }
  else { g.target.x = clamp(g.target.x, -17, 17); g.target.z = clamp(g.target.z, -17, 17); }
  const before = camCtl.target.x + camCtl.target.z + camCtl.dist + camCtl.yaw + camCtl.pitch;
  camCtl.target.lerp(g.target, a); camCtl.dist = lerp(camCtl.dist, g.dist, a); camCtl.yaw += angDiff(camCtl.yaw, g.yaw) * a; camCtl.pitch = lerp(camCtl.pitch, g.pitch, a);
  camCtl.moving = Math.abs(before - (camCtl.target.x + camCtl.target.z + camCtl.dist + camCtl.yaw + camCtl.pitch));
  const cp = Math.cos(camCtl.pitch);
  camera.position.set(camCtl.target.x + Math.sin(camCtl.yaw) * cp * camCtl.dist, camCtl.target.y + Math.sin(camCtl.pitch) * camCtl.dist, camCtl.target.z + Math.cos(camCtl.yaw) * cp * camCtl.dist);
  camera.lookAt(camCtl.target); sky.position.copy(camera.position); stars.position.copy(camera.position);
}
function focusOn(p, dist = 9) { camCtl.g.target.set(p.x, Math.max(0.4, p.y + 0.4), p.z); camCtl.g.dist = dist; camCtl.g.pitch = Math.min(camCtl.g.pitch, 0.9); }
function overview() { if (insideId) exitHouse(); camCtl.g.target.set(1, 0.6, 0.5); camCtl.g.dist = 30; camCtl.g.pitch = 0.78; }
function enterHouse(o) {
  if (!o || !o.interior) return; insideId = o.rec.id; eyeLevel = false; select(null);
  const I = o.interior; _cv.set((I[0] + I[2]) / 2, I[4], (I[1] + I[3]) / 2).applyMatrix4(o.mat); camCtl.g.target.copy(_cv); camCtl.g.dist = Math.min(11, 3 + (I[2] - I[0]) * 0.9); camCtl.g.pitch = 0.82; camCtl.g.yaw = o.rec.r + 0.55;
  $('#inside').classList.add('open'); $('#insideName').textContent = 'Inside the ' + o.def.name.replace(/ \(.*\)/, '').toLowerCase(); $('#eyeBtn').classList.remove('on'); wallMode = false; $('#wallModeBtn').classList.remove('on');
  if (curCat !== 'furniture') setCategory('furniture'); sfx('door'); toast('You’re inside — tap any wall or floor to recolour that room, drag to look around');
}
function exitHouse() { const o = insideId && OBJ.get(insideId); insideId = null; wallMode = false; $('#wallModeBtn').classList.remove('on'); selPart = null; updateWallBtn(); eyeLevel = false; $('#inside').classList.remove('open'); if (o) { camCtl.g.target.set(o.rec.x, 0.6, o.rec.z); } camCtl.g.dist = 18; camCtl.g.pitch = 0.8; }
let wallMode = false;
function setWallMode(v) { wallMode = !!v && !!insideId; $('#wallModeBtn').classList.toggle('on', wallMode); if (wallMode) toast('Wall mode: tap any wall to pick it — it lights up. Then knock it down or close its doorway.'); else { selPart = null; updateWallBtn(); } }
function toggleEye() { eyeLevel = !eyeLevel; $('#eyeBtn').classList.toggle('on', eyeLevel); camCtl.g.pitch = eyeLevel ? 0.16 : 0.82; camCtl.g.dist = eyeLevel ? 4.4 : 8; }

/* ================= DOLLHOUSE CUTAWAY ================= */
let peekOn = false;
function prepBuilding(o) { o.walls = []; o.roofs = []; o.inners = []; o.root.traverse(n => { if (n.userData.wall) (n.userData.inner ? o.inners : o.walls).push(n); if (n.userData.roof) o.roofs.push(n); }); }
const _cd = new THREE.Vector3(), _wn = new THREE.Vector3();
function stepCutaway() {
  for (const o of OBJ.values()) {
    if (o.def.kind !== 'building') continue; if (!o.walls) prepBuilding(o);
    const inside = insideId === o.rec.id;
    const near = camCtl.dist < 15 && Math.hypot(o.rec.x - camCtl.target.x, o.rec.z - camCtl.target.z) < 6 + 2 * o.rec.s;
    const cut = peekOn || near || inside;
    _cd.set(camera.position.x - o.rec.x, 0, camera.position.z - o.rec.z); const camIn = inside && camCtl.pitch < 0.5; if (!camIn) _cd.normalize();
    for (const r of o.roofs) r.visible = !cut;
    for (const w of o.walls) { _wn.set(w.userData.wall.x, 0, w.userData.wall.z).applyAxisAngle(THREE.Object3D.DEFAULT_UP, o.rec.r); w.visible = !cut || (camIn ? _wn.dot(_cd.clone().normalize()) < 0.55 : _wn.dot(_cd) < 0.2); }
    const full = inside && camCtl.pitch < 0.55;
    for (const w of o.inners) w.scale.y = cut && !full && !(wallMode && inside) ? 0.4 : 1;
  }
}

/* ================= PICKING ================= */
const raycaster = new THREE.Raycaster(); const ndc = new THREE.Vector2();
function setNdc(e) { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); }
function visibleChain(m) { while (m) { if (!m.visible) return false; m = m.parent; } return true; }
function pickObject() {
  if (wallMode && insideId && OBJ.has(insideId)) { const o = OBJ.get(insideId), ms = []; o.root.traverse(n => { if (n.userData.part) n.traverse(m => { if (m.isMesh && m !== wallHL && visibleChain(m)) ms.push(m); }); }); raycaster.setFromCamera(ndc, camera); const hs = raycaster.intersectObjects(ms, false); if (hs.length) return { o, mesh: hs[0].object, point: hs[0].point }; }
  raycaster.setFromCamera(ndc, camera); const hits = raycaster.intersectObject(world, true);
  const th = rayTerrain(raycaster.ray);
  for (const h of hits) { if (!h.object.isMesh || h.object.userData.outline || !visibleChain(h.object)) continue; if (th && th.t < h.distance - 0.05) return null; const id = h.object.userData.oid; if (id && OBJ.has(id)) return { o: OBJ.get(id), mesh: h.object, point: h.point }; }
  return null;
}
function surfaceHit(ray, exclude, maxT = 400) {
  raycaster.ray.copy(ray); raycaster.far = maxT; const hits = raycaster.intersectObject(world, true); raycaster.far = Infinity;
  for (const h of hits) { const m = h.object; if (!m.userData.surface || !visibleChain(m) || exclude.has(m.userData.oid)) continue; if (!h.face) continue; _wn.copy(h.face.normal).transformDirection(m.matrixWorld); if (_wn.y < 0.6) continue; return h; }
  return null;
}
function placementHit(def, exclude = new Set()) {
  raycaster.setFromCamera(ndc, camera); const ray = raycaster.ray.clone();
  const th = rayTerrain(ray); const stack = !(def.kind === 'building' || def.cat === 'plants' && def.sub === 'Trees' || def.float);
  const sh = stack ? surfaceHit(ray, exclude) : null;
  if (sh && (!th || sh.distance < th.t + 0.01)) return { x: sh.point.x, y: sh.point.y, z: sh.point.z, water: false, surf: true, sup: sh.object.userData.oid };
  if (th) return { x: th.point.x, y: th.water ? WATER_Y : th.point.y, z: th.point.z, water: th.water, surf: false, sup: null };
  return null;
}
const _down = new THREE.Ray(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
function dropInfo(x, z, exclude, def, fromY = 9) {
  if (def && (def.kind === 'building' || def.float)) return { y: isLand(x, z) ? groundY(x, z) : WATER_Y, sup: null };
  _down.origin.set(x, fromY, z); const sh = surfaceHit(_down, exclude, 30); const g = isLand(x, z) ? groundY(x, z) : WATER_Y;
  return sh && sh.point.y >= g ? { y: sh.point.y, sup: sh.object.userData.oid } : { y: g, sup: null };
}
const dropY = (x, z, ex, def, fy) => dropInfo(x, z, ex, def, fy).y;
const snapV = v => gridOn ? Math.round(v * 2) / 2 : v;
function validFor(def, hit) {
  if (!hit) return false; if (def.kind === 'animal') { const mv = def.sp.mv; if (mv === 'swim' || mv === 'fish') return hit.water; if (mv === 'fly' || mv === 'flutter') return true; if (def.sp.amph) return true; return !hit.water || hit.surf; }
  if (def.kind === 'person') return !hit.water || hit.surf;
  if (def.float || def.water) return true;
  return !hit.water || hit.surf;
}

/* ================= GHOST (placement preview) ================= */
let ghost = null, mode = 'select', placeType = null, placeRot = 0, placeRotManual = false, gridOn = false;
function makeGhost(type) {
  clearGhost(); const o = spawn(newRec(type, 0, 0, 0, 0, placeExtra(type)), { ghost: true }); if (!o) return;
  o.root.traverse(m => { if (m.isMesh) { const src = Array.isArray(m.material) ? m.material[0] : m.material; const g = src.clone(); g.transparent = true; g.opacity = Math.min(src.opacity ?? 1, 0.62); g.depthWrite = false; if (g.emissive) g.emissive = new THREE.Color(0); m.material = g; m.castShadow = false; m.raycast = () => { }; } });
  o.root.visible = false; scene.add(o.root); ghost = o;
}
function clearGhost() { if (ghost) { scene.remove(ghost.root); ghost.root.traverse(m => { if (m.isMesh) { m.material.dispose && m.material.dispose(); if (m.userData.merged) m.geometry.dispose(); } }); ghost = null; } hideGuides(); }
function tintGhost(ok) { if (ghost.tinted === ok) return; ghost.tinted = ok; ghost.root.traverse(m => { if (m.isMesh && m.material.emissive) { m.material.emissive.set(ok ? '#000000' : '#c0392b'); m.material.emissiveIntensity = ok ? 0 : 0.6; } }); }
function updateGhost() {
  if (!ghost || mode !== 'place') return; const d = CAT[placeType]; const h = placementHit(d); if (!h) { ghost.root.visible = false; hideGuides(); return; }
  const x = snapV(h.x), z = snapV(h.z); let y = h.surf ? h.y : (h.water ? (d.kind === 'animal' && d.sp.mv === 'fish' ? -0.35 : WATER_Y) : groundY(x, z));
  if (d.kind === 'animal' && (d.sp.mv === 'fly' || d.sp.mv === 'flutter') && !h.surf) y = h.water ? WATER_Y + 0.6 : y;
  const f = fitPose(ghost, x, y, z, placeRot, 1, null, h.sup, { auto: !placeRotManual, search: true });
  if (f.r !== placeRot && !placeRotManual) placeRot = f.r;
  ghost.root.visible = true; ghost.root.position.set(f.x, f.y + 0.03, f.z); ghost.root.rotation.y = f.r; ghost.ok = validFor(d, h) && f.ok; ghost.hit = { x: f.x, y: f.y, z: f.z, r: f.r, water: h.water, sup: h.sup }; ghost.blocker = f.blocker; tintGhost(ghost.ok);
}
function placeAt(keep) {
  if (!ghost || !ghost.root.visible) return; const d = CAT[placeType];
  if (!ghost.ok) { toast(d.kind === 'animal' && ['swim', 'fish'].includes(d.sp.mv) ? `${d.name} needs water` : ghost.blocker ? `No room here — the ${ghost.blocker.def.name.toLowerCase()} is in the way` : 'That spot is in the water'); sfx('nope'); return; }
  const { x, y, z, r } = ghost.hit; const rec = newRec(placeType, x, y, z, r, placeExtra(placeType)); const o = spawn(rec); o.popT = 0;
  clearWildUnder(o); levelUnder(o); fx('dust', new THREE.Vector3(x, y + 0.05, z), 6, { size: 0.35, up: 0.3, spread: 2.5, life: 0.7 }); sfx('place'); commit();
  if (keep) { toast('Placed ' + d.name + ' — keep clicking to add more'); return; }
  endPlace(); select(rec.id); quickSlot = null; renderQuick();
}
function startPlace(type) {
  if (mode === 'place' && placeType === type) { endPlace(); return; }
  select(null); mode = 'place'; placeType = type; placeRotManual = false; makeGhost(type); updateGhost(); setHint(`Click to place ${CAT[type].name} · Shift-click to place several · R rotates`, 'Cancel');
  $$('.card').forEach(c => c.classList.toggle('on', c.dataset.id === type));
}
function endPlace() { if (mode !== 'place') return; mode = 'select'; placeType = null; clearGhost(); setHint(null); $$('.card.on').forEach(c => c.classList.remove('on')); }

/* ================= POINTER INPUT ================= */
const ptrs = new Map(); let gesture = null, press = null, dragging = false, dragData = null, hoverT = 0, moveFollow = false;
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.3);
function planePoint(e) { setNdc(e); raycaster.setFromCamera(ndc, camera); const p = new THREE.Vector3(); return raycaster.ray.intersectPlane(groundPlane, p) ? p : null; }
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  audioWake(); canvas.focus({ preventScroll: true }); closePops();
  canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); camCtl.vy = camCtl.vp = 0;
  if (ptrs.size === 2) { cancelPress(); const [a, b] = [...ptrs.values()]; gesture = { d: Math.hypot(a.x - b.x, a.y - b.y), ang: Math.atan2(b.y - a.y, b.x - a.x), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, dist: camCtl.g.dist, yaw: camCtl.g.yaw }; return; }
  if (ptrs.size > 2) return;
  setNdc(e);
  if (moveFollow) { finishDrag(); moveFollow = false; setHint(null); return; }
  const pan = e.button === 1 || e.button === 2;
  press = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, lt: performance.now(), pan, pp: planePoint(e), tgt: camCtl.g.target.clone(), moved: false, shift: e.shiftKey };
  if (pan || e.button !== 0) return;
  if (mode === 'terrain') { const th = rayTerrain(raycaster.ray); if (th) { press.stroke = new Set(); terrainStroke(th.point, press.stroke); } return; }
  if (mode === 'paint') { const h = pickObject(); if (h && h.mesh.userData.slot && h.o.mats[h.mesh.userData.slot]) { paintSlot(h.o, h.mesh.userData.slot, Object.assign({}, brush), true); pushRecent(brush.c); fx('spark', h.point, 6, { size: 0.16, spread: 1.5, color: brush.c }); press.painted = true; } return; }
  if (mode === 'place') return;
  const h = pickObject();
  if (h) { const id = h.o.rec.id; press.slot = h.mesh.userData.slot; for (let q = h.mesh; q && q !== h.o.root; q = q.parent) if (q.userData.part) { press.part = q.userData.part; break; } if (h.o.def.wild) press.wild = id; else if (selection.has(id) && !e.shiftKey && !wallMode) { press.obj = id; press.hit = h.point; } else press.pick = id; }
});
canvas.addEventListener('pointermove', e => {
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (gesture && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; camCtl.g.dist = clamp(gesture.dist * gesture.d / Math.max(20, d), 1.6, 70); camCtl.g.yaw = gesture.yaw - angDiff(gesture.ang, ang); panBy(mx - gesture.mx, my - gesture.my); gesture.mx = mx; gesture.my = my; return; }
  setNdc(e);
  if (moveFollow) { dragMove(); return; }
  if (mode === 'place' && !(press && press.moved)) updateGhost();
  if (mode === 'terrain') terrainHover();
  if (!press) { if (++hoverT % 3 === 0 && mode === 'select') { const h = pickObject(); canvas.style.cursor = h ? (h.o.def.wild ? 'crosshair' : 'pointer') : 'grab'; } return; }
  const dx = e.clientX - press.x, dy = e.clientY - press.y, far = Math.hypot(dx, dy) > 6;
  if (far) press.moved = true;
  if (press.stroke) { const th = rayTerrain(raycaster.ray); if (th) terrainStroke(th.point, press.stroke); return; }
  if (press.obj && far && !dragging && mode === 'select') beginDrag(press.hit);
  if (dragging) { dragMove(); return; }
  if (!press.moved) return;
  if (press.pan) { const p = planePoint(e); if (p && press.pp) { camCtl.g.target.copy(press.tgt).add(press.pp.clone().sub(p).setY(0)); camCtl.target.copy(camCtl.g.target); camUpdate(0); const p2 = planePoint(e); if (p2) { const corr = press.pp.clone().sub(p2).setY(0); camCtl.g.target.add(corr); camCtl.target.copy(camCtl.g.target); press.tgt.add(corr); } } canvas.style.cursor = 'move'; return; }
  const now = performance.now(), ddx = e.clientX - press.lx, ddy = e.clientY - press.ly, dts = Math.max(8, now - press.lt) / 1000;
  camCtl.held = true; camCtl.g.yaw -= ddx * 0.0065; camCtl.g.pitch += ddy * 0.005; camCtl.vy = -ddx * 0.0065 / dts * 0.5; camCtl.vp = ddy * 0.005 / dts * 0.5;
  press.lx = e.clientX; press.ly = e.clientY; press.lt = now; canvas.style.cursor = 'grabbing';
});
function panBy(dx, dy) { const s = camCtl.g.dist * 0.0016; const sp = Math.max(0.4, Math.sin(camCtl.pitch)); camCtl.g.target.x -= (dx * Math.cos(camCtl.yaw) + dy * Math.sin(camCtl.yaw) / sp) * s; camCtl.g.target.z -= (-dx * Math.sin(camCtl.yaw) + dy * Math.cos(camCtl.yaw) / sp) * s; }
function endPointer(e) {
  ptrs.delete(e.pointerId); camCtl.held = false; if (gesture) { if (ptrs.size < 2) gesture = null; press = null; return; }
  if (!press) return; const p = press; press = null; canvas.style.cursor = '';
  if (p.stroke) { if (p.stroke.size) commit(); return; }
  if (dragging) { finishDrag(); return; }
  if (p.moved) { if (performance.now() - p.lt > 90) camCtl.vy = camCtl.vp = 0; return; }
  if (p.pan) return;
  if (mode === 'place') { setNdc(e); updateGhost(); placeAt(e.shiftKey); return; }
  if (mode === 'paint') { if (p.painted) commitSoon(); return; }
  if (mode === 'terrain') return;
  if (p.wild) { hitWild(OBJ.get(p.wild)); return; }
  if (p.pick) { pickSlot = p.slot; selPart = p.part || null; select(p.pick, p.shift); return; }
  if (p.obj) { selPart = p.part || null; updateWallBtn(); setPart(OBJ.get(p.obj), p.slot); return; }
  select(null);
}
canvas.addEventListener('pointerup', endPointer); canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('dblclick', e => { setNdc(e); const h = pickObject(); if (!h || h.o.def.wild) return; if (h.o.def.kind === 'building' && h.o.interior && insideId !== h.o.rec.id) enterHouse(h.o); else focusOn(h.o.ai ? h.o.ai.pos : h.o.rec, h.o.def.kind === 'building' ? 13 : 7); });
canvas.addEventListener('wheel', e => { e.preventDefault(); camCtl.g.dist *= Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0012)); }, { passive: false });
function cancelPress() { if (dragging) finishDrag(true); press = null; camCtl.held = false; }

/* drag-move: sweeps the path so things can't pass through walls or each other */
function beginDrag(hit) {
  dragging = true; const ids = [...selection]; const mov = new Set(ids); const items = []; const extra = [];
  for (const id of ids) { const o = OBJ.get(id); if (!o) continue; const b = o.ai ? o.ai.pos : o.rec; items.push({ o, x0: b.x, y0: o.rec.y, z0: b.z, from: recClone(o.rec) }); if (o.def.kind === 'building') for (const q of contentsOf(o)) if (!mov.has(q.rec.id)) { mov.add(q.rec.id); const qb = q.ai ? q.ai.pos : q.rec; extra.push({ o: q, x0: qb.x, y0: q.ai ? qb.y : q.rec.y, z0: qb.z, from: recClone(q.rec), house: o }); } }
  for (const it of [...items, ...extra]) if (it.o.ai) endAct(it.o);
  dragData = { items, extra, mov, hit0: hit.clone ? hit.clone() : new THREE.Vector3(hit.x, hit.y, hit.z), L: { x: 0, z: 0 }, sup: null };
  sfx('pick'); setCtxVisible(false);
}
function groupFree(dx, dz, h) {
  const prim = dragData.items[0];
  for (const it of dragData.items) {
    const o = it.o; if (!eligible(o)) continue; const x = it.x0 + dx, z = it.z0 + dz, isP = it === prim;
    let y = it.y0, sup = null;
    if (isP && h && h.surf) { y = h.y; sup = h.sup; } else if (o.def.kind === 'building' || dragData.items.length === 1 && !dragData.sup) y = (o.def.float && !isLand(x, z)) ? WATER_Y : groundY(x, z);
    if (isP && dragData.sup && !(h && h.surf)) { y = it.y0; sup = dragData.sup; }
    if (blockerAt(o, x, y, z, o.rec.r, o.rec.s, dragData.mov, sup)) return false;
  }
  return true;
}
function sweepFree(L, tx, tz, h) { const d = Math.hypot(tx - L.x, tz - L.z), n = Math.min(24, Math.ceil(d / 0.12)); for (let i = 1; i <= n; i++) if (!groupFree(lerp(L.x, tx, i / n), lerp(L.z, tz, i / n), h)) return false; return true; }
function dragMove() {
  if (!dragData) return; const prim = dragData.items[0]; if (!prim) return; const h = placementHit(prim.o.def, dragData.mov); if (!h) return;
  let tx = snapV(prim.x0 + h.x - dragData.hit0.x) - prim.x0, tz = snapV(prim.z0 + h.z - dragData.hit0.z) - prim.z0;
  if (dragData.items.length === 1 && !prim.o.ai && eligible(prim.o)) { const y = h.surf ? h.y : groundY(prim.x0 + tx, prim.z0 + tz); const f = fitPose(prim.o, prim.x0 + tx, y, prim.z0 + tz, prim.o.rec.r, prim.o.rec.s, dragData.mov, h.sup, { search: false }); tx = f.x - prim.x0; tz = f.z - prim.z0; }
  const L = dragData.L;
  if (groupFree(tx, tz, h) && (moveFollow || sweepFree(L, tx, tz, h))) { L.x = tx; L.z = tz; }
  else if (Math.hypot(tx - L.x, tz - L.z) > 2.2 && groupFree(tx, tz, h)) { L.x = tx; L.z = tz; }
  else if (groupFree(tx, L.z, h) && sweepFree(L, tx, L.z, h)) L.x = tx;
  else if (groupFree(L.x, tz, h) && sweepFree(L, L.x, tz, h)) L.z = tz;
  dragData.sup = h.surf ? h.sup : null;
  let houseDy = 0;
  for (const it of dragData.items) {
    const o = it.o, d = o.def; const x = it.x0 + L.x, z = it.z0 + L.z; let y;
    if (it === prim && h.surf && Math.abs(L.x - tx) < 0.01 && Math.abs(L.z - tz) < 0.01) y = h.y; else y = dropY(x, z, dragData.mov, d);
    if (d.kind === 'animal' && d.sp.mv === 'fish') y = -0.35; if (d.float && !isLand(x, z)) y = WATER_Y;
    if (d.kind === 'building') houseDy = y - it.y0;
    o.rec.x = +x.toFixed(3); o.rec.z = +z.toFixed(3); o.rec.y = +y.toFixed(3);
    o.root.position.set(x, y + 0.16 + (o.rec.lift || 0), z); if (o.ai) { o.ai.pos.set(x, y, z); o.ai.home.set(x, y, z); }
  }
  for (const it of dragData.extra) { const o = it.o; const x = it.x0 + L.x, z = it.z0 + L.z, y = it.y0 + houseDy; o.rec.x = +x.toFixed(3); o.rec.z = +z.toFixed(3); o.rec.y = +y.toFixed(3); o.root.position.set(x, y + 0.16 + (o.rec.lift || 0), z); if (o.ai) { o.ai.pos.set(x, y, z); o.ai.home.set(x, y, z); } }
}
function finishDrag(cancel) {
  hideGuides(); if (!dragData) { dragging = false; return; }
  for (const it of [...dragData.items, ...dragData.extra]) { const o = it.o; if (cancel) Object.assign(o.rec, it.from); applyXform(o); if (!dragData.extra.includes(it)) { o.popT = 0; fx('dust', new THREE.Vector3(o.rec.x, o.rec.y + 0.05, o.rec.z), 4, { size: 0.3, up: 0.25, spread: 2, life: 0.6 }); if (eligible(o)) clearWildUnder(o); levelUnder(o); } }
  dragging = false; dragData = null; sfx('place'); if (!cancel) commit(); setCtxVisible(true);
}

/* ================= OBJECT ACTIONS ================= */
function nudgeFree(o, x, y, z, r, s, mov, sup) { const f = fitPose(o, x, y, z, r, s, mov, sup, { search: true, align: false, snap: false }); return f.ok ? f : null; }
function rotateSel(dir) {
  if (mode === 'place') { placeRot += dir * PI / 4; placeRotManual = true; updateGhost(); sfx('tick'); return; }
  if (!selection.size) return; let blocked = 0;
  for (const id of selection) {
    const o = OBJ.get(id); if (!o) continue; const step = o.def.kind === 'building' ? PI / 2 : PI / 4, nr = +((o.rec.r + dir * step + TAU) % TAU).toFixed(4);
    if (o.ai) { o.rec.r = nr; o.ai.yaw = nr; continue; }
    const cont = o.def.kind === 'building' ? contentsOf(o) : [], mov = new Set([id, ...cont.map(q => q.rec.id)]);
    let pos = { x: o.rec.x, y: o.rec.y, z: o.rec.z };
    if (eligible(o) && blockerAt(o, pos.x, pos.y, pos.z, nr, o.rec.s, mov, null)) { const f = o.def.kind === 'building' ? null : nudgeFree(o, pos.x, pos.y, pos.z, nr, o.rec.s, mov, null); if (!f || Math.hypot(f.x - pos.x, f.z - pos.z) > 0.7) { blocked++; o.shakeT = 0.3; continue; } pos = f; }
    const dr = angDiff(o.rec.r, nr), c = Math.cos(dr), sn = Math.sin(dr);
    for (const q of cont) { const qb = q.ai ? q.ai.pos : q.rec, ox = qb.x - o.rec.x, oz = qb.z - o.rec.z; q.rec.x = +(pos.x + ox * c + oz * sn).toFixed(3); q.rec.z = +(pos.z - ox * sn + oz * c).toFixed(3); q.rec.r = +((q.rec.r + dr + TAU) % TAU).toFixed(4); applyXform(q); }
    o.rec.x = pos.x; o.rec.z = pos.z; o.rec.r = nr; applyXform(o);
  }
  if (blocked) { toast('No room to turn it here — move it out a little'); sfx('nope'); } else sfx('tick');
  commit();
}
function deleteSel(force) {
  if (!selection.size) return; const only = selection.size === 1 && OBJ.get(primarySel);
  if (only && only.def.expand && selPart && !force) { setWall(only, selPart, 'open'); return; }
  if (!force && [...selection].some(id => OBJ.get(id).def.kind === 'building')) { confirmBox('Delete the whole house?', 'The house disappears (Undo brings it back). To remove just one wall, tap that wall inside the house and choose “Knock down wall”.', 'Delete house', () => deleteSel(true), true); return; }
  const n = selection.size; for (const id of [...selection]) { const o = OBJ.get(id); fx('dust', o.root.position.clone(), 6, { size: 0.35, up: 0.4, spread: 2.5, life: 0.6 }); despawn(id); } select(null); sfx('delete'); commit(); toast(n > 1 ? `Deleted ${n} objects` : 'Deleted — Undo brings it back'); }
function duplicateSel() {
  if (!selection.size) return; const ids = []; let fail = 0;
  for (const id of selection) {
    const o = OBJ.get(id); const r = recClone(o.rec); r.id = uid(); const b = o.ai ? o.ai.pos : o.rec; const d = o.def;
    let x = b.x + (d.kind === 'building' ? (o.box.max.x - o.box.min.x) + 0.8 : 0.8), z = b.z + (o.ai ? 0.6 : 0);
    let y = d.float && !isLand(x, z) ? WATER_Y : (d.kind === 'animal' && d.sp.mv === 'fish') ? -0.35 : dropY(x, z, new Set(), d, o.rec.y + 2);
    if (eligible(o)) { const f = fitPose(o, x, y, z, r.r, r.s, null, null, { search: true, align: false, far: true }); if (!f.ok) { fail++; continue; } x = f.x; y = f.y; z = f.z; }
    Object.assign(r, { x: +x.toFixed(3), y: +y.toFixed(3), z: +z.toFixed(3) }); if (r.name) r.name = r.name + ' 2';
    const n = spawn(r); n.popT = 0; if (eligible(n)) clearWildUnder(n); ids.push(r.id);
  }
  if (!ids.length) { toast('No free space nearby to copy it'); sfx('nope'); return; }
  select(null); ids.forEach(id => select(id, true)); sfx('place'); commit(); toast(fail ? 'Copied what fit' : 'Duplicated');
}
function setScaleSel(v, final) {
  let bad = 0;
  for (const id of selection) { const o = OBJ.get(id); if (o.s0 == null) o.s0 = o.rec.s; o.rec.s = v; if (!o.ai) applyXform(o); else o.root.scale.setScalar(v);
    if (final) { if (eligible(o) && blockerAt(o, o.rec.x, o.rec.y, o.rec.z, o.rec.r, v, new Set(o.def.kind === 'building' ? [id, ...contentsOf(o).map(q => q.rec.id)] : [id]), null)) { o.rec.s = o.s0; applyXform(o); bad++; } o.s0 = null; } }
  if (final) { if (bad) { toast('Too big for this spot — something is in the way'); sfx('nope'); $('#sizeRange').value = Math.round(OBJ.get(primarySel).rec.s * 100); $('#sizeVal').textContent = $('#sizeRange').value + '%'; } commit(); }
}
function liftSel(dy) { for (const id of selection) { const o = OBJ.get(id); o.rec.lift = dy === 0 ? 0 : +clamp((o.rec.lift || 0) + dy, -0.5, 3).toFixed(2); if (!o.ai) applyXform(o); } sfx('tick'); commit(); }
let commitTimer = null; const commitSoon = () => { clearTimeout(commitTimer); commitTimer = setTimeout(commit, 350); };
function paintSlot(o, slot, patch, live = true) { const sd = o.slots[slot]; if (!sd) return; const cur = Object.assign(defaultPaint(sd), o.rec.paint[slot]); const p = Object.assign(cur, patch); o.rec.paint[slot] = p; paintMat(o.mats[slot], p, live); o.popT = 0.25; sfx('paint'); }
/* houses sit on a level foundation: flatten the ground under their footprint */
function levelUnder(o) {
  if (o.def.kind !== 'building') return; const c = cellOf(o.rec.x, o.rec.z); if (!c) return; const k0 = tIdx(c[0], c[1]); const h0 = Math.max(1, terr.h[k0]), t0 = terr.t[k0] === 'w' ? 'g' : terr.t[k0]; const lb = o.lb; let changed = false;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [x, z] = cellCenter(i, j); _v.set(x, 0, z).applyMatrix4(o.inv); if (_v.x < lb.min.x - 0.3 || _v.x > lb.max.x + 0.3 || _v.z < lb.min.z - 0.3 || _v.z > lb.max.z + 0.3) continue; const k = tIdx(i, j); if (terr.h[k] !== h0 || terr.t[k] === 'w') { if (terr.t[k] === 'w') terr.t[k] = t0 === 's' ? 's' : 'g'; terr.h[k] = h0; changed = true; } }
  if (changed) { const y = cellTop(c[0], c[1]); const dy = y - o.rec.y; if (Math.abs(dy) > 0.001) { for (const q of contentsOf(o)) { q.rec.y = +(q.rec.y + dy).toFixed(3); applyXform(q); } o.rec.y = +y.toFixed(3); applyXform(o); } terrainDirty = true; }
}
/* expandable house */
const placeExtra = t => t === 'cottage' ? { opts: { size: 'roomy' } } : {};
function expandHouse(o, dc, dr, opt) {
  const op = cotOpts(o.rec), lim = COT_SIZES[(opt && opt.size) || op.size], nc = clamp(op.cols + dc, 1, lim.cols), nr = clamp(op.rows + dr, 1, lim.rows);
  const no = cotOpts({ opts: Object.assign({}, o.rec.opts, op, { cols: nc, rows: nr }, opt || {}) }); no.cols = Math.min(no.cols, nc); no.rows = Math.min(no.rows, nr);
  if (no.cols === op.cols && no.rows === op.rows && !opt) { toast(dc > 0 || dr > 0 ? 'That’s the biggest it gets' : 'That’s the smallest it gets'); return; }
  const dO = cotDims(op), dN = cotDims(no), resize = no.size !== op.size, kx = dN.rw / dO.rw, kz = dN.rd / dO.rd;
  const lx = (dN.W - dO.W) / 2, lz = -(dN.D - dO.D) / 2, c = Math.cos(o.rec.r), sn = Math.sin(o.rec.r), S = o.rec.s;
  const nx = o.rec.x + (lx * c + lz * sn) * S, nz = o.rec.z + (-lx * sn + lz * c) * S;
  /* rooms stretch from the front-left corner: carry everything inside along with them */
  const hx0 = o.rec.x, hz0 = o.rec.z, remap = p => { const dx = p.x - hx0, dz = p.z - hz0, ox = (dx * c - dz * sn) / S, oz = (dx * sn + dz * c) / S; const nlx = (ox + dO.W / 2) * kx - dN.W / 2, nlz = dN.D / 2 - (dO.D / 2 - oz) * kz; return { x: nx + (nlx * c + nlz * sn) * S, z: nz + (-nlx * sn + nlz * c) * S }; };
  const cont = contentsOf(o); const g = spawn(Object.assign(recClone(o.rec), { opts: no, x: nx, z: nz }), { ghost: true });
  g.rec = Object.assign(recClone(o.rec), { opts: no, x: nx, z: nz }); g.mat = new THREE.Matrix4().compose(new THREE.Vector3(nx, o.rec.y, nz), new THREE.Quaternion().setFromAxisAngle(_up, o.rec.r), new THREE.Vector3(1, 1, 1).multiplyScalar(o.rec.s)); g.inv = g.mat.clone().invert();
  const I = g.interior, out = cont.filter(q => { const pp = q.ai ? q.ai.pos : q.rec; if (zoneAt(pp.x, pp.z, pp.y) !== o.rec.id) return false; const p = resize ? Object.assign({}, remap(pp)) : pp; _v.set(p.x, 0, p.z).applyMatrix4(g.inv); return !(_v.x > I[0] && _v.x < I[2] && _v.z > I[1] && _v.z < I[3]); });
  if (out.length) { toast('Empty the rooms you’re removing first: ' + [...new Set(out.map(q => q.rec.name || q.def.name.toLowerCase()))].slice(0, 3).join(', ')); sfx('nope'); return; }
  const mov = new Set([o.rec.id, ...cont.map(q => q.rec.id)]);
  const b = blockerAt(g, nx, o.rec.y, nz, o.rec.r, o.rec.s, mov, null);
  const dropG = () => g.root.traverse(m => { if (m.isMesh && m.userData.merged) m.geometry.dispose(); });
  if (b) { dropG(); toast(`Something’s in the way: the ${b.def.name.toLowerCase()} — move it first`); sfx('nope'); b.shakeT = 0.35; return; }
  for (const q of OBJ.values()) { if (mov.has(q.rec.id) || q.def.kind === 'building' || q.def.wild) continue; const p = q.ai ? q.ai.pos : q.rec; _v.set(p.x, 0, p.z).applyMatrix4(g.inv); if (_v.x > I[0] && _v.x < I[2] && _v.z > I[1] && _v.z < I[3] && !q.ai && !q.def.flat) { dropG(); toast(`Something’s in the way: the ${q.def.name.toLowerCase()} — move it first`); sfx('nope'); return; } }
  dropG(); o.rec.opts = no; o.rec.x = +nx.toFixed(3); o.rec.z = +nz.toFixed(3); const id = o.rec.id; const rec = o.rec; despawn(id); const n = spawn(rec); n.popT = 0.2; selPart = null; if (resize) for (const q of cont) { const pp = q.ai ? q.ai.pos : q.rec, m = remap(pp); if (q.ai) { q.ai.pos.x = m.x; q.ai.pos.z = m.z; } q.rec.x = +m.x.toFixed(3); q.rec.z = +m.z.toFixed(3); applyXform(q); } select(id); clearWildUnder(n); levelUnder(n);
  fx('dust', new THREE.Vector3(nx, rec.y + 0.2, nz), 10, { size: 0.5, up: 0.4, spread: 5, life: 0.8 }); sfx('build'); commit(); coverDirty = true;
  if (drawerMode === 'expand') renderExpandPanel($('#drawer'), n);
}

/* ================= UI: toasts / hint / modal ================= */
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; $('#toasts').append(t); setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = 0; setTimeout(() => t.remove(), 300); }, 1800); while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove(); }
let hintAction = null;
function setHint(text, btn) { const h = $('#hint'); if (!text) { h.classList.remove('open'); return; } $('#hintText').textContent = text; $('#hintBtn').textContent = btn || 'Done'; h.classList.add('open'); }
$('#hintBtn').onclick = () => { if (mode === 'place') endPlace(); else if (mode === 'terrain' || mode === 'paint') setCategory(null); if (moveFollow) { finishDrag(true); moveFollow = false; } setHint(null); };
function modal(html, onMount) { $('#modalBox').innerHTML = html; $('#modal').classList.add('open'); if (onMount) onMount($('#modalBox')); }
function closeModal() { $('#modal').classList.remove('open'); $('#modalBox').innerHTML = ''; }
$('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal') closeModal(); });
function confirmBox(title, text, ok, fn, warn) { modal(`<h3>${esc(title)}</h3><p>${esc(text)}</p><div class="mrow"><button class="btn ghost" data-x>Cancel</button><button class="btn ${warn ? 'warn' : ''}" data-ok>${esc(ok)}</button></div>`, b => { b.querySelector('[data-x]').onclick = closeModal; b.querySelector('[data-ok]').onclick = () => { closeModal(); fn(); }; b.querySelector('[data-ok]').focus(); }); }

/* ================= SAVE INDICATOR / TOP BAR ================= */
function setSaveState(s) { const d = $('#saveDot'); d.className = s === 'busy' ? 'busy' : s === 'err' ? 'err' : ''; d.querySelector('span').textContent = s === 'busy' ? 'Saving…' : s === 'err' ? (LS.ok ? 'Not saved' : 'Saving off') : 'Saved'; d.title = s === 'err' ? 'This browser is blocking storage, so changes last only until you close the page. Use Export to keep a copy.' : 'Your island saves automatically in this browser'; }
function updateUndo() { $('#undoBtn').disabled = HIST.idx <= 0; $('#redoBtn').disabled = HIST.idx >= HIST.stack.length - 1; }
function updateEnvButtons() { $$('[data-time]').forEach(b => b.classList.toggle('on', b.dataset.time === ENV.time)); $$('[data-weather]').forEach(b => b.classList.toggle('on', b.dataset.weather === ENV.weather)); $$('[data-auto=w]').forEach(b => b.classList.toggle('on', PREFS.autoW)); $$('[data-auto=t]').forEach(b => b.classList.toggle('on', PREFS.autoT)); const ic = { morning: 'i-sunrise', afternoon: 'i-sun', sunset: 'i-sunset', night: 'i-moon' }[ENV.time]; $('#envBtn use').setAttribute('href', '#' + ic); }
$$('[data-time]').forEach(b => b.onclick = () => { setEnv(b.dataset.time, null); tTimer = 200; sfx('tick'); });
$$('[data-weather]').forEach(b => b.onclick = () => { setEnv(null, b.dataset.weather); wTimer = 200; sfx('tick'); });
$$('[data-auto]').forEach(b => b.onclick = () => { if (b.dataset.auto === 'w') { PREFS.autoW = !PREFS.autoW; wTimer = 40; toast(PREFS.autoW ? 'Weather will change by itself' : 'Weather stays as you set it'); } else { PREFS.autoT = !PREFS.autoT; tTimer = 60; toast(PREFS.autoT ? 'Day and night now cycle by themselves' : 'Time of day stays as you set it'); } savePrefs(); updateEnvButtons(); sfx('tick'); });
$('#envBtn').onclick = e => { e.stopPropagation(); $('#envPop').classList.toggle('open'); };
function closePops() { $('#envPop').classList.remove('open'); $('#sizePop').classList.remove('open'); }
$('#undoBtn').onclick = undo; $('#redoBtn').onclick = redo;
$('#islandName').addEventListener('change', e => { islandName = e.target.value.trim() || 'My Pocket Island'; e.target.value = islandName; commit(); });
$('#islandName').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); e.stopPropagation(); });
$('#zoomIn').onclick = () => camCtl.g.dist *= 0.78; $('#zoomOut').onclick = () => camCtl.g.dist *= 1.28;
$('#rotL').onclick = () => camCtl.g.yaw += PI / 4; $('#rotR').onclick = () => camCtl.g.yaw -= PI / 4;
$('#wallModeBtn').onclick = () => { const o = insideId && OBJ.get(insideId); if (!o) return; if (!o.def.expand) { toast('Only the cottage has walls you can knock down'); return; } setWallMode(!wallMode); }; $('#insideExit').onclick = exitHouse; $('#eyeBtn').onclick = toggleEye; $('#roomsBtn').onclick = () => { const o = insideId && OBJ.get(insideId); if (!o) return; if (!o.def.expand) { toast('Only the cottage can change its rooms'); return; } select(insideId); openDrawer('expand'); };
$('#overview').onclick = overview;
$('#peekBtn').onclick = () => { peekOn = !peekOn; $('#peekBtn').classList.toggle('on', peekOn); toast(peekOn ? 'Roofs and front walls lifted — decorate inside' : 'Houses closed up'); };
$('#gridBtn').onclick = () => { gridOn = !gridOn; $('#gridBtn').classList.toggle('on', gridOn); toast(gridOn ? 'Snapping to grid' : 'Free placement'); };
$('#soundBtn').onclick = () => { audioWake(); setMuted(!AUD.muted); };
$('#shotBtn').onclick = () => { select(null); endPlace(); document.body.classList.add('shot'); };
$('#shotExit').onclick = () => document.body.classList.remove('shot');
$('#shotSave').onclick = () => {
  document.body.classList.add('capturing'); renderer.render(scene, camera); let url = ''; try { url = canvas.toDataURL('image/png'); } catch (e) { }
  document.body.classList.remove('capturing'); sfx('shutter');
  if (!url) { toast('This browser blocked image capture'); return; }
  modal(`<h3>Your island snapshot</h3><img src="${url}" alt="Snapshot of your island"><p>Right-click or long-press the picture to save it.</p><div class="mrow"><button class="btn ghost" data-copy>Copy image</button><button class="btn" data-x>Close</button></div>`, b => { b.querySelector('[data-x]').onclick = closeModal; b.querySelector('[data-copy]').onclick = async () => { try { const blob = await (await fetch(url)).blob(); await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); toast('Image copied'); } catch (e) { toast('Copy isn’t allowed here — right-click the picture instead'); } }; });
};
$('#setBtn').onclick = () => openDrawer('settings');

/* ================= BOTTOM TOOLBAR + TRAY ================= */
let curCat = null, curSub = 'All', searchQ = '';
$$('.tb').forEach(b => b.onclick = () => setCategory(curCat === b.dataset.cat ? null : b.dataset.cat));
function setCategory(cat) {
  if (mode === 'place') endPlace(); if (mode === 'terrain' || mode === 'paint') { mode = 'select'; setHint(null); terrCursor.visible = false; }
  curCat = cat; curSub = 'All'; searchQ = '';
  $$('.tb').forEach(b => b.classList.toggle('on', b.dataset.cat === cat));
  const tray = $('#tray');
  document.body.classList.toggle('tray', !!cat);
  if (!cat) { tray.hidden = true; return; }
  tray.hidden = false; select(null); closeDrawer();
  if (cat === 'terrain') { mode = 'terrain'; renderTerrainTray(); setHint('Drag across the island to shape it', 'Done'); return; }
  if (cat === 'paint') { mode = 'paint'; renderPaintTray(); setHint('Tap any part of an object to paint it', 'Done'); return; }
  renderTray();
}
function catItems() { return Object.values(CAT).filter(d => !d.hidden && (curCat === 'all' ? true : d.cat === curCat)); }
function renderTray() {
  const tray = $('#tray'), isAll = curCat === 'all', subs = isAll ? Object.keys(CATS).filter(k => k !== 'wild').map(k => CATS[k].label) : CATS[curCat].subs;
  tray.innerHTML = `<div class="trayHead"><h3>${esc(isAll ? 'All objects' : CATS[curCat].label)}</h3><label class="search"><svg class="i" style="width:18px;height:18px;opacity:.5"><use href="#i-search"/></svg><input id="trSearch" placeholder="Search…" aria-label="Search objects" value="${esc(searchQ)}"></label><button class="ib x" id="trClose" aria-label="Close"><svg class="i"><use href="#i-x"/></svg></button></div>
  <div class="chips" role="tablist">${['All', ...subs].map(s => `<button class="chip ${s === curSub ? 'on' : ''}" data-sub="${esc(s)}">${esc(s)}</button>`).join('')}</div><div class="grid" id="trGrid"></div>`;
  $('#trClose').onclick = () => setCategory(null);
  const inp = $('#trSearch'); inp.oninput = () => { searchQ = inp.value; fillGrid(); }; inp.onkeydown = e => e.stopPropagation();
  $$('.chip', tray).forEach(c => c.onclick = () => { curSub = c.dataset.sub; $$('.chip', tray).forEach(x => x.classList.toggle('on', x === c)); fillGrid(); });
  fillGrid();
}
function fillGrid() {
  const g = $('#trGrid'); const q = searchQ.trim().toLowerCase();
  let items = (q ? Object.values(CAT).filter(d => !d.hidden) : catItems()).filter(d => !q || d.name.toLowerCase().includes(q) || d.sub.toLowerCase().includes(q));
  if (curSub !== 'All') items = items.filter(d => curCat === 'all' ? CATS[d.cat].label === curSub : d.sub === curSub);
  g.innerHTML = items.length ? items.map(d => `<button class="card" data-id="${d.id}" title="${esc(d.name)}"><img class="th ${THUMB[d.id] ? '' : 'ld'}" draggable="false" alt="" ${THUMB[d.id] ? `src="${THUMB[d.id]}"` : ''}><span>${esc(d.name)}</span></button>`).join('') : `<div class="empty">Nothing matches “${esc(searchQ)}”. Try another word.</div>`;
  $$('.card', g).forEach(c => { cardDrag(c); });
  queueThumbs(items.map(d => d.id));
}
function cardDrag(c) {
  c.addEventListener('pointerdown', e => {
    audioWake(); const id = c.dataset.id, sx = e.clientX, sy = e.clientY; let dragOut = false;
    const mv = ev => { if (!dragOut && (Math.abs(ev.clientY - sy) > 18 || Math.abs(ev.clientX - sx) > 24 && ev.clientY < $('#tray').getBoundingClientRect().top)) { dragOut = true; if (!(mode === 'place' && placeType === id)) startPlace(id); } if (dragOut) { setNdc(ev); updateGhost(); } };
    const up = ev => { cancel(); if (dragOut) { const el = document.elementFromPoint(ev.clientX, ev.clientY); if (el === canvas) { setNdc(ev); updateGhost(); placeAt(); } } else startPlace(id); };
    const cancel = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel);
  });
  c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); startPlace(c.dataset.id); if (ghost) { setNdc({ clientX: innerWidth / 2, clientY: innerHeight / 2 }); updateGhost(); } } });
}

/* thumbnails rendered by a small second renderer */
const THUMB = {}; let thumbR = null, thumbS = null, thumbC = null; const thumbQ = [];
function initThumbs() {
  try { thumbR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { return; }
  thumbR.setSize(144, 128); thumbR.setPixelRatio(1); thumbR.toneMapping = THREE.ACESFilmicToneMapping; thumbR.outputColorSpace = THREE.SRGBColorSpace;
  thumbS = new THREE.Scene(); thumbS.add(new THREE.HemisphereLight(0xffffff, 0xb9a882, 1.4)); const dl = new THREE.DirectionalLight(0xfff3e0, 2.2); dl.position.set(3, 5, 4); thumbS.add(dl);
  const pm = new THREE.PMREMGenerator(thumbR); const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(5, 16, 8), new THREE.MeshBasicMaterial({ color: '#f3ead8', side: THREE.BackSide }))); thumbS.environment = pm.fromScene(es).texture;
  thumbC = new THREE.PerspectiveCamera(26, 144 / 128, 0.05, 200);
}
function queueThumbs(ids) { for (const id of ids) if (!THUMB[id] && !thumbQ.includes(id)) thumbQ.push(id); }
function stepThumbs() {
  if (!thumbR || dragging || camCtl.held || camCtl.moving > 0.02 || (press && press.moved)) return; let n = 0;
  while (thumbQ.length && n < 1) {
    const id = thumbQ.shift(); n++;
    const o = spawn(newRec(id, 0, 0, 0, 0), { ghost: true }); if (!o) continue;
    const d = o.def; if (d.kind === 'building') o.root.traverse(x => { if (x.userData.roof) x.visible = true; });
    thumbS.add(o.root); o.root.rotation.y = d.kind === 'person' || d.kind === 'animal' ? 0.5 : -0.5;
    const b = new THREE.Box3().setFromObject(o.root), c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3()), r = Math.max(sz.x, sz.y * 1.05, sz.z) * 0.62 + 0.02;
    const dist = r / Math.tan(13 * PI / 180) * 0.9; thumbC.position.set(c.x + dist * 0.62, c.y + dist * 0.55, c.z + dist * 0.62); thumbC.lookAt(c);
    thumbR.render(thumbS, thumbC); THUMB[id] = thumbR.domElement.toDataURL('image/png'); thumbS.remove(o.root);
    const img = document.querySelector(`.card[data-id="${id}"] img`); if (img) { img.src = THUMB[id]; img.classList.remove('ld'); }
  }
}

/* ================= TERRAIN TOOL ================= */
const TTOOLS = [['g', 'Grass', TT.g.top], ['m', 'Meadow', TT.m.top], ['s', 'Sand', TT.s.top], ['r', 'Stone', TT.r.top], ['d', 'Dirt path', TT.d.top], ['k', 'Wood deck', TT.k.top], ['w', 'Pond / water', '#61BCC5'], ['up', 'Raise', null], ['down', 'Lower', null], ['flat', 'Flatten', null]];
let tTool = 'g', tSize = 1;
const terrCursor = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 1), new THREE.MeshBasicMaterial({ color: '#fff8e0', transparent: true, opacity: 0.45, depthWrite: false })); terrCursor.visible = false; scene.add(terrCursor);
function renderTerrainTray() {
  const tray = $('#tray');
  tray.innerHTML = `<div class="trayHead"><h3>Terrain</h3><span class="note">Paint ground, dig ponds, raise hills — raising the sea grows the island</span><button class="ib x" id="trClose" aria-label="Close"><svg class="i"><use href="#i-x"/></svg></button></div>
  <div class="tools">${TTOOLS.map(([id, n, c]) => `<button class="tool ${id === tTool ? 'on' : ''}" data-t="${id}">${c ? `<i style="background:${c}"></i>` : `<svg class="i"><use href="#i-${id === 'up' ? 'up' : id === 'down' ? 'down' : 'minus'}"/></svg>`}${n}</button>`).join('')}</div>
  <div class="row"><span class="lbl">Brush</span>${[1, 2, 3].map(s => `<button class="chip ${s === tSize ? 'on' : ''}" data-s="${s}">${['Small', 'Medium', 'Large'][s - 1]}</button>`).join('')}</div>`;
  $('#trClose').onclick = () => setCategory(null);
  $$('.tool', tray).forEach(b => b.onclick = () => { tTool = b.dataset.t; $$('.tool', tray).forEach(x => x.classList.toggle('on', x === b)); sfx('tick'); });
  $$('[data-s]', tray).forEach(b => b.onclick = () => { tSize = +b.dataset.s; $$('[data-s]', tray).forEach(x => x.classList.toggle('on', x === b)); });
}
function brushCells(p) { const c = cellOf(p.x, p.z); if (!c) return []; const r = tSize - 1, L = []; for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (di * di + dj * dj > r * r + 0.6) continue; const i = c[0] + di, j = c[1] + dj; if (inB(i, j)) L.push([i, j]); } return L; }
function terrainHover() { raycaster.setFromCamera(ndc, camera); const th = rayTerrain(raycaster.ray); if (!th) { terrCursor.visible = false; return; } const c = cellOf(th.point.x, th.point.z); if (!c) { terrCursor.visible = false; return; } const [x, z] = cellCenter(...c); terrCursor.visible = true; terrCursor.position.set(x, Math.max(WATER_Y, cellTop(...c)) + 0.05, z); terrCursor.scale.set(tSize * 2 - 1, 1, tSize * 2 - 1); }
function terrainStroke(p, done) {
  const changed = [];
  for (const [i, j] of brushCells(p)) {
    const k = tIdx(i, j); if (done.has(k)) continue; done.add(k); const t0 = terr.t[k], h0 = terr.h[k], oldTop = t0 === 'w' ? WATER_Y : cellTop(i, j);
    if (TT[tTool] && tTool !== 'w') { terr.t[k] = tTool; if (!h0) terr.h[k] = 1; }
    else if (tTool === 'w') { terr.t[k] = 'w'; terr.h[k] = 0; }
    else if (tTool === 'up') { if (t0 === 'w') { terr.t[k] = 's'; terr.h[k] = 1; } else terr.h[k] = Math.min(MAXH, h0 + 1); if (terr.t[k] === 's' && terr.h[k] > 1) terr.t[k] = 'g'; }
    else if (tTool === 'down') { if (h0 <= 1) { terr.t[k] = 'w'; terr.h[k] = 0; } else terr.h[k] = h0 - 1; }
    else if (tTool === 'flat') { if (t0 !== 'w') terr.h[k] = 1; }
    if (terr.t[k] !== t0 || terr.h[k] !== h0) { const nt = terr.t[k] === 'w' ? WATER_Y : cellTop(i, j); changed.push([i, j, nt - oldTop, terr.t[k] === 'w']); }
  }
  if (!changed.length) return;
  for (const o of OBJ.values()) { const x = o.ai ? o.ai.pos.x : o.rec.x, z = o.ai ? o.ai.pos.z : o.rec.z; const c = cellOf(x, z); if (!c) continue; const ch = changed.find(q => q[0] === c[0] && q[1] === c[1]); if (!ch) continue; if (o.def.float && ch[3]) o.rec.y = WATER_Y; else o.rec.y = +(o.rec.y + ch[2]).toFixed(3); if (o.ai) { o.ai.home.y = o.rec.y; } else applyXform(o); }
  rebuildTerrain(); sfx(tTool === 'w' ? 'splash' : 'dig'); fx('dust', p.clone().setY(p.y + 0.1), 3, { size: 0.3, spread: 2, up: 0.4, life: 0.6 });
}

/* ================= PAINT BRUSH TRAY ================= */
const PALETTE = ['#FFFFFF', '#F7F2E8', CREAM, SANDC, '#C9C3B6', '#A9B4AE', CHAR, '#2F3A36',
  '#F4E3A1', '#F1D46B', MUST, '#E89A5C', '#E07848', TERRA, '#C9605B', '#9E3B36',
  '#F2C9C0', '#D9A5B3', '#B97A93', '#8B7BB5', '#6B5A9E', '#C7D7EE', DUSTY, '#3E6FA0',
  '#253F6B', '#BFE6E6', TURQ, '#2F8FA6', '#D4E6C3', '#9CC6A0', SAGE, '#79A85C',
  FOREST, '#2F5A3C', '#D9B98C', LWOOD, WOOD, '#8A5A35', '#6E4F3A', '#3F2E22'];
let RECENT = []; try { RECENT = JSON.parse(LS.get('pocketIsland.recent') || '[]').filter(c => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 8); } catch (e) { }
function pushRecent(c) { if (!/^#[0-9a-f]{6}$/i.test(c)) return; c = c.toLowerCase(); RECENT = [c, ...RECENT.filter(x => x !== c)].slice(0, 8); LS.set('pocketIsland.recent', JSON.stringify(RECENT)); }
const brush = { c: TERRA, m: 'painted', p: 'plain', c2: CREAM };
function swatchHTML(cur, attr = 'data-c') { return (RECENT.length && attr === 'data-c' ? `<div class="recent"><span class="lbl">Recent</span>${RECENT.map(c => `<button ${attr}="${c}" style="background:${c}" aria-label="Recent colour ${c}"></button>`).join('')}</div>` : '') + `<div class="sw">${PALETTE.map(c => `<button ${attr}="${c}" style="background:${c}" class="${c.toLowerCase() === String(cur).toLowerCase() ? 'on' : ''}" aria-label="Colour ${c}"></button>`).join('')}</div>`; }
function renderPaintTray() {
  const tray = $('#tray');
  tray.innerHTML = `<div class="trayHead"><h3>Paint brush</h3><span class="note">Pick a colour, finish and pattern, then tap cushions, roofs, fur — anything</span><button class="ib x" id="trClose" aria-label="Close"><svg class="i"><use href="#i-x"/></svg></button></div>
   <div style="display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:14px;overflow:auto">
    <div>${swatchHTML(brush.c)}<div class="custom"><input type="color" id="brC" value="${brush.c}" aria-label="Custom colour"><input type="text" id="brHex" value="${brush.c}" aria-label="Hex colour" maxlength="7"><span class="note">Custom colour</span></div></div>
    <div style="display:flex;flex-direction:column;gap:8px"><div class="row"><span class="lbl">Finish</span><select id="brM" class="field" style="height:36px;width:auto;flex:1">${Object.entries(MATKIND).map(([k, v]) => `<option value="${k}" ${k === brush.m ? 'selected' : ''}>${v.label}</option>`).join('')}</select></div>
    <div class="row"><span class="lbl">Pattern</span><select id="brP" class="field" style="height:36px;width:auto;flex:1">${PATTERNS.map(p => `<option value="${p}" ${p === brush.p ? 'selected' : ''}>${PATLABEL[p]}</option>`).join('')}</select></div>
    <div class="row"><span class="lbl">Pattern colour</span><input type="color" id="brC2" value="${brush.c2}" aria-label="Pattern colour" style="width:44px;height:32px;border:0;background:none"></div></div></div>`;
  $('#trClose').onclick = () => setCategory(null);
  const setC = c => { brush.c = c; $('#brC').value = c; $('#brHex').value = c; $$('#tray .sw button').forEach(b => b.classList.toggle('on', b.dataset.c === c)); };
  $$('#tray [data-c]').forEach(b => b.onclick = () => { setC(b.dataset.c); pushRecent(b.dataset.c); sfx('tick'); });
  $('#brC').oninput = e => setC(e.target.value); $('#brHex').onchange = e => { if (/^#[0-9a-f]{6}$/i.test(e.target.value)) setC(e.target.value); }; $('#brHex').onkeydown = e => e.stopPropagation();
  $('#brM').onchange = e => brush.m = e.target.value; $('#brP').onchange = e => brush.p = e.target.value; $('#brC2').oninput = e => brush.c2 = e.target.value;
}

/* ================= CONTEXT MENU ================= */
let ctxVisible = true;
function setCtxVisible(v) { ctxVisible = v; }
function onSelectionChange() {
  const ctx = $('#ctx'); const o = primarySel && OBJ.get(primarySel);
  if (!o) { ctx.classList.remove('open'); $('#sizePop').classList.remove('open'); if (drawerMode !== 'settings') closeDrawer(); $('#label').style.display = 'none'; return; }
  ctx.classList.add('open'); const d = o.def, person = d.kind === 'person';
  $('#ctxName').textContent = selection.size > 1 ? `${selection.size} selected` : (o.rec.name || d.name);
  ctx.querySelector('[data-act=style]').style.display = person && selection.size === 1 ? '' : 'none';
  ctx.querySelector('[data-act=do]').style.display = person && selection.size === 1 ? '' : 'none';
  ctx.querySelector('[data-act=paint]').style.display = selection.size === 1 ? '' : 'none';
  ctx.querySelector('[data-act=enter]').style.display = selection.size === 1 && o.interior && insideId !== o.rec.id ? '' : 'none';
  ctx.querySelector('[data-act=expand]').style.display = selection.size === 1 && d.expand ? '' : 'none';
  if (!d.expand) selPart = null; updateWallBtn();
  const roomWall = Object.keys(o.slots).find(k => k[0] === 'w' && k !== 'wall');
  quickSlot = pickSlot && o.slots[pickSlot] ? pickSlot : (insideId === o.rec.id && roomWall ? roomWall : null); if (quickSlot) curSlot2 = quickSlot; pickSlot = null; renderQuick();
  $('#sizeRange').value = Math.round(o.rec.s * 100); $('#sizeVal').textContent = Math.round(o.rec.s * 100) + '%';
  if (drawerMode && drawerMode !== 'settings') { if (selection.size === 1) openDrawer(drawerMode === 'style' && !person || drawerMode === 'do' && !person ? 'paint' : drawerMode); else closeDrawer(); }
}
$$('#ctx [data-act]').forEach(b => b.onclick = e => {
  e.stopPropagation(); const a = b.dataset.act;
  if (a === 'move') { if (!selection.size) return; const o = OBJ.get(primarySel); setNdc({ clientX: innerWidth / 2, clientY: innerHeight / 2 }); beginDrag(o.ai ? o.ai.pos : o.rec); moveFollow = true; setHint('Move the pointer and click to drop it', 'Cancel'); }
  else if (a === 'rotl') rotateSel(1); else if (a === 'rotr') rotateSel(-1);
  else if (a === 'size') $('#sizePop').classList.toggle('open');
  else if (a === 'paint') openDrawer('paint'); else if (a === 'style') openDrawer('style'); else if (a === 'do') openDrawer('do');
  else if (a === 'dup') duplicateSel(); else if (a === 'del') deleteSel();
  else if (a === 'enter') enterHouse(OBJ.get(primarySel)); else if (a === 'expand') openDrawer('expand'); else if (a === 'wallx' && selPart) toggleWall(OBJ.get(primarySel), selPart);
});
$('#sizePop').addEventListener('pointerdown', e => e.stopPropagation());
$('#sizeRange').oninput = e => { const v = e.target.value / 100; $('#sizeVal').textContent = e.target.value + '%'; setScaleSel(v, false); };
$('#sizeRange').onchange = e => setScaleSel(e.target.value / 100, true);
/* quick colour strip under the context menu: recolour anything right after placing it */
let quickSlot = null, pickSlot = null, selPart = null;
function updateWallBtn() { const o = primarySel && OBJ.get(primarySel), b = $('#ctx [data-act=wallx]'), on = o && o.def.expand && selPart && selection.size === 1; b.style.display = on ? '' : 'none'; showWallBar(on ? o : null); }
function setPart(o, slot) { if (!o || !slot || !o.slots[slot] || slot === quickSlot) return; quickSlot = curSlot2 = slot; renderQuick(); flashSlot(o, slot); if (drawerMode === 'paint') renderPaintPanel($('#drawer'), o); }
const isRoomWall = k => k[0] === 'w' && k !== 'wall', isFloor = k => !!COT_SLOT[k] || /^f\d/.test(k);
function renderQuick() {
  const box = $('#ctxColors'), o = primarySel && OBJ.get(primarySel); if (!o || o.def.wild) { box.innerHTML = ''; return; }
  const slots = Object.keys(o.slots); if (!quickSlot || !o.slots[quickSlot]) quickSlot = slots[0];
  const cur = Object.assign(defaultPaint(o.slots[quickSlot]), o.rec.paint[quickSlot]).c;
  const quick = [...new Set([...RECENT.slice(0, 4), '#ffffff', CREAM.toLowerCase(), MUST.toLowerCase(), '#e07848', TERRA.toLowerCase(), '#c9605b', '#d9a5b3', '#8b7bb5', DUSTY.toLowerCase(), TURQ.toLowerCase(), SAGE.toLowerCase(), FOREST.toLowerCase(), WOOD.toLowerCase(), CHAR.toLowerCase()])].slice(0, 15);
  box.innerHTML = (slots.length > 1 ? `<button class="qpart" id="qPart" title="Choose which part to colour">${esc(o.slots[quickSlot][0])} ▾</button>` : `<span class="qpart">${esc(o.slots[quickSlot][0])}</span>`) + quick.map(c => `<button class="q ${c === String(cur).toLowerCase() ? 'on' : ''}" data-q="${c}" style="background:${c}" aria-label="Colour ${c}"></button>`).join('') + `<label class="q more" title="Any colour"><input type="color" id="qAny" value="${/^#[0-9a-f]{6}$/i.test(cur) ? cur : '#ffffff'}" aria-label="Any colour"></label>`;
  const qp = $('#qPart'); if (qp) qp.onclick = e => { e.stopPropagation(); quickSlot = slots[(slots.indexOf(quickSlot) + 1) % slots.length]; renderQuick(); flashSlot(o, quickSlot); };
  $$('#ctxColors [data-q]').forEach(b => b.onclick = e => { e.stopPropagation(); for (const id of selection) { const q = OBJ.get(id); const sl = q.slots[quickSlot] ? quickSlot : Object.keys(q.slots)[0]; paintSlot(q, sl, { c: b.dataset.q, p: 'plain' }, true); } pushRecent(b.dataset.q); commitSoon(); renderQuick(); if (drawerMode === 'paint') renderPaintPanel($('#drawer'), o); });
  const any = $('#qAny'); any.oninput = e => { paintSlot(o, quickSlot, { c: e.target.value, p: 'plain' }, false); }; any.onchange = e => { pushRecent(e.target.value); commit(); renderQuick(); };
}
$('#ctxColors').addEventListener('pointerdown', e => e.stopPropagation());
$('#liftUp').onclick = () => liftSel(0.1); $('#liftDn').onclick = () => liftSel(-0.1); $('#liftReset').onclick = () => liftSel(0);
const _lp = new THREE.Vector3();
function placeCtx() {
  const ctx = $('#ctx'); const o = primarySel && OBJ.get(primarySel); if (!o || !ctxVisible || dragging) { ctx.style.visibility = 'hidden'; $('#label').style.display = 'none'; return; }
  ctx.style.visibility = 'visible';
  if (o.ai) { _lp.copy(o.root.position); _lp.y += 1.2 * o.rec.s * (o.def.kind === 'person' ? 1 : 0.6); } else { _lp.set((o.box.min.x + o.box.max.x) / 2, o.box.max.y, (o.box.min.z + o.box.max.z) / 2); if (o.cut) _lp.y = Math.min(_lp.y, o.rec.y + 2.2 * o.rec.s); }
  _lp.project(camera); const r = canvas.getBoundingClientRect(); let x = (_lp.x + 1) / 2 * r.width, y = (1 - _lp.y) / 2 * r.height - 14;
  const w = ctx.offsetWidth, h = ctx.offsetHeight; x = clamp(x, w / 2 + 8, r.width - w / 2 - 8 - (drawerMode && innerWidth > 640 ? 340 : 0)); y = clamp(y, h + 72, r.height - 150);
  ctx.style.left = x + 'px'; ctx.style.top = y + 'px';
  if (o.ai && o.rec.name) { const lb = $('#label'); lb.textContent = o.rec.name; lb.style.display = 'block'; lb.style.left = x + 'px'; lb.style.top = (y - h - 6) + 'px'; } else $('#label').style.display = 'none';
}

/* ================= DRAWER ================= */
let drawerMode = null, curSlot2 = null;
function closeDrawer() { drawerMode = null; $('#drawer').classList.remove('open'); document.body.classList.remove('drawer'); }
function openDrawer(kind) { if (selPart) { selPart = null; updateWallBtn(); }
  const dr = $('#drawer'); drawerMode = kind; dr.classList.add('open'); document.body.classList.add('drawer');
  if (kind === 'settings') return renderSettings(dr);
  const o = OBJ.get(primarySel); if (!o) return closeDrawer();
  if (innerWidth > 640) { const p = (o.ai ? o.ai.pos : o.rec); _lp.set(p.x, p.y + 0.5, p.z).project(camera); const sx = (_lp.x + 1) / 2 * innerWidth, lim = innerWidth - 380; if (sx > lim) panBy(-(sx - lim * 0.55), 0); }
  if (kind === 'paint') renderPaintPanel(dr, o); else if (kind === 'style') renderStylePanel(dr, o); else if (kind === 'do') renderActPanel(dr, o); else if (kind === 'expand') renderExpandPanel(dr, o);
}
const drHead = (title, icon) => `<h3><svg class="i"><use href="#${icon}"/></svg>${esc(title)}<button class="ib x" data-close aria-label="Close panel"><svg class="i"><use href="#i-x"/></svg></button></h3>`;
function bindClose(dr) { dr.querySelector('[data-close]').onclick = closeDrawer; }
function renderPaintPanel(dr, o) {
  const d = o.def, SL = o.slots, slots = Object.keys(SL); if (!curSlot2 || !SL[curSlot2]) curSlot2 = slots[0];
  const p = Object.assign(defaultPaint(SL[curSlot2]), o.rec.paint[curSlot2]);
  const fam = d.fam ? FAMILY(d.fam) : null;
  const creature = o.ai && d.kind === 'animal';
  dr.innerHTML = drHead('Paint ' + (o.rec.name || d.name), 'i-palette') + (creature ? `<div><h5>Name</h5><input class="field" id="nmIn" maxlength="20" placeholder="Give your ${esc(d.name.toLowerCase())} a name" value="${esc(o.rec.name || '')}"></div>` : '') + (fam ? `<div><h5>Breed</h5><div class="chips" style="flex-wrap:wrap">${fam.map(id => `<button class="chip ${id === d.id ? 'on' : ''}" data-breed="${id}">${esc(SPECIES[id].n)}</button>`).join('')}</div></div>` : '') +
    `<div><h5>Part</h5><div style="display:flex;flex-direction:column;gap:6px">${slots.map(s => { const sp = Object.assign(defaultPaint(SL[s]), o.rec.paint[s]); return `<button class="slotRow ${s === curSlot2 ? 'cur' : ''}" data-slot="${s}"><span style="width:26px;height:26px;border-radius:8px;background:${sp.c};box-shadow:inset 0 -3px 0 rgba(0,0,0,.15);flex:none"></span><b>${esc(SL[s][0])}<small>${esc(MATKIND[sp.m]?.label || '')}${sp.p !== 'plain' ? ' · ' + PATLABEL[sp.p] : ''}</small></b></button>`; }).join('')}</div></div>
    <div><h5>Colour</h5>${swatchHTML(p.c)}<div class="custom"><input type="color" id="pcC" value="${p.c}" aria-label="Custom colour"><input type="text" id="pcHex" value="${p.c}" maxlength="7" aria-label="Hex colour"></div></div>
    <div><h5>Finish</h5><div class="opts">${Object.entries(MATKIND).map(([k, v]) => `<button class="opt ${k === p.m ? 'on' : ''}" data-m="${k}"><span class="dot" style="background:${k === 'metal' ? 'linear-gradient(135deg,#eef,#999)' : k === 'wood' ? 'repeating-linear-gradient(90deg,#b98a5c 0 5px,#a47c52 5px 8px)' : k === 'rattan' ? 'repeating-linear-gradient(45deg,#d8bf8a 0 4px,#b99a62 4px 8px)' : k === 'stone' ? 'radial-gradient(circle at 30% 30%,#ddd 2px,#bbb 3px) 0 0/8px 8px,#c8c2b6' : k === 'fabric' ? 'repeating-linear-gradient(0deg,#c9d6c0 0 2px,#b8c8ae 2px 4px)' : k === 'leather' ? '#8a5a3c' : k === 'ceramic' ? 'radial-gradient(circle at 35% 30%,#fff,#dfe7e1)' : '#91AD82'}"></span>${v.label}</button>`).join('')}</div></div>
    <div><h5>Pattern</h5><div class="opts" id="patOpts"></div></div>
    <div id="pat2" ${p.p === 'plain' ? 'hidden' : ''}><h5>Pattern colour</h5>${swatchHTML(p.c2, 'data-c2')}</div>
    ${d.rooms && (isRoomWall(curSlot2) || isFloor(curSlot2)) ? `<button class="btn ghost" id="pcAll">Use this on every room’s ${isFloor(curSlot2) ? 'floor' : 'walls'}</button>` : ''}
    <button class="btn ghost" id="pcReset">Reset this object’s colours</button>`;
  bindClose(dr);
  const po = $('#patOpts'); PATTERNS.forEach(pt => { const b = document.createElement('button'); b.className = 'opt' + (pt === p.p ? ' on' : ''); b.dataset.p = pt; b.append(patternSwatch(pt, p.c, p.c2)); b.append(PATLABEL[pt]); po.append(b); });
  const apply = patch => { paintSlot(o, curSlot2, patch, true); commitSoon(); renderPaintPanel(dr, o); };
  $$('.slotRow', dr).forEach(b => b.onclick = () => { curSlot2 = b.dataset.slot; renderPaintPanel(dr, o); flashSlot(o, curSlot2); });
  $$('[data-c]', dr).forEach(b => b.onclick = () => { pushRecent(b.dataset.c); apply({ c: b.dataset.c }); });
  $$('[data-breed]', dr).forEach(b => b.onclick = () => { if (b.dataset.breed === d.id) return; o.rec.type = b.dataset.breed; o.rec.paint = {}; const n = respawnKeep(o); n.popT = 0; commit(); sfx('animal:' + n.def.id); renderPaintPanel(dr, n); });
  $$('.sw button[data-c2]', dr).forEach(b => b.onclick = () => apply({ c2: b.dataset.c2 }));
  $$('.opt[data-m]', dr).forEach(b => b.onclick = () => apply({ m: b.dataset.m }));
  $$('.opt[data-p]', dr).forEach(b => b.onclick = () => apply({ p: b.dataset.p }));
  $('#pcC').oninput = e => { paintSlot(o, curSlot2, { c: e.target.value }, false); $('#pcHex').value = e.target.value; };
  $('#pcC').onchange = e => { pushRecent(e.target.value); apply({ c: e.target.value }); };
  $('#pcHex').onkeydown = e => e.stopPropagation(); $('#pcHex').onchange = e => { if (/^#[0-9a-f]{6}$/i.test(e.target.value)) apply({ c: e.target.value }); };
  const all = $('#pcAll'); if (all) all.onclick = () => { const test = isFloor(curSlot2) ? isFloor : isRoomWall, src = Object.assign(defaultPaint(SL[curSlot2]), o.rec.paint[curSlot2]); for (const k of slots) if (test(k) && k !== curSlot2) paintSlot(o, k, Object.assign({}, src), true); commit(); toast('Done — every room matches'); };
  $('#pcReset').onclick = () => { o.rec.paint = {}; for (const [s, sd] of Object.entries(SL)) if (o.mats[s]) paintMat(o.mats[s], defaultPaint(sd), true); o.popT = 0; commit(); renderPaintPanel(dr, o); sfx('paint'); };
  const nm = $('#nmIn'); if (nm) { nm.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') nm.blur(); }; nm.onchange = () => { o.rec.name = nm.value.trim().slice(0, 20) || undefined; if (!o.rec.name) delete o.rec.name; commit(); onSelectionChange(); }; }
}
function flashSlot(o, slot) { const m = o.mats[slot]; if (!m) return; const e0 = m.emissive.clone(); m.emissive.set('#ffe9a8'); tween(0.5, t => m.emissive.copy(new THREE.Color('#ffe9a8')).lerp(e0, t)); }
function respawnKeep(o) { const a = o.ai, pos = a ? a.pos.clone() : null, yaw = a ? a.yaw : 0, id = o.rec.id, rec = o.rec; despawn(id); const n = spawn(rec); if (n.ai && pos) { n.ai.pos.copy(pos); n.ai.yaw = yaw; } select(id); return n; }
function renderStylePanel(dr, o) {
  const op = Object.assign({}, o.def.opts, o.rec.opts || {}); const pp = s => Object.assign(defaultPaint(o.slots[s]), o.rec.paint[s]).c;
  const chips = (key, map) => `<div class="chips" style="flex-wrap:wrap">${Object.entries(map).map(([k, v]) => `<button class="chip ${(op[key] || Object.keys(map)[0]) === k ? 'on' : ''}" data-o="${key}" data-v="${k}">${v}</button>`).join('')}</div>`;
  const tog = (key, label) => `<label class="toggle"><span>${label}</span><input type="checkbox" data-t="${key}" ${op[key] ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--forest)"></label>`;
  const row = (slot, label, list) => `<div><h5>${label}</h5><div class="sw">${list.map(c => `<button data-slot="${slot}" data-c="${c}" style="background:${c}" class="${c.toLowerCase() === pp(slot).toLowerCase() ? 'on' : ''}" aria-label="${label} ${c}"></button>`).join('')}</div></div>`;
  dr.innerHTML = drHead('Style ' + (o.rec.name || o.def.name), 'i-shirt') + `<div><h5>Name</h5><input class="field" id="nmIn" maxlength="20" placeholder="Give them a name" value="${esc(o.rec.name || '')}"></div>
   <div><h5>Age</h5>${chips('age', AGES)}</div><div><h5>Hairstyle</h5>${chips('hairStyle', HAIRS)}</div><div><h5>Hat</h5>${chips('hat', HATS)}</div>
   <div>${tog('glasses', 'Glasses')}${tog('jacket', 'Jacket')}${tog('shorts', 'Shorts')}${tog('skirt', 'Skirt')}</div>
   ${row('skin', 'Skin tone', SKINS)}${row('hair', 'Hair colour', HAIRC)}${row('shirt', 'Top', PALETTE.slice(0, 16))}${row('pants', 'Trousers, shorts or skirt', PALETTE.slice(0, 16))}${row('shoes', 'Shoes', PALETTE.slice(0, 16))}${row('extra', 'Hat & jacket', PALETTE.slice(0, 16))}`;
  bindClose(dr);
  const setOpt = (k, v) => { o.rec.opts = Object.assign({}, o.rec.opts, { [k]: v }); const n = respawnKeep(o); n.popT = 0; commit(); sfx('paint'); renderStylePanel(dr, n); };
  $$('[data-o]', dr).forEach(b => b.onclick = () => setOpt(b.dataset.o, b.dataset.v));
  $$('[data-t]', dr).forEach(b => b.onchange = () => setOpt(b.dataset.t, b.checked));
  $$('.sw button[data-slot]', dr).forEach(b => b.onclick = () => { paintSlot(o, b.dataset.slot, { c: b.dataset.c }, true); commitSoon(); $$(`.sw button[data-slot="${b.dataset.slot}"]`, dr).forEach(x => x.classList.toggle('on', x === b)); });
  const nm = $('#nmIn'); nm.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') nm.blur(); }; nm.onchange = () => { o.rec.name = nm.value.trim().slice(0, 20); if (!o.rec.name) delete o.rec.name; commit(); onSelectionChange(); };
}
const ROOF_ICON = { gable: 'M3 21 L20 6 L37 21 Z', hip: 'M3 21 L11 9 L29 9 L37 21 Z', gambrel: 'M4 21 L9 12 L20 6 L31 12 L36 21 Z', shed: 'M3 21 L3 12 L37 5 L37 21 Z', butterfly: 'M3 6 L20 14 L37 6 L37 21 L3 21 Z', flat: 'M3 21 L3 10 L5 10 L5 8 L35 8 L35 10 L37 10 L37 21 Z' };
function renderExpandPanel(dr, o) {
  const op = cotOpts(o.rec), dm = cotDims(op), lim = COT_SIZES[op.size];
  const stepper = (label, key, v, max, note) => `<div class="slotRow" style="justify-content:space-between"><b>${label}<small>${note}</small></b><div class="row" style="gap:6px"><button class="ib" data-x="${key}" data-d="-1" ${v <= 1 ? 'disabled' : ''} aria-label="Fewer ${label}"><svg class="i"><use href="#i-minus"/></svg></button><b style="min-width:22px;text-align:center;font-size:18px">${v}</b><button class="ib" data-x="${key}" data-d="1" ${v >= max ? 'disabled' : ''} aria-label="More ${label}"><svg class="i"><use href="#i-plus"/></svg></button></div></div>`;
  const chips = (key, map, cur) => `<div class="chips" style="flex-wrap:wrap">${Object.entries(map).map(([k, v]) => `<button class="chip ${cur === k ? 'on' : ''}" data-ho="${key}" data-v="${k}">${v}</button>`).join('')}</div>`;
  dr.innerHTML = drHead('House: size, rooms & roof', 'i-house') + `<p class="note">${op.cols * op.rows} rooms · ${dm.W.toFixed(1)} × ${dm.D.toFixed(1)} m. New rooms are added to the right and towards the back, so everything already inside stays where it is.</p>
   <div><h5>Room size</h5><div class="chips" style="flex-wrap:wrap">${Object.entries(COT_SIZES).map(([k, v]) => `<button class="chip ${op.size === k ? 'on' : ''}" data-size="${k}">${v.label} · ${v.rw} m</button>`).join('')}</div><p class="note" style="margin-top:6px">Bigger rooms have taller walls, bigger doors and windows. Furniture moves with its room.</p></div>
   ${stepper('Rooms across', 'cols', op.cols, lim.cols, `${dm.W.toFixed(1)} m wide`)}${stepper('Rooms deep', 'rows', op.rows, lim.rows, `${dm.D.toFixed(1)} m deep`)}
   <div><h5>Roof</h5><div class="roofs">${Object.entries(ROOF_STYLES).map(([k, v]) => `<button class="${op.roof === k ? 'on' : ''}" data-ho="roof" data-v="${k}" aria-label="${v} roof"><svg viewBox="0 0 40 26"><path d="${ROOF_ICON[k]}"/></svg>${v}</button>`).join('')}</div>
    ${op.roof === 'flat' ? '' : `<div class="row" style="margin-top:8px"><span class="lbl">Steepness</span>${chips('pitch', { low: 'Low', mid: 'Medium', steep: 'Steep' }, op.pitch)}</div>`}
    ${op.roof === 'flat' || op.roof === 'butterfly' ? '' : `<label class="toggle"><span>Chimney</span><input type="checkbox" id="exChim" ${op.chimney !== false ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--forest)"></label>`}
    <p class="note">Colour the roof any way you like with the paint button.</p></div>
   <div><h5>Walls between rooms</h5><p class="note" style="margin-bottom:8px">Tap a line to change that wall: <b>wall with a doorway</b> → <b>knocked down</b> (the two rooms join into one big room) → <b>solid wall</b> → back again. You can also tap a wall inside the house and use the bar at the top.</p>${planHTML(op)}</div>
   <label class="toggle"><span>All walls between rooms</span><input type="checkbox" id="exDiv" ${op.div ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--forest)"></label>
   <label class="toggle"><span>Front patio</span><input type="checkbox" id="exPat" ${op.patio ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--forest)"></label>
   <button class="btn" id="exIn"><svg class="i"><use href="#i-door"/></svg>Go inside and decorate</button>`;
  bindClose(dr);
  $$('[data-x]', dr).forEach(b => b.onclick = () => expandHouse(o, b.dataset.x === 'cols' ? +b.dataset.d : 0, b.dataset.x === 'rows' ? +b.dataset.d : 0));
  $$('[data-size]', dr).forEach(b => b.onclick = () => { if (b.dataset.size !== op.size) expandHouse(OBJ.get(o.rec.id), 0, 0, { size: b.dataset.size }); });
  $$('[data-ho]', dr).forEach(b => b.onclick = () => setHouseOpt(OBJ.get(o.rec.id), { [b.dataset.ho]: b.dataset.v }));
  const ch = $('#exChim'); if (ch) ch.onchange = () => setHouseOpt(OBJ.get(o.rec.id), { chimney: ch.checked });
  $$('.plan .edge', dr).forEach(b => b.onclick = () => cycleWall(OBJ.get(o.rec.id), b.dataset.k));
  $('#exDiv').onchange = e => expandHouse(OBJ.get(o.rec.id), 0, 0, { div: e.target.checked }); $('#exPat').onchange = e => expandHouse(OBJ.get(o.rec.id), 0, 0, { patio: e.target.checked });
  $('#exIn').onclick = () => { closeDrawer(); enterHouse(OBJ.get(o.rec.id)); };
}
/* change a house option that doesn't move walls or footprint (roof, chimney…) */
function setHouseOpt(o, patch) {
  if (!o) return; o.rec.opts = Object.assign({}, o.rec.opts, cotOpts(o.rec), patch); const id = o.rec.id, rec = o.rec; despawn(id); const n = spawn(rec); n.popT = 0.18; selPart = null; select(id);
  fx('dust', new THREE.Vector3(rec.x, rec.y + 2, rec.z), 6, { size: 0.4, up: 0.5, spread: 3, life: 0.7 }); sfx('build'); commit(); if (drawerMode === 'expand') renderExpandPanel($('#drawer'), n);
}
const wallState = (op, key) => op.open.includes(key) ? 'open' : op.solid.includes(key) ? 'solid' : 'door';
function planHTML(op) {
  const cols = op.cols, rows = op.rows, cw = Math.min(56, Math.floor(276 / cols)), ch = Math.min(48, Math.floor(200 / rows)), W = cw * cols, H = ch * rows;
  let h = `<div class="plan" style="width:${W + 6}px;height:${H + 6}px">`;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = 3 + c * cw, y = 3 + (rows - 1 - r) * ch; h += `<div class="cell" style="left:${x}px;top:${y}px;width:${cw}px;height:${ch}px">${esc(cotRoomName(r, c, cols).replace(' room', ''))}</div>`; }
  if (op.div) {
    for (let r = 0; r < rows; r++) for (let c = 1; c < cols; c++) { const k = `v${r}_${c}`, x = 3 + c * cw - 4, y = 3 + (rows - 1 - r) * ch + 4; h += `<button class="edge ${wallState(op, k)}" data-k="${k}" style="left:${x}px;top:${y}px;width:8px;height:${ch - 8}px" aria-label="Wall between rooms"></button>`; }
    for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) { const k = `h${r}_${c}`, x = 3 + c * cw + 4, y = 3 + (rows - r) * ch - 4; h += `<button class="edge ${wallState(op, k)}" data-k="${k}" style="left:${x}px;top:${y}px;width:${cw - 8}px;height:8px" aria-label="Wall between rooms"></button>`; }
  }
  return h + `<span class="door" style="left:${3 + (Math.floor((cols - 1) / 2) + 0.5) * cw}px">front door</span></div><div style="height:12px"></div>`;
}
/* one wall between two rooms: 'door' (wall with a doorway), 'open' (knocked down — the rooms join) or 'solid' (no doorway) */
function setWall(o, key, state) {
  if (!o || !o.def.expand) return; const op = cotOpts(o.rec); if (!op.div) { toast('Turn on walls between rooms first'); return; }
  const cur = wallState(op, key); if (cur === state) return;
  const open = new Set(op.open), solid = new Set(op.solid); open.delete(key); solid.delete(key); if (state === 'open') open.add(key); if (state === 'solid') solid.add(key);
  const no = Object.assign({}, o.rec.opts, op, { open: [...open], solid: [...solid] });
  if (cur === 'open') { // rebuilding a wall: make sure nothing stands where it goes
    const g = spawn(Object.assign(recClone(o.rec), { opts: no }), { ghost: true }); const oldW = wallObbsAt(o, o.rec.x, o.rec.z, o.rec.r, o.rec.s), newW = wallObbsAt(g, o.rec.x, o.rec.z, o.rec.r, o.rec.s); g.root.traverse(m => { if (m.isMesh && m.userData.merged) m.geometry.dispose(); });
    for (const q of contentsOf(o)) { if (!eligible(q)) continue; const qb = colliderOf(q).obb; if (newW.some(w => obbHit(w, qb)) && !oldW.some(w => obbHit(w, qb))) { toast(`Move the ${q.def.name.toLowerCase()} out of the way first`); q.shakeT = 0.35; sfx('nope'); return; } }
  }
  o.rec.opts = no; const id = o.rec.id, rec = o.rec; despawn(id); const n = spawn(rec); n.popT = 0.15; selPart = null; select(id);
  fx('dust', new THREE.Vector3(rec.x, rec.y + 0.6, rec.z), 8, { size: 0.45, up: 0.5, spread: 3, life: 0.8 }); sfx(state === 'open' ? 'chop' : 'build'); commit();
  toast(state === 'open' ? 'Wall knocked down — the two rooms are now one big room' : state === 'solid' ? 'Doorway closed up' : cur === 'open' ? 'Wall built back' : 'Doorway added'); if (drawerMode === 'expand') renderExpandPanel($('#drawer'), n);
}
const toggleWall = (o, key) => { if (!o || !o.def.expand) return; setWall(o, key, wallState(cotOpts(o.rec), key) === 'open' ? 'door' : 'open'); };
const cycleWall = (o, key) => { if (!o || !o.def.expand) return; setWall(o, key, { door: 'open', open: 'solid', solid: 'door' }[wallState(cotOpts(o.rec), key)]); };

/* the bar that appears when you tap a wall inside a house */
setTimeout(() => { $('#wbKnock').onclick = () => { const o = OBJ.get(primarySel); if (o && selPart) setWall(o, selPart, 'open'); }; $('#wbDoor').onclick = () => { const o = OBJ.get(primarySel); if (o && selPart) setWall(o, selPart, wallState(cotOpts(o.rec), selPart) === 'solid' ? 'door' : 'solid'); }; $('#wbX').onclick = () => { selPart = null; updateWallBtn(); }; });
let wallHL = null;
function setWallHL(o, key) {
  if (wallHL) { if (wallHL.parent) wallHL.parent.remove(wallHL); wallHL.geometry.dispose(); wallHL = null; } if (!o || !key) return;
  let g = null; o.root.traverse(n => { if (n.userData.part === key) g = n; }); if (!g) return;
  const bb = new THREE.Box3(); g.traverse(m => { if (m.isMesh && m.geometry) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); bb.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrix)); } }); if (bb.isEmpty()) return;
  const sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
  wallHL = new THREE.Mesh(new THREE.BoxGeometry(sz.x + 0.05, sz.y + 0.05, sz.z + 0.05), new THREE.MeshBasicMaterial({ color: 0xE4B653, transparent: true, opacity: 0.5, depthWrite: false })); wallHL.position.copy(c); wallHL.renderOrder = 9; wallHL.raycast = () => { }; g.add(wallHL);
}
function wallLabel(o, key) { const m = /^([vh])(\d+)_(\d+)$/.exec(key); if (!m) return 'Wall'; const r = +m[2], c = +m[3], cols = cotOpts(o.rec).cols, n = (rr, cc) => cotRoomName(rr, cc, cols).replace(' room', ''); return m[1] === 'v' ? `${n(r, c - 1)} | ${n(r, c)}` : `${n(r - 1, c)} | ${n(r, c)}`; }
function showWallBar(o) {
  const bar = $('#wallBar'); if (!o || !selPart) { bar.classList.remove('open'); setWallHL(null); return; }
  const st = wallState(cotOpts(o.rec), selPart); $('#wbText').textContent = 'Wall: ' + wallLabel(o, selPart); $('#wbDoor').textContent = st === 'solid' ? 'Add doorway' : 'Close doorway'; bar.classList.add('open'); setWallHL(o, selPart);
}
function renderActPanel(dr, o) {
  dr.innerHTML = drHead('What should ' + (o.rec.name || 'they') + ' do?', 'i-play') + `<p class="note">They walk to the nearest bench, bed, plant, pet, beach or bike. Add those things nearby for more to do.</p><div class="acts">${ACTS.map(([k, n, ic]) => `<button data-a="${k}"><svg class="i"><use href="#${ic}"/></svg>${n}</button>`).join('')}</div><button class="btn ghost" id="actStop">Stop and wander</button>`;
  bindClose(dr);
  $$('[data-a]', dr).forEach(b => b.onclick = () => { if (startAct(o, b.dataset.a)) { sfx('tick'); toast((o.rec.name || o.def.name) + ': ' + b.textContent.trim().toLowerCase()); } });
  $('#actStop').onclick = () => { endAct(o); toast('Back to wandering'); };
}
function renderSettings(dr) {
  const slots = [0, 1, 2].map(i => ({ i, d: i === curSlot ? null : readSlot(i) }));
  dr.innerHTML = drHead('Islands & settings', 'i-gear') + `
   <div><h5>Island name</h5><input class="field" id="setName" maxlength="32" value="${esc(islandName)}"></div>
   <div><h5>Save slots</h5><div style="display:flex;flex-direction:column;gap:6px">${slots.map(({ i, d }) => `<div class="slotRow ${i === curSlot ? 'cur' : ''}"><b>${i === curSlot ? esc(islandName) : d ? esc(d.n || 'Island') : 'Empty slot'}<small>${i === curSlot ? 'Open now' : d ? (d.o.length + ' things · saved ' + new Date(d.saved || 0).toLocaleDateString()) : 'Start a fresh island here'}</small></b>${i === curSlot ? '' : `<button class="btn ${d ? 'ghost' : ''}" data-slot="${i}">${d ? 'Open' : 'Start'}</button>`}</div>`).join('')}</div>
   <p class="note" style="margin-top:6px">${LS.ok ? 'Islands save automatically in this browser.' : 'This browser is blocking storage, so your island lasts only until you close the page. Export a copy to keep it.'}</p></div>
   <div class="row"><button class="btn" id="setSave"><svg class="i"><use href="#i-check"/></svg>Save now</button><button class="btn ghost" id="setExp">Export</button><button class="btn ghost" id="setImp">Import</button></div>
   <div><h5>Sound</h5>
    <label class="toggle"><span>Music</span><input type="checkbox" id="setMus" ${AUD.music ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--forest)"></label><input type="range" id="setMusV" min="0" max="100" value="${Math.round(AUD.musicV * 100)}" aria-label="Music volume">
    <label class="toggle"><span>Sound effects & nature</span><input type="checkbox" id="setSfx" ${AUD.sfx ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--forest)"></label><input type="range" id="setSfxV" min="0" max="100" value="${Math.round(AUD.sfxV * 100)}" aria-label="Effects volume"></div>
   <div><h5>Weather & time</h5><label class="toggle"><span>Weather changes by itself</span><input type="checkbox" id="setAW" ${PREFS.autoW ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--forest)"></label><label class="toggle"><span>Day turns to night by itself</span><input type="checkbox" id="setAT" ${PREFS.autoT ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--forest)"></label></div>
   <div><h5>Wild growth</h5><p class="note" style="margin-bottom:6px">Weeds, stones and saplings sprout on empty ground over time. Tap them to clear them; saplings left alone grow into trees.</p><div class="chips" style="flex-wrap:wrap">${[['off', 'Off'], ['gentle', 'Gentle'], ['normal', 'Normal'], ['busy', 'Busy']].map(([k, v]) => `<button class="chip ${WILD.level === k ? 'on' : ''}" data-wild="${k}">${v}</button>`).join('')}</div><p class="note" style="margin-top:6px">${WILD.cleared} cleared on this island so far.</p></div>
   <div><h5>View</h5><label class="toggle"><span>Snap to grid</span><input type="checkbox" id="setGrid" ${gridOn ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--forest)"></label><label class="toggle"><span>Soft shadows (turn off if slow)</span><input type="checkbox" id="setSh" ${renderer.shadowMap.enabled ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--forest)"></label></div>
   <div><h5>Controls</h5><p class="note">Drag to pan · right-drag or two fingers to turn · scroll or pinch to zoom · double-click to look closer. Drag to spin the view in 3D · right-drag or two fingers to slide · scroll or pinch to zoom · tap something to select it, then drag it to move · double-click a house to go inside. Keys: R rotate, Del delete, Ctrl+D duplicate, Ctrl+Z undo, arrows/Q/E turn, G grid, Esc cancel.</p></div>
   <button class="btn warn" id="setReset">Reset this island</button>`;
  bindClose(dr);
  $('#setName').onkeydown = e => e.stopPropagation(); $('#setName').onchange = e => { islandName = e.target.value.trim() || 'My Pocket Island'; $('#islandName').value = islandName; commit(); };
  $$('[data-slot]', dr).forEach(b => b.onclick = () => { saveNow(); const i = +b.dataset.slot, d = readSlot(i); curSlot = i; LS.set('pocketIsland.cur', String(i)); if (d && loadIsland(d)) toast('Opened ' + (d.n || 'island')); else { newIsland(); islandName = 'Island ' + (i + 1); $('#islandName').value = islandName; commit(); toast('Fresh island ready'); } saveNow(); renderSettings(dr); });
  $('#setSave').onclick = () => { toast(saveNow() ? 'Saved' : 'Couldn’t save in this browser — use Export'); };
  $('#setExp').onclick = () => { const json = JSON.stringify(islandData()); modal(`<h3>Export island</h3><p>Copy this text and keep it somewhere safe. Paste it into Import to bring your island back.</p><textarea readonly id="expT">${esc(json)}</textarea><div class="mrow"><button class="btn ghost" data-x>Close</button><button class="btn" data-copy>Copy</button></div>`, b => { b.querySelector('[data-x]').onclick = closeModal; b.querySelector('[data-copy]').onclick = async () => { try { await navigator.clipboard.writeText(json); toast('Copied'); } catch (e) { const t = $('#expT'); t.select(); toast('Press Ctrl+C to copy'); } }; }); };
  $('#setImp').onclick = () => modal(`<h3>Import island</h3><p>Paste exported island text, or choose a saved .json file. This replaces the island that’s open now (Undo can bring it back).</p><textarea id="impT" placeholder="Paste island text here"></textarea><input type="file" id="impF" accept=".json,application/json,text/plain"><div class="mrow"><button class="btn ghost" data-x>Cancel</button><button class="btn" data-ok>Import</button></div>`, b => {
    b.querySelector('[data-x]').onclick = closeModal; const go = txt => { let d; try { d = JSON.parse(txt); } catch (e) { toast('That text isn’t an island export'); return; } const before = HIST.stack[HIST.idx]; if (loadIsland(d, false)) { commit(); closeModal(); toast('Island imported'); } else { if (before) restoreSnap(before); toast('That text isn’t an island export'); } };
    b.querySelector('[data-ok]').onclick = () => go($('#impT').value); $('#impT').onkeydown = e => e.stopPropagation();
    $('#impF').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => go(r.result); r.readAsText(f); };
  });
  $('#setMus').onchange = e => { audioWake(); AUD.music = e.target.checked; applyAudio(); saveAudioPrefs(); }; $('#setSfx').onchange = e => { audioWake(); AUD.sfx = e.target.checked; applyAudio(); saveAudioPrefs(); };
  $('#setMusV').oninput = e => { AUD.musicV = e.target.value / 100; applyAudio(); saveAudioPrefs(); }; $('#setSfxV').oninput = e => { AUD.sfxV = e.target.value / 100; applyAudio(); saveAudioPrefs(); };
  $('#setAW').onchange = e => { PREFS.autoW = e.target.checked; savePrefs(); updateEnvButtons(); }; $('#setAT').onchange = e => { PREFS.autoT = e.target.checked; savePrefs(); updateEnvButtons(); };
  $$('[data-wild]', dr).forEach(b => b.onclick = () => { WILD.level = PREFS.wild = b.dataset.wild; savePrefs(); WILD.timer = Math.min(WILD.timer, 8); $$('[data-wild]', dr).forEach(x => x.classList.toggle('on', x === b)); });
  $('#setGrid').onchange = e => { gridOn = e.target.checked; $('#gridBtn').classList.toggle('on', gridOn); };
  $('#setSh').onchange = e => { renderer.shadowMap.enabled = e.target.checked; scene.traverse(m => { if (m.material) [].concat(m.material).forEach(x => x.needsUpdate = true); }); };
  $('#setReset').onclick = () => confirmBox('Reset this island?', 'Everything you built here goes back to the starter island. Undo can still bring your island back until you close the page.', 'Reset island', () => { const prev = HIST.stack.slice(0, HIST.idx + 1); newIsland(); HIST.stack = prev.concat(HIST.stack); HIST.idx = HIST.stack.length - 1; updateUndo(); toast('Island reset'); closeDrawer(); }, true);
}

/* ================= KEYBOARD ================= */
window.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
  const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
  if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (mod && k === 'y') { e.preventDefault(); redo(); return; }
  if (mod && k === 'd') { e.preventDefault(); duplicateSel(); return; }
  if (k === 'escape') { if ($('#modal').classList.contains('open')) closeModal(); else if (document.body.classList.contains('shot')) document.body.classList.remove('shot'); else if (moveFollow) { finishDrag(true); moveFollow = false; setHint(null); } else if (mode === 'place') endPlace(); else if (mode !== 'select') setCategory(null); else if (drawerMode) closeDrawer(); else if (selection.size) select(null); else if (insideId) exitHouse(); return; }
  if (k === 'delete' || k === 'backspace') { deleteSel(); return; }
  if (k === 'r') { rotateSel(e.shiftKey ? 1 : -1); return; }
  if (k === 'q') camCtl.g.yaw += PI / 4; if (k === 'e') camCtl.g.yaw -= PI / 4;
  if (k === 'g') $('#gridBtn').click();
  if (k === '+' || k === '=') camCtl.g.dist *= 0.85; if (k === '-' || k === '_') camCtl.g.dist *= 1.18;
  if (k === 'arrowleft') { camCtl.g.yaw += 0.2; return; } if (k === 'arrowright') { camCtl.g.yaw -= 0.2; return; } if (k === 'arrowup' && e.shiftKey) { camCtl.g.pitch += 0.1; return; } if (k === 'arrowdown' && e.shiftKey) { camCtl.g.pitch -= 0.1; return; }
  const pan = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], a: [-1, 0], d: [1, 0] }[k];
  if (pan && !mod) { e.preventDefault(); panBy(-pan[0] * 60, -pan[1] * 60); }
});
document.addEventListener('pointerdown', e => { if (!e.target.closest('#envPop,#envBtn')) $('#envPop').classList.remove('open'); });
