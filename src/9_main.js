/* ================= MAIN LOOP ================= */
let booting = true, terrainDirty = false, coverDirty = false;
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < 640 ? 50 : 40; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);
function rebuildCover() {
  const s = new Set();
  for (const o of OBJ.values()) { const d = o.def; if (!(d.kind === 'building' || d.flat || d.cover)) continue; const b = o.box; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [x, z] = cellCenter(i, j); if (x > b.min.x - 0.35 && x < b.max.x + 0.35 && z > b.min.z - 0.35 && z < b.max.z + 0.35) s.add(tIdx(i, j)); } }
  coveredCells = s; rebuildDecor();
}
let lampT = 0;
function stepLamps(dt) {
  lampT -= dt; if (lampT > 0) return; lampT = 0.4;
  const src = []; for (const o of OBJ.values()) { if (!o.lights.length || !o.root.visible) continue; o.root.updateMatrixWorld(); for (const p of o.lights) src.push({ p: p.clone().applyMatrix4(o.root.matrixWorld), fire: o.def.fire }); }
  const tg = camCtl.target; src.sort((a, b) => a.p.distanceToSquared(tg) - b.p.distanceToSquared(tg));
  const n = ENV.nightAmt; lampPool.forEach((l, i) => { const s = src[i]; if (!s || n < 0.15) { l.intensity = s && s.fire ? 0.6 : 0; if (s) l.position.copy(s.p); return; } l.position.copy(s.p); l.color.set(s.fire ? 0xff9a4a : 0xffc27a); l.intensity = (s.fire ? 3.2 : 2.4) * smooth(0.15, 0.8, n); });
}
let followT = 0;
function stepFollow(dt) {
  followT -= dt; if (followT > 0) return; followT = 2;
  const counts = {};
  for (const o of OBJ.values()) { const s = o.def.sp; if (!o.ai || !s || !s.follow) continue; if (o.ai.follow && OBJ.has(o.ai.follow)) { counts[o.ai.follow] = (counts[o.ai.follow] || 0) + 1; continue; } let best = null, bd = 7; for (const p of OBJ.values()) if (p.def.id === s.follow && p.ai) { const d = p.ai.pos.distanceTo(o.ai.pos); if (d < bd) { bd = d; best = p; } } if (best) { o.ai.follow = best.rec.id; o.ai.fIdx = counts[best.rec.id] = (counts[best.rec.id] || 0) + 1; } }
}
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  swayU.uTime.value = t; oceanU.uTime.value = t;
  for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; tw.t += dt / tw.dur; tw.fn(Math.min(1, tw.t)); if (tw.t >= 1) { tweens.splice(i, 1); tw.done && tw.done(); } }
  if (terrainDirty) { terrainDirty = false; rebuildTerrain(); coverDirty = true; }
  if (coverDirty) { coverDirty = false; rebuildCover(); }
  camUpdate(dt); stepEnv(dt); stepAmbient(dt, t);
  for (const o of OBJ.values()) {
    for (const fn of o.anims) fn(t, dt);
    if (o.ai) aiUpdate(o, dt, t);
    const sel = selection.has(o.rec.id) && !o.ai && o.def.kind !== 'building' && !dragging;
    o.selLift = lerp(o.selLift || 0, sel ? 0.07 : 0, Math.min(1, dt * 10));
    if (!o.ai && !(dragging && selection.has(o.rec.id))) o.root.position.y = o.rec.y + (o.rec.lift || 0) + o.selLift;
    if (!o.ai) { const dr = angDiff(o.root.rotation.y, o.rec.r); if (Math.abs(dr) > 1e-4) o.root.rotation.y += dr * Math.min(1, dt * 14); else o.root.rotation.y = o.rec.r; }
    if (o.shakeT > 0 && !o.def.wild) { o.shakeT -= dt; o.root.rotation.z = Math.sin(o.shakeT * 50) * 0.05 * (o.shakeT / 0.3); if (o.shakeT <= 0) o.root.rotation.z = 0; }
    if (o.popT != null && o.popT < 1) { o.popT = Math.min(1, o.popT + dt * 2.6); const k = Math.sin(o.popT * PI * 2) * 0.14 * (1 - o.popT); const s = o.rec.s; o.root.scale.set(s * (1 - k * 0.5), s * (1 + k), s * (1 - k * 0.5)); if (o.popT >= 1) o.root.scale.setScalar(s); }
  }
  if (selection.size) { const p = 0.5 + 0.5 * Math.sin(t * 4); outlineMat.uniforms.uC.value.setRGB(0.89, 0.71 + p * 0.1, 0.33 + p * 0.25); }
  stepFollow(dt); stepLamps(dt); stepWild(dt); stepAutoEnv(dt); stepCutaway(); stepFx(dt); placeCtx(); stepThumbs(); stepAudio(dt, t);
  renderer.render(scene, camera);
}

