/* ================= COLLISION + ALIGNMENT ================= */
// 2D oriented boxes on the ground plane; c/s = cos/sin of yaw (three.js rotation.y convention)
function poseObb(x0, x1, z0, z1, x, z, r, s) { const c = Math.cos(r), sn = Math.sin(r), cx = (x0 + x1) / 2 * s, cz = (z0 + z1) / 2 * s; return { x: x + cx * c + cz * sn, z: z - cx * sn + cz * c, hx: (x1 - x0) / 2 * s, hz: (z1 - z0) / 2 * s, c, s: sn }; }
function objObb(o, x, z, r, s) { const b = o.lb; return poseObb(b.min.x, b.max.x, b.min.z, b.max.z, x, z, r, s); }
function wallObbsAt(o, x, z, r, s) { const c = Math.cos(r), sn = Math.sin(r); return o.lwalls.map(w => { const a = w.a + r; return { x: x + (w.x * c + w.z * sn) * s, z: z + (-w.x * sn + w.z * c) * s, hx: w.hx * s, hz: w.hz * s, c: Math.cos(a), s: Math.sin(a) }; }); }
function obbHit(a, b, m = 0.012) {
  const dx = b.x - a.x, dz = b.z - a.z, ra0 = a.hx + a.hz, rb0 = b.hx + b.hz;
  if (dx * dx + dz * dz > (ra0 + rb0) * (ra0 + rb0)) return false;
  const ax = [[a.c, -a.s], [a.s, a.c], [b.c, -b.s], [b.s, b.c]];
  for (const [ux, uz] of ax) {
    const d = Math.abs(dx * ux + dz * uz);
    const ra = a.hx * Math.abs(a.c * ux - a.s * uz) + a.hz * Math.abs(a.s * ux + a.c * uz);
    const rb = b.hx * Math.abs(b.c * ux - b.s * uz) + b.hz * Math.abs(b.s * ux + b.c * uz);
    if (d >= ra + rb - m) return false;
  }
  return true;
}
// collision footprint: trunks/poles for trees and umbrellas, softer for shrubs, slight tolerance for everything
const coreR = d => d.core || ((d.cat === 'plants' && d.sub === 'Trees') || d.id === 'wild_tree' || d.id === 'umbrella' ? 0.26 : 0);
function colObb(o, x, z, r, s) { const d = o.def, c = coreR(d); if (c) return poseObb(-c, c, -c, c, x, z, r, s); const b = o.lb, f = d.cat === 'plants' ? 0.72 : 0.9, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, hx = (b.max.x - b.min.x) / 2 * f, hz = (b.max.z - b.min.z) / 2 * f; return poseObb(cx - hx, cx + hx, cz - hz, cz + hz, x, z, r, s); }
const eligible = o => !isCreature(o.def) && !o.def.wild && !o.def.flat;
function colliderOf(o) {
  if (o.col) return o.col; const r = o.rec;
  if (o.def.kind === 'building') { const walls = wallObbsAt(o, r.x, r.z, r.r, r.s), f = objObb(o, r.x, r.z, r.r, r.s); o.col = { walls, foot: f, R: Math.hypot(f.hx, f.hz) }; }
  else o.col = { obb: colObb(o, r.x, r.z, r.r, r.s), y0: r.y + (r.lift || 0) + o.lb.min.y * r.s, y1: r.y + (r.lift || 0) + o.lb.max.y * r.s };
  return o.col;
}
// returns the first object blocking `o` at the given pose, or null
function blockerAt(o, x, y, z, r, s, mov, sup) {
  const isB = o.def.kind === 'building';
  const me = isB ? objObb(o, x, z, r, s) : colObb(o, x, z, r, s), meWalls = isB ? wallObbsAt(o, x, z, r, s) : null, meR = Math.hypot(me.hx, me.hz);
  const y0 = y + o.lb.min.y * s, y1 = y + o.lb.max.y * s, I = isB && o.interior, inn = I ? poseObb(I[0], I[2], I[1], I[3], x, z, r, s) : null;
  for (const q of OBJ.values()) {
    if (q === o || (mov && mov.has(q.rec.id)) || !eligible(q)) continue;
    if (sup && q.rec.id === sup && q.def.kind !== 'building') continue;
    const qc = colliderOf(q);
    if (q.def.kind === 'building') {
      if (Math.hypot(qc.foot.x - me.x, qc.foot.z - me.z) > qc.R + meR + 0.2) continue;
      if (isB) { for (const a of meWalls) for (const b of qc.walls) if (obbHit(a, b)) return q; }
      else for (const b of qc.walls) if (obbHit(me, b)) return q;
      continue;
    }
    if (!(y0 < qc.y1 - 0.03 && qc.y0 < y1 - 0.03)) continue;
    if (isB) { for (const w of meWalls) if (obbHit(w, qc.obb)) return q; if (inn) { const dx = q.rec.x - inn.x, dz = q.rec.z - inn.z; if (Math.abs(dx * inn.c - dz * inn.s) < inn.hx && Math.abs(dx * inn.s + dz * inn.c) < inn.hz) return q; } continue; }
    if (obbHit(me, qc.obb)) return q;
  }
  return null;
}
// things placed inside a house: everything whose zone is that house
function contentsOf(b) { const L = [], lb = b.lb; for (const q of OBJ.values()) { if (q === b || q.def.wild || q.def.kind === 'building') continue; const p = q.ai ? q.ai.pos : q.rec; _v.set(p.x, 0, p.z).applyMatrix4(b.inv); if (_v.x > lb.min.x - 0.05 && _v.x < lb.max.x + 0.05 && _v.z > lb.min.z - 0.05 && _v.z < lb.max.z + 0.05 && p.y > b.rec.y - 0.5) L.push(q); } return L; }