/* ================= BOOT ================= */
function boot() {
  resize(); loadSub('Planting palms and waking the animals');
  let loaded = false; const d = readSlot(curSlot);
  if (d) { try { loaded = loadIsland(d); } catch (e) { console.warn(e); loaded = false; } }
  if (!loaded) { newIsland(); }
  if (!d) setEnv('afternoon', 'sunny', true); else setEnv(null, null, true);
  rebuildTerrain(); rebuildEnv(envCur.eT, envCur.eB); ENV.envDirty = false;
  WILD.level = PREFS.wild || 'normal';
  if (!d) { for (let i = 0; i < 3; i++) trySpawnWild(); for (const o of OBJ.values()) if (o.def.wild) { o.growT = 1; o.root.scale.setScalar(o.rec.s); } }
  if (d && d.saved && WILD.level !== 'off') { const mins = (Date.now() - d.saved) / 60000, per = { gentle: 30, normal: 12, busy: 5 }[WILD.level] || 12, n = Math.min(6, Math.floor(mins / per)); let made = 0; for (let i = 0; i < n; i++) { const before = OBJ.size; trySpawnWild(); if (OBJ.size > before) made++; } for (const o of OBJ.values()) if (o.def.wild) { o.rec.age = (o.rec.age || 0) + Math.min(mins * 60, 200); if (o.growT != null) { o.growT = 1; o.root.scale.setScalar(o.rec.s); } } if (made) setTimeout(() => toast(`While you were away, ${made} new thing${made > 1 ? 's' : ''} sprouted`), 1500); }
  try { renderer.compile(scene, camera); } catch (e) { }
  initThumbs(); updateUndo(); updateEnvButtons(); applyAudio(); setSaveState(LS.ok ? 'ok' : 'err'); $('#islandName').value = islandName;
  camUpdate(1); camCtl.target.copy(camCtl.g.target); camCtl.dist = 42;
  booting = false; if (!d) saveNow();
  requestAnimationFrame(frame);
  setTimeout(() => { $('#loader').classList.add('done'); setTimeout(() => $('#loader').remove(), 700); }, 250);
  setInterval(() => { if (!document.hidden) saveNow(); }, 20000);
  addEventListener('pagehide', saveNow); document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
  window.__pi = { renderer, st: () => ({ mode, placeType, ghost: !!ghost, gv: ghost && ghost.root.visible, ok: ghost && ghost.ok, inside: insideId, blk: ghost && ghost.blocker && ghost.blocker.def.id }), enterHouse, exitHouse, expandHouse, getPart: () => selPart, setHouseOpt, setWall, cycleWall, toggleWall, trySpawnWild, hitWild, WILD, PREFS, blockerAt, fitPose, OBJ, CAT, select, startPlace, placeAt, updateGhost, setNdc, paintSlot, undo, redo, commit, saveNow, readSlot, deleteSel, HIST, camCtl, setEnv, startAct, spawn, newRec, groundY, isLand, setCategory, terr, encodeTerrain, rotateSel, duplicateSel, openDrawer, selection, ENV, THUMB, queueThumbs, camera, toScreen: (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, curSlot: () => curSlot, wallScreen: (id, key) => { const o = OBJ.get(id); let g = null; o.root.traverse(n => { if (n.userData.part === key) g = n; }); if (!g) return null; o.root.updateWorldMatrix(true, true); const bb = new THREE.Box3().setFromObject(g), c = bb.min.clone().lerp(bb.max, 0.2); c.y = (bb.min.y + bb.max.y) / 2; const v = c.project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; } };
}
try { boot(); } catch (e) { console.error(e); $('#loadText').textContent = 'Something went wrong while building the island'; loadSub(String(e && e.message || e)); }