/* alignment guides */
const guideMat = new THREE.MeshBasicMaterial({ color: '#E4B653', transparent: true, opacity: 0.9, depthTest: false });
const guides = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.02, 0.035), guideMat); m.renderOrder = 20; m.visible = false; scene.add(m); return m; });
function showGuide(i, ax, az, bx, bz, y) { const g = guides[i]; const L = Math.hypot(bx - ax, bz - az); if (L < 0.05) { g.visible = false; return; } g.visible = true; g.position.set((ax + bx) / 2, y + 0.03, (az + bz) / 2); g.scale.set(L, 1, 1); g.rotation.y = -Math.atan2(bz - az, bx - ax); }
function hideGuides() { guides.forEach(g => g.visible = false); }

// items that sit with their back against a wall
const BACKED = new Set(['sofa_curved', 'sofa_sectional', 'armchair', 'tv_unit', 'bookshelf', 'clock', 'speaker', 'bed_single', 'bed_double', 'bunk_bed', 'bedside_table', 'wardrobe', 'dressing_table', 'mirror', 'curtains', 'fridge', 'stove', 'counter', 'cabinet', 'bathtub', 'shower', 'washbasin', 'toilet', 'towel_rack', 'bath_storage', 'computer_desk', 'study_desk', 'piano', 'easel', 'painting', 'indoor_plant']);
/* snap to walls inside a house, align with neighbours, then avoid overlaps.
   returns {ok, x, y, z, r, blocker} */
function fitPose(o, x, y, z, r, s, mov, sup, opt = {}) {
  hideGuides();
  if (!eligible(o)) return { ok: true, x, y, z, r };
  const d = o.def;
  let zone = d.kind === 'building' ? 'out' : zoneAt(x, z, y);
  if (zone !== 'out' && opt.snap !== false) {
    const B = OBJ.get(zone), I = B.interior, bs = B.rec.s;
    const pass = auto => {
      const ob = objObb(o, x, z, r, s); _v.set(ob.x, 0, ob.z).applyMatrix4(B.inv);
      const rel = r - B.rec.r, hx = (ob.hx * Math.abs(Math.cos(rel)) + ob.hz * Math.abs(Math.sin(rel))) / bs, hz = (ob.hx * Math.abs(Math.sin(rel)) + ob.hz * Math.abs(Math.cos(rel))) / bs;
      const gaps = [[(_v.x - hx) - I[0], 'l'], [I[2] - (_v.x + hx), 'r'], [(_v.z - hz) - I[1], 'b'], [I[3] - (_v.z + hz), 'f']];
      let sx = 0, sz = 0, best = null;
      for (const [g, side] of gaps) { if (g < 0.38 && g > -1.2) { if (side === 'l') sx = -g + 0.01; if (side === 'r') sx = g - 0.01; if (side === 'b') sz = -g + 0.01; if (side === 'f') sz = g - 0.01; if (!best || g < best[0]) best = [g, side]; } }
      if (auto && best && BACKED.has(d.id)) { const face = { l: PI / 2, r: -PI / 2, b: 0, f: PI }[best[1]]; return { rot: B.rec.r + face }; }
      if (sx || sz) { const c = Math.cos(B.rec.r), sn = Math.sin(B.rec.r); x += (sx * c + sz * sn) * bs; z += (-sx * sn + sz * c) * bs; }
      return null;
    };
    const a = pass(opt.auto); if (a) { r = a.rot; pass(false); }
  }
  if (opt.align !== false) {
    let bx = null, bz = null;
    for (const q of OBJ.values()) { if (q === o || (mov && mov.has(q.rec.id)) || isCreature(q.def) || q.def.wild || q.def.kind === 'building') continue; const dx = q.rec.x - x, dz = q.rec.z - z; if (dx * dx + dz * dz > 16) continue; if (Math.abs(dx) < 0.09 && (!bx || Math.abs(dx) < Math.abs(bx.rec.x - x))) bx = q; if (Math.abs(dz) < 0.09 && (!bz || Math.abs(dz) < Math.abs(bz.rec.z - z))) bz = q; }
    if (bx) x = bx.rec.x; if (bz) z = bz.rec.z;
    if (bx) showGuide(0, bx.rec.x, bx.rec.z, x, z, y); if (bz) showGuide(1, bz.rec.x, bz.rec.z, x, z, y);
  }
  let b = blockerAt(o, x, y, z, r, s, mov, sup);
  if (!b) return { ok: true, x, y, z, r };
  if (opt.search) {
    const step = d.kind === 'building' ? 0.4 : 0.12, rings = d.kind === 'building' ? 20 : (opt.far ? 24 : 12);
    for (let ri = 1; ri <= rings; ri++) { const rad = ri * step, n = Math.max(8, Math.round(rad * 14)); for (let k = 0; k < n; k++) { const a = k / n * TAU, nx = x + Math.cos(a) * rad, nz = z + Math.sin(a) * rad; if (d.kind !== 'building' && !sup && !isLand(nx, nz) && !d.float && !d.water) continue; const ny = sup ? y : (d.float && !isLand(nx, nz) ? WATER_Y : groundY(nx, nz)); if (zone !== 'out' && zoneAt(nx, nz, ny) !== zone) continue; if (!blockerAt(o, nx, ny, nz, r, s, mov, sup)) { hideGuides(); return { ok: true, x: nx, y: ny, z: nz, r, moved: true }; } } }
  }
  return { ok: false, x, y, z, r, blocker: b };
}
