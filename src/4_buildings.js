/* ================= BUILDINGS ================= */
// a wall run with door / window holes; tagged for dollhouse cutaway
function wall(k, o) {
  const t = o.t || 0.14, g = k.push(); g.userData.wall = { x: o.n[0], z: o.n[1] }; if (o.inner) g.userData.inner = true;
  const piece = (u0, u1, y0, y1) => {
    if (u1 - u0 < 0.02 || y1 - y0 < 0.02) return; const u = (u0 + u1) / 2, L = u1 - u0, h = y1 - y0, y = o.fy + (y0 + y1) / 2;
    const off = t / 4, nx = o.n[0], nz = o.n[1];
    if (o.skin) { // per-room wall colours: split along room boundaries, one skin per facing room
      const cuts = [u0, ...(o.splits || []).filter(c => c > u0 + 0.01 && c < u1 - 0.01), u1];
      if (!o.inner) { if (o.axis === 'x') k.b(L, h, t / 2, o.slot, u, y, o.at + nz * off, 0, 0.025); else k.b(t / 2, h, L, o.slot, o.at + nx * off, y, u, 0, 0.025); }
      for (let i = 0; i < cuts.length - 1; i++) { const a = cuts[i], b = cuts[i + 1], m = (a + b) / 2, l = b - a - 0.01; if (l < 0.02) continue;
        for (const sd of o.inner ? [1, -1] : [-1]) { const sl = o.skin(m, sd); if (o.axis === 'x') k.b(l, h, t / 2, sl, m, y, o.at + nz * off * sd, 0, 0.02); else k.b(t / 2, h, l, sl, o.at + nx * off * sd, y, m, 0, 0.02); } }
      return;
    }
    if (o.inner) { const m = o.axis === 'x' ? k.b(L, h, t, o.innerSlot, u, y, o.at, 0, 0.03) : k.b(t, h, L, o.innerSlot, o.at, y, u, 0, 0.03); return m; }
    if (o.axis === 'x') { k.b(L, h, t / 2, o.slot, u, y, o.at + nz * off, 0, 0.025); k.b(L - 0.02, h, t / 2, o.innerSlot, u, y, o.at - nz * off, 0, 0.02); }
    else { k.b(t / 2, h, L, o.slot, o.at + nx * off, y, u, 0, 0.025); k.b(t / 2, h, L - 0.02, o.innerSlot, o.at - nx * off, y, u, 0, 0.02); }
  };
  let cur = o.from; const holes = (o.holes || []).slice().sort((a, b) => a.c - b.c);
  for (const hl of holes) {
    const a = hl.c - hl.w / 2, b = hl.c + hl.w / 2; piece(cur, a, 0, o.H); if (hl.b > 0) piece(a, b, 0, hl.b); piece(a, b, hl.t, o.H); cur = b;
    if (o.inner) continue;
    const at = o.at, hw = hl.w, hh = hl.t - hl.b, cy = o.fy + (hl.b + hl.t) / 2, isX = o.axis === 'x';
    const P = (du, dy, dn, w, h, d, s, r = 0.02) => isX ? k.b(w, h, d, s, hl.c + du, cy + dy, at + o.n[1] * dn, 0, r) : k.b(d, h, w, s, at + o.n[0] * dn, cy + dy, hl.c + du, 0, r);
    if (hl.kind === 'door') {
      const dg = k.push(isX ? hl.c - hw / 2 + 0.03 : at, o.fy, isX ? at : hl.c - hw / 2 + 0.03);
      dg.userData.door = true; dg.rotation.y = isX ? (o.n[1] > 0 ? -1.0 : 1.0) : (o.n[0] > 0 ? 1.0 + PI / 2 - 0.4 : -PI / 2 + 0.6);
      k.b(hw - 0.06, hh - 0.04, 0.06, o.doorSlot || o.trim, (hw - 0.06) / 2, (hl.b + hl.t) / 2, 0, 0, 0.03); k.s(0.035, '_gold', hw - 0.16, (hl.b + hl.t) / 2, 0.05);
      k.b(hw * 0.32, hh * 0.25, 0.02, '_window', (hw - 0.06) / 2, hl.t - hh * 0.28, 0.03, 0, 0.02); k.pop();
      P(0, hh / 2 + 0.04, 0.02, hw + 0.16, 0.08, t + 0.06, o.trim); for (const s of [-1, 1]) P(s * (hw / 2 + 0.04), 0, 0.02, 0.08, hh + 0.04, t + 0.06, o.trim);
    } else {
      P(0, 0, 0, hw, hh, 0.04, '_window', 0.01);
      P(0, 0, 0.02, hw, 0.05, 0.06, o.trim, 0.015); P(0, 0, 0.02, 0.05, hh, 0.06, o.trim, 0.015);
      P(0, hh / 2 + 0.03, 0.02, hw + 0.12, 0.07, t + 0.06, o.trim); P(0, -hh / 2 - 0.035, 0.04, hw + 0.16, 0.07, t + 0.12, o.trim);
      for (const s of [-1, 1]) P(s * (hw / 2 + 0.03), 0, 0.02, 0.06, hh + 0.06, t + 0.06, o.trim);
      if (o.flowerBox && hl.fb !== false) { P(0, -hh / 2 - 0.13, t / 2 + 0.12, hw + 0.1, 0.14, 0.14, o.trim, 0.03); for (let i = 0; i < 4; i++) { const du = -hw / 2 + 0.12 + i * (hw - 0.24) / 3; isX ? k.s(0.07, i % 2 ? '_yellow' : '_leaf', hl.c + du, cy - hh / 2 - 0.03, at + o.n[1] * (t / 2 + 0.16)) : k.s(0.07, i % 2 ? '_yellow' : '_leaf', at + o.n[0] * (t / 2 + 0.16), cy - hh / 2 - 0.03, hl.c + du); } }
    }
  }
  piece(cur, o.to, 0, o.H); k.pop(); return g;
}
function gableRoof(k, slot, W, D, ridgeY, eaveY, over = 0.35, wallSlot) {
  const g = k.push(); g.userData.roof = true;
  const rise = ridgeY - eaveY, half = D / 2 + over, ang = Math.atan2(rise, D / 2), len = Math.hypot(half, rise * (half / (D / 2)));
  for (const s of [-1, 1]) { const m = k.b(W + over * 2, 0.16, len + 0.05, slot, 0, (ridgeY + eaveY) / 2 - 0.02 - rise * (over / (D / 2)) / 2, s * half / 2, 0, 0.06); m.rotation.x = s * ang; }
  k.c(0.1, 0.1, W + over * 2 + 0.04, slot, 0, ridgeY + 0.04, 0, 0, PI / 2, 14);
  if (wallSlot) { const sh = G(`gable${D},${rise}`, () => { const s = new THREE.Shape(); s.moveTo(-D / 2, 0); s.lineTo(0, rise); s.lineTo(D / 2, 0); s.lineTo(-D / 2, 0); const e = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }); e.translate(0, 0, -0.06); e.rotateY(PI / 2); return e; }); for (const s of [-1, 1]) k.m(sh, wallSlot, s * (W / 2 - 0.06), eaveY - 0.02, 0); }
  k.pop(); return g;
}
function floorSlab(k, slot, x, z, w, d, fy) { const m = k.surf(k.b(w, 0.06, d, slot, x, fy - 0.03, z, 0, 0.015)); setSnowK(m.material, 0); return m; }

const COT_KEY = { '0,0': 'fL', '0,1': 'fK', '0,2': 'fS', '1,0': 'fB', '1,1': 'fBa', '1,2': 'fG' };
const COT_SLOT = { fL: ['Living room floor', LWOOD, 'wood'], fK: ['Kitchen floor', CREAM, 'ceramic', 'checks', '#dcd0b8'], fS: ['Study floor', '#b98a5c', 'wood'], fB: ['Bedroom floor', SANDC, 'fabric'], fBa: ['Bathroom floor', WHITE, 'ceramic', 'checks', '#bfe0e2'], fG: ['Gaming room floor', DUSTY, 'fabric'] };
const COT_EXTRA = [[LWOOD, 'wood'], ['#cdbb9a', 'wood'], ['#d8c7a6', 'fabric'], ['#b98a5c', 'wood']];
/* room sizes: rw/rd = one room's width/depth, H = wall height, cols/rows = most rooms allowed at that size */
const COT_SIZES = { cosy: { label: 'Cosy', rw: 2.4, rd: 2.4, H: 1.8, cols: 6, rows: 5 }, roomy: { label: 'Roomy', rw: 3.2, rd: 3.2, H: 2.1, cols: 5, rows: 4 }, grand: { label: 'Grand', rw: 4.0, rd: 4.0, H: 2.4, cols: 4, rows: 3 } };
const COT_MAX = { cols: 6, rows: 5 };
const ROOF_STYLES = { gable: 'Gable', hip: 'Hip', gambrel: 'Barn', shed: 'Shed', butterfly: 'Butterfly', flat: 'Flat modern' };
const ROOF_PITCH = { low: 0.6, mid: 1, steep: 1.55 };
const cotOpts = rec => {
  const o = Object.assign({ cols: 3, rows: 2, div: true, patio: true, open: [], solid: [], size: 'cosy', roof: 'gable', pitch: 'mid' }, rec && rec.opts);
  if (!COT_SIZES[o.size]) o.size = 'cosy'; if (!ROOF_STYLES[o.roof]) o.roof = 'gable'; if (!ROOF_PITCH[o.pitch]) o.pitch = 'mid'; const z = COT_SIZES[o.size];
  o.cols = clamp(o.cols | 0, 1, z.cols); o.rows = clamp(o.rows | 0, 1, z.rows);
  o.open = Array.isArray(o.open) ? o.open.filter(k => typeof k === 'string') : []; o.solid = Array.isArray(o.solid) ? o.solid.filter(k => typeof k === 'string') : []; return o;
};
const cotDims = op => { const z = COT_SIZES[op.size]; return { rw: z.rw, rd: z.rd, H: z.H, W: op.cols * z.rw, D: op.rows * z.rd }; };
const cotRoomName = (r, c, cols) => { const k = COT_KEY[r + ',' + c]; return k ? COT_SLOT[k][0].replace(' floor', '') : `Room ${r * cols + c + 1}`; };
const cotWallKey = (r, c) => { const k = COT_KEY[r + ',' + c]; return k ? 'w' + k.slice(1) : `w${r}_${c}`; };
function cottageSlots(cols, rows) {
  const s = { wall: ['Outer walls', '#F2E2C4', 'painted'], roof: ['Roof', TERRA, 'painted'], trim: ['Doors & windows', WOOD, 'wood'], base: ['Foundation', '#C9C1B0', 'stone'] };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s[cotWallKey(r, c)] = [cotRoomName(r, c, cols) + ' walls', CREAM, 'painted', 'botanical', '#e6d6b4'];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const key = COT_KEY[r + ',' + c] || `f${r}_${c}`; const ex = COT_EXTRA[(r + c) % 4]; s[key] = COT_SLOT[key] || [`Room ${r * cols + c + 1} floor`, ex[0], ex[1]]; }
  s.deck = ['Patio', WOOD, 'wood']; return s;
}

/* ---- roofs: slopes described as a profile (z, y) running front to back, y measured up from the eaves ---- */
function roofProfile(style, hd, rise, over) {
  const o = over;
  if (style === 'gable') { const sl = rise / hd; return { pts: [[hd + o, -o * sl], [0, rise], [-hd - o, -o * sl]], fill: [[hd, 0], [0, rise], [-hd, 0]] }; }
  if (style === 'gambrel') { const kz = hd * 0.52, ky = rise * 0.66, sl = ky / (hd - kz); return { pts: [[hd + o, -o * sl], [kz, ky], [0, rise], [-kz, ky], [-hd - o, -o * sl]], fill: [[hd, 0], [kz, ky], [0, rise], [-kz, ky], [-hd, 0]] }; }
  if (style === 'shed') { const sl = rise / (2 * hd); return { pts: [[hd + o, -o * sl], [-hd - o, rise + o * sl]], fill: [[hd, 0], [-hd, 0], [-hd, rise]] }; }
  if (style === 'butterfly') { const ye = rise * 0.95, ym = rise * 0.12, sl = (ye - ym) / hd; return { pts: [[hd + o, ye + o * sl], [0, ym], [-hd - o, ye + o * sl]], fill: [[hd, 0], [hd, ye], [0, ym], [-hd, ye], [-hd, 0]] }; }
  return { pts: [[hd + o, 0.1], [-hd - o, 0.1]], fill: null };
}
const profY = (pts, z) => { for (let i = 0; i < pts.length - 1; i++) { const [z0, y0] = pts[i], [z1, y1] = pts[i + 1]; if ((z - z0) * (z - z1) <= 0 && z0 !== z1) return y0 + (y1 - y0) * (z - z0) / (z1 - z0); } return pts[0][1]; };
function profileRoof(k, slot, W, over, rp, eaveY, wallSlot, flat) {
  const L = W + over * 2, thick = flat ? 0.2 : 0.16, pts = rp.pts;
  for (let i = 0; i < pts.length - 1; i++) {
    let [z0, y0] = pts[i], [z1, y1] = pts[i + 1]; if (z1 < z0) { [z0, z1] = [z1, z0]; [y0, y1] = [y1, y0]; }
    const dz = z1 - z0, dy = y1 - y0, len = Math.hypot(dz, dy), th = -Math.atan2(dy, dz), mz = (z0 + z1) / 2, my = eaveY + (y0 + y1) / 2;
    const m = k.b(L, thick, len + 0.05, slot, 0, my - thick / 2 * Math.cos(th), mz - thick / 2 * Math.sin(th), 0, 0.06); m.rotation.x = th;
  }
  for (let i = 1; i < pts.length - 1; i++) k.c(0.1, 0.1, L + 0.04, slot, 0, eaveY + pts[i][1] + 0.03, pts[i][0], 0, PI / 2, 14);
  if (rp.fill && wallSlot) {
    const sh = G('rfill' + JSON.stringify(rp.fill), () => { const s = new THREE.Shape(); rp.fill.forEach(([z, y], i) => i ? s.lineTo(-z, y) : s.moveTo(-z, y)); s.closePath(); const e = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }); e.translate(0, 0, -0.06); e.rotateY(PI / 2); return e; });
    for (const s of [-1, 1]) k.m(sh, wallSlot, s * (W / 2 - 0.06), eaveY - 0.02, 0);
  }
  if (flat) { // parapet lip + a little roof-top box so a flat roof still reads as a roof
    const hd = pts[0][0], lw = 0.09;
    for (const s of [-1, 1]) { k.b(L + 0.02, 0.2, lw, slot, 0, eaveY + 0.27, s * hd, 0, 0.03); k.b(lw, 0.2, hd * 2, slot, s * (W / 2 + over), eaveY + 0.27, 0, 0, 0.03); }
    k.b(Math.min(1.5, W * 0.22), 0.42, Math.min(1.2, hd * 0.5), slot, -W * 0.28, eaveY + 0.42, -hd * 0.35, 0, 0.05);
  }
}
/* hip roof: four slopes meeting at a ridge (a pyramid when the house is square) */
function hipGeo(hx, hz, rise) {
  return G(`hip${hx.toFixed(2)},${hz.toFixed(2)},${rise.toFixed(2)}`, () => {
    const rl = Math.max(0.01, Math.abs(hx - hz)), major = hx >= hz, P = major ? [[-rl, 0], [rl, 0]] : [[0, -rl], [0, rl]], yb = -0.1;
    const V = (x, y, z) => [x, y, z];
    const A = V(-hx, 0, -hz), B = V(hx, 0, -hz), C = V(hx, 0, hz), D = V(-hx, 0, hz), p1 = V(P[0][0], rise, P[0][1]), p2 = V(P[1][0], rise, P[1][1]);
    const A2 = V(-hx, yb, -hz), B2 = V(hx, yb, -hz), C2 = V(hx, yb, hz), D2 = V(-hx, yb, hz);
    // for a tall (deep) house the ridge runs front to back: swap which faces are triangles
    const faces = major ? [[D, C, p2, p1], [B, A, p1, p2], [A, D, p1], [C, B, p2]] : [[D, C, p2], [B, A, p1], [A, D, p2, p1], [C, B, p1, p2]];
    const side = (a, b, a2, b2) => [a, b, b2, a2];
    faces.push(side(A, B, A2, B2), side(B, C, B2, C2), side(C, D, C2, D2), side(D, A, D2, A2), [D2, C2, B2, A2]);
    const pos = [], uv = [], cen = new THREE.Vector3(0, 0.1, 0), tmp = new THREE.Vector3();
    const tri = (a, b, c) => { const n = new THREE.Vector3().subVectors(b, a).cross(tmp.subVectors(c, a)); const mid = new THREE.Vector3().add(a).add(b).add(c).multiplyScalar(1 / 3).sub(cen); if (n.lengthSq() < 1e-10) return; if (n.dot(mid) < 0) [b, c] = [c, b]; for (const q of [a, b, c]) { pos.push(q.x, q.y, q.z); uv.push(q.x * 0.35 + q.z * 0.1, q.z * 0.35 + q.y * 0.45); } };
    for (const f of faces) { const v = f.map(q => new THREE.Vector3(...q)); for (let i = 1; i < v.length - 1; i++) tri(v[0], v[i], v[i + 1]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  });
}
const hipY = (hx, hz, rise, x, z) => Math.max(0, Math.min(rise, Math.min(hx - Math.abs(x), hz - Math.abs(z)) * rise / Math.min(hx, hz)));
function cottageRoof(k, op, W, D, eaveY) {
  const style = op.roof, over = 0.4, hd = D / 2, rise = style === 'flat' ? 0 : clamp(D * 0.28 + 0.15, 0.8, 2.3) * ROOF_PITCH[op.pitch] * (style === 'gambrel' ? 1.15 : style === 'shed' || style === 'butterfly' ? 0.75 : 1);
  const g = k.push(); g.userData.roof = true; let heightAt;
  if (style === 'hip') { const hx = W / 2 + over, hz = hd + over; k.m(hipGeo(hx, hz, rise + 0.1), 'roof', 0, eaveY, 0); heightAt = (x, z) => hipY(hx, hz, rise + 0.1, x, z); }
  else { const rp = roofProfile(style, hd, rise, over); profileRoof(k, 'roof', W, over, rp, eaveY, 'wall', style === 'flat'); heightAt = (x, z) => profY(rp.pts, z); }
  k.pop(); g.userData.heightAt = heightAt; return { g, rise, heightAt };
}

def('cottage', 'Wooden cottage (expandable)', 'build', 'Houses', cottageSlots(3, 2), (k, rec) => {
  const op = cotOpts(rec), cols = op.cols, rows = op.rows; k.slots = cottageSlots(cols, rows);
  const { rw, rd, H, W, D } = cotDims(op), fy = 0.28, x0 = -W / 2, z0 = -D / 2, ff = H / 1.8;
  if (rec && rec.paint && rec.paint.inner) { for (const key of Object.keys(k.slots)) if (key[0] === 'w' && key !== 'wall' && !rec.paint[key]) rec.paint[key] = Object.assign({}, rec.paint.inner); delete rec.paint.inner; }
  const colOf = x => clamp(Math.floor((x - x0) / rw), 0, cols - 1), rowOf = z => clamp(Math.floor((D / 2 - z) / rd), 0, rows - 1);
  const colCuts = [...Array(cols - 1)].map((_, c) => x0 + rw * (c + 1)), rowCuts = [...Array(rows - 1)].map((_, r) => D / 2 - rd * (r + 1)).sort((a, b) => a - b);
  const sk = { front: u => cotWallKey(0, colOf(u)), back: u => cotWallKey(rows - 1, colOf(u)), left: u => cotWallKey(rowOf(u), 0), right: u => cotWallKey(rowOf(u), cols - 1) };
  k.b(W + 0.3, fy, D + 0.3, 'base', 0, fy / 2, 0, 0, 0.06);
  const open = new Set(op.open), solid = new Set(op.solid), fkey = (r, c) => COT_KEY[r + ',' + c] || `f${r}_${c}`;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) floorSlab(k, fkey(r, c), x0 + rw * (c + 0.5), D / 2 - rd * (r + 0.5), rw - 0.02, rd - 0.02, fy + 0.01);
  if (op.div) { // where a wall has been knocked down, close the thin gap between the two floors so the joined room reads as one
    for (let r = 0; r < rows; r++) for (let c = 1; c < cols; c++) if (open.has(`v${r}_${c}`)) floorSlab(k, fkey(r, c - 1), x0 + rw * c, D / 2 - rd * (r + 0.5), 0.03, rd - 0.02, fy + 0.01);
    for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) if (open.has(`h${r}_${c}`)) floorSlab(k, fkey(r - 1, c), x0 + rw * (c + 0.5), D / 2 - rd * r, rw - 0.02, 0.03, fy + 0.01);
  }
  const ww = { b: 0.75 * ff, t: 1.45 * ff, w: 0.95 * ff + (rw - 2.4) * 0.14 }, dc = Math.floor((cols - 1) / 2), cx = c => x0 + rw * (c + 0.5), rz = r => D / 2 - rd * (r + 0.5);
  const front = []; for (let c = 0; c < cols; c++) front.push(c === dc ? { c: cx(c), w: 0.9 * ff, b: 0, t: 1.45 * ff, kind: 'door' } : { c: cx(c), ...ww });
  wall(k, { axis: 'x', at: D / 2, from: x0 - 0.07, to: -x0 + 0.07, H, fy, n: [0, 1], slot: 'wall', trim: 'trim', flowerBox: true, holes: front, skin: sk.front, splits: colCuts });
  wall(k, { axis: 'x', at: -D / 2, from: x0 - 0.07, to: -x0 + 0.07, H, fy, n: [0, -1], slot: 'wall', trim: 'trim', skin: sk.back, splits: colCuts, holes: [...Array(cols)].map((_, c) => ({ c: cx(c), ...ww, w: c === dc ? ww.w * 0.75 : ww.w })) });
  for (const sg of [-1, 1]) wall(k, { axis: 'z', at: sg * W / 2, from: z0, to: -z0, H, fy, n: [sg, 0], slot: 'wall', trim: 'trim', flowerBox: sg > 0, skin: sg < 0 ? sk.left : sk.right, splits: rowCuts, holes: [...Array(rows)].map((_, r) => ({ c: -rz(r), ...ww })) });
  if (op.div) {
    // every wall between two neighbouring rooms is its own piece: v{r}_{c} (left|right), h{r}_{c} (front|back); knocked-down ones are simply not built
    const dw = 0.8 * ff, dt = 1.4 * ff;
    for (let r = 0; r < rows; r++) for (let c = 1; c < cols; c++) { const key = `v${r}_${c}`; if (open.has(key)) continue; const za = D / 2 - rd * (r + 1), zb = D / 2 - rd * r; const g = wall(k, { axis: 'z', at: x0 + rw * c, from: za, to: zb, H, fy, n: [1, 0], inner: true, t: 0.1, skin: (u, sd) => cotWallKey(r, sd > 0 ? c : c - 1), holes: solid.has(key) ? [] : [{ c: (za + zb) / 2, w: dw, b: 0, t: dt }] }); g.userData.part = key; }
    for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) { const key = `h${r}_${c}`; if (open.has(key)) continue; const xa = x0 + rw * c, xb = xa + rw; const g = wall(k, { axis: 'x', at: D / 2 - rd * r, from: xa, to: xb, H, fy, n: [0, 1], inner: true, t: 0.1, skin: (u, sd) => cotWallKey(sd > 0 ? r - 1 : r, c), holes: solid.has(key) ? [] : [{ c: (xa + xb) / 2, w: dw, b: 0, t: dt }] }); g.userData.part = key; }
  }
  const eaveY = fy + H, { g: roof, rise, heightAt } = cottageRoof(k, op, W, D, eaveY);
  const chimney = op.chimney !== false && op.roof !== 'flat' && op.roof !== 'butterfly';
  if (chimney) {
    const chX = W / 2 - Math.min(1.2, rw * 0.5), chZ = -D / 4, ry = eaveY + heightAt(chX, chZ), top = ry + 0.8, bot = ry - 0.3;
    k.stack.push(roof); k.b(0.45, top - bot, 0.45, 'base', chX, (top + bot) / 2, chZ, 0, 0.06); k.b(0.55, 0.1, 0.55, 'base', chX, top, chZ, 0, 0.03); k.pop();
    const smoke = []; for (let i = 0; i < 4; i++) { const sm = k.s(0.1, new THREE.MeshStandardMaterial({ color: '#f3efe7', roughness: 1, transparent: true, opacity: 0.5 }), chX, 0, chZ); sm.castShadow = false; sm.raycast = () => { }; smoke.push(sm); k.g.remove(sm); roof.add(sm); }
    k.anim(t => smoke.forEach((sm, i) => { const p = (t * 0.25 + i / 4) % 1; sm.position.set(chX + Math.sin(p * 5 + i) * 0.1 + p * 0.4, top + 0.1 + p * 1.4, chZ); sm.scale.setScalar(0.7 + p * 2); sm.material.opacity = (1 - p) * 0.55; }));
  }
  if (op.patio) {
    const pw = Math.min(W - 0.4, Math.max(2.4, W * 0.58)), pcx = cx(dc);
    k.surf(k.b(pw, 0.14, 1.3, 'deck', pcx, fy - 0.07, D / 2 + 0.75, 0, 0.03)); k.b(1.2, 0.12, 0.35, 'deck', pcx, 0.08, D / 2 + 1.55, 0, 0.03);
    for (const sg of [-1, 1]) { k.b(0.1, 1.5 * ff, 0.1, 'trim', pcx + sg * (pw / 2 - 0.1), fy + 0.75 * ff, D / 2 + 1.3, 0, 0.03); k.b(pw / 2 - 0.75, 0.06, 0.06, 'trim', pcx + sg * (pw / 4 + 0.32), fy + 0.5, D / 2 + 1.36, 0, 0.02); }
    const aw = k.push(pcx, fy + 1.62 * ff, D / 2 + 0.72); aw.rotation.x = 0.22; aw.userData.roof = true; k.b(pw + 0.1, 0.08, 1.35, 'roof', 0, 0, 0, 0, 0.03); k.pop();
  }
  k.interior = [x0 + 0.1, z0 + 0.1, -x0 - 0.1, -z0 - 0.1, fy + 0.01];
}, { kind: 'building', interior: [-3.5, -2.3, 3.5, 2.3, 0.29], rooms: true, expand: true });

def('modern_house', 'Modern minimalist', 'build', 'Houses', { wall: ['Walls', WHITE, 'painted'], inner: ['Inner walls', '#efe9df', 'painted'], accent: ['Wood accent', WOOD, 'wood'], trim: ['Frames', CHAR, 'metal'], floor: ['Floor', '#cfc4b0', 'stone'], base: ['Base', '#c8c2b6', 'stone'] }, k => {
  const W = 4.6, D = 3.6, H = 1.9, fy = 0.2;
  k.b(W + 0.4, fy, D + 0.6, 'base', 0, fy / 2, 0.1, 0, 0.04); floorSlab(k, 'floor', 0, 0, W - 0.1, D - 0.1, fy + 0.01);
  wall(k, { axis: 'x', at: D / 2, from: -W / 2 - 0.07, to: W / 2 + 0.07, H, fy, n: [0, 1], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: [{ c: -0.9, w: 2.4, b: 0.15, t: 1.75 }, { c: 1.45, w: 0.85, b: 0, t: 1.6, kind: 'door' }], doorSlot: 'accent' });
  wall(k, { axis: 'x', at: -D / 2, from: -W / 2 - 0.07, to: W / 2 + 0.07, H, fy, n: [0, -1], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: [{ c: 0, w: 1.6, b: 0.9, t: 1.5 }] });
  wall(k, { axis: 'z', at: -W / 2, from: -D / 2, to: D / 2, H, fy, n: [-1, 0], slot: 'accent', innerSlot: 'inner', trim: 'trim', holes: [{ c: 0, w: 0.6, b: 0.4, t: 1.6 }] });
  wall(k, { axis: 'z', at: W / 2, from: -D / 2, to: D / 2, H, fy, n: [1, 0], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: [{ c: -0.6, w: 1.2, b: 0.8, t: 1.5 }] });
  const r = k.push(); r.userData.roof = true; k.b(W + 0.6, 0.18, D + 0.8, 'wall', 0, fy + H + 0.09, 0.1, 0, 0.05); k.b(W + 0.62, 0.05, D + 0.82, 'trim', 0, fy + H + 0.2, 0.1, 0, 0.02); k.b(1.2, 0.3, 1.0, 'wall', -1.2, fy + H + 0.33, -0.5, 0, 0.05); k.pop();
  for (let i = 0; i < 9; i++) k.b(0.06, 1.6, 0.06, 'accent', W / 2 + 0.25 + (i % 3) * 0.0, fy + 0.8, -D / 2 + 0.3 + i * 0.12, 0, 0.02);
  k.surf(k.b(2.2, 0.08, 0.8, 'accent', 0.6, fy - 0.04, D / 2 + 0.45, 0, 0.02));
}, { kind: 'building', interior: [-2.2, -1.7, 2.2, 1.7, 0.21] });

def('beach_house', 'Tropical beach house', 'build', 'Houses', { wall: ['Walls', '#D9C29A', 'wood'], inner: ['Inner walls', CREAM, 'rattan'], roof: ['Thatch roof', '#C9A56A', 'rattan'], trim: ['Shutters', TURQ, 'painted'], deck: ['Veranda', WOOD, 'wood'], floor: ['Floor', LWOOD, 'wood'] }, k => {
  const W = 3.6, D = 3.0, H = 1.6, fy = 0.75;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1]]) k.c(0.08, 0.09, fy, 'deck', x * (W / 2 + 0.5), fy / 2, z * (D / 2 + 0.5));
  k.surf(k.b(W + 1.3, 0.1, D + 1.3, 'deck', 0, fy - 0.05, 0, 0, 0.03)); floorSlab(k, 'floor', 0, 0, W - 0.1, D - 0.1, fy + 0.01);
  for (const [w, d, x, z] of [[W + 1.3, 0.05, 0, D / 2 + 0.63], [W + 1.3, 0.05, 0, -D / 2 - 0.63], [0.05, D + 1.3, W / 2 + 0.63, 0], [0.05, D + 1.3, -W / 2 - 0.63, 0]]) { const rail = k.b(w, 0.05, d, 'deck', x, fy + 0.5, z, 0, 0.02); }
  for (let i = 0; i < 6; i++) k.b(0.55, 0.06, 0.24, 'deck', W / 2 + 0.3, fy - 0.12 - i * 0.12, D / 2 + 0.85 + i * 0.22, 0, 0.02);
  wall(k, { axis: 'x', at: D / 2, from: -W / 2 - 0.07, to: W / 2 + 0.07, H, fy, n: [0, 1], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: [{ c: -0.9, w: 0.9, b: 0.5, t: 1.25 }, { c: 0.8, w: 0.85, b: 0, t: 1.4, kind: 'door' }] });
  wall(k, { axis: 'x', at: -D / 2, from: -W / 2 - 0.07, to: W / 2 + 0.07, H, fy, n: [0, -1], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: [{ c: 0, w: 1.2, b: 0.5, t: 1.25 }] });
  for (const s of [-1, 1]) wall(k, { axis: 'z', at: s * W / 2, from: -D / 2, to: D / 2, H, fy, n: [s, 0], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: [{ c: 0, w: 0.9, b: 0.5, t: 1.25 }] });
  const r = k.push(0, fy + H, 0); r.userData.roof = true; const rf = k.n(3.6, 1.7, 'roof', 0, 0.75, 0, 4); rf.rotation.y = PI / 4; rf.scale.set(1.05, 1, 0.9); k.n(0.9, 0.6, 'roof', 0, 1.75, 0, 4).rotation.y = PI / 4;
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; k.s(0.06, '_trunk', Math.cos(a) * 2.45, -0.05, Math.sin(a) * 2.2); } k.pop();
}, { kind: 'building', interior: [-1.7, -1.4, 1.7, 1.4, 0.76] });

def('stone_cabin', 'Stone cabin', 'build', 'Houses', { wall: ['Stone walls', '#C8BFAE', 'stone'], inner: ['Inner walls', '#efe2c8', 'wood'], roof: ['Slate roof', '#5e6b73', 'stone'], trim: ['Timber', DWOOD, 'wood'], floor: ['Floor', '#b98a5c', 'wood'] }, k => {
  const W = 4.0, D = 3.2, H = 1.6, fy = 0.22;
  k.b(W + 0.2, fy, D + 0.2, 'wall', 0, fy / 2, 0, 0, 0.05); floorSlab(k, 'floor', 0, 0, W - 0.1, D - 0.1, fy + 0.01);
  wall(k, { axis: 'x', at: D / 2, from: -W / 2 - 0.09, to: W / 2 + 0.09, H, fy, t: 0.18, n: [0, 1], slot: 'wall', innerSlot: 'inner', trim: 'trim', flowerBox: true, holes: [{ c: -1.1, w: 0.75, b: 0.7, t: 1.3 }, { c: 0.5, w: 0.85, b: 0, t: 1.4, kind: 'door' }] });
  wall(k, { axis: 'x', at: -D / 2, from: -W / 2 - 0.09, to: W / 2 + 0.09, H, fy, t: 0.18, n: [0, -1], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: [{ c: 0, w: 0.75, b: 0.7, t: 1.3 }] });
  for (const s of [-1, 1]) wall(k, { axis: 'z', at: s * W / 2, from: -D / 2, to: D / 2, H, fy, t: 0.18, n: [s, 0], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: s > 0 ? [{ c: 0, w: 0.75, b: 0.7, t: 1.3 }] : [] });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.b(0.26, H + 0.05, 0.26, 'wall', x * W / 2, fy + H / 2, z * D / 2, 0, 0.06);
  const rf = gableRoof(k, 'roof', W, D, fy + H + 1.2, fy + H, 0.32, 'wall'); k.stack.push(rf); k.b(0.5, 1.3, 0.5, 'wall', -1.25, fy + H + 0.7, -0.6, 0, 0.08); k.pop();
}, { kind: 'building', interior: [-1.85, -1.45, 1.85, 1.45, 0.23] });

def('treehouse', 'Treehouse', 'build', 'Houses', { wall: ['Hut walls', LWOOD, 'wood'], inner: ['Inner walls', CREAM, 'wood'], roof: ['Roof', FOREST, 'painted'], trim: ['Trim', MUST, 'painted'], deck: ['Platform', WOOD, 'wood'], tree: ['Tree trunk', '#8a6a48', 'wood'], leaves: ['Leaves', '#6fa463', 'painted'] }, k => {
  const fy = 2.0, W = 2.2, D = 2.0, H = 1.3;
  k.c(0.38, 0.55, 3.8, 'tree', 0, 1.9, -0.2, 0, 0, 14); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4; k.c(0.12, 0.2, 0.9, 'tree', Math.cos(a) * 0.55, 0.25, -0.2 + Math.sin(a) * 0.55, Math.sin(a) * 0.9, -Math.cos(a) * 0.9); }
  k.surf(k.c(1.9, 1.9, 0.14, 'deck', 0, fy - 0.07, 0, 0, 0, 10)); floorSlab(k, 'deck', 0, 0, W - 0.1, D - 0.1, fy + 0.01);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; if (Math.abs(a - PI / 2) < 0.4) continue; k.c(0.03, 0.03, 0.5, 'trim', Math.cos(a) * 1.82, fy + 0.25, Math.sin(a) * 1.82); }
  k.t(1.82, 0.035, TAU, 'trim', 0, fy + 0.5, 0, PI / 2);
  wall(k, { axis: 'x', at: D / 2, from: -W / 2 - 0.06, to: W / 2 + 0.06, H, fy, t: 0.12, n: [0, 1], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: [{ c: 0.35, w: 0.7, b: 0, t: 1.15, kind: 'door' }, { c: -0.55, w: 0.5, b: 0.5, t: 0.95 }] });
  wall(k, { axis: 'x', at: -D / 2, from: -W / 2 - 0.06, to: W / 2 + 0.06, H, fy, t: 0.12, n: [0, -1], slot: 'wall', innerSlot: 'inner', trim: 'trim' });
  for (const s of [-1, 1]) wall(k, { axis: 'z', at: s * W / 2, from: -D / 2, to: D / 2, H, fy, t: 0.12, n: [s, 0], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: [{ c: 0, w: 0.5, b: 0.5, t: 0.95 }] });
  const r = k.push(); r.userData.roof = true; k.n(1.75, 1.1, 'roof', 0, fy + H + 0.5, 0, 4).rotation.y = PI / 4; canopy(k, 'leaves', 0.3, fy + H + 1.5, -0.6, 0.9, 6, 77, 0.75); k.pop();
  canopy(k, 'leaves', -1.4, 2.9, -1.0, 0.6, 4, 9, 0.8);
  for (const s of [-1, 1]) k.c(0.03, 0.03, 2.2, 'deck', s * 0.2, 1.0, 2.15, -0.35); for (let i = 0; i < 7; i++) k.c(0.025, 0.025, 0.44, 'deck', 0, 0.2 + i * 0.27, 1.88 + i * 0.095 + 0.15, 0, PI / 2);
}, { kind: 'building', interior: [-1.0, -0.9, 1.0, 0.9, 2.01] });

def('caravan', 'Tiny caravan', 'build', 'Houses', { wall: ['Body', CREAM, 'painted'], stripe: ['Stripe', TURQ, 'painted'], roof: ['Roof', WHITE, 'painted'], trim: ['Trim', CHAR, 'metal'], floor: ['Floor', LWOOD, 'wood'], inner: ['Inside', '#efe2c8', 'wood'] }, k => {
  const fy = 0.5;
  floorSlab(k, 'floor', 0, 0, 2.6, 1.4, fy + 0.01); k.b(2.9, 0.12, 1.6, 'trim', 0, fy - 0.08, 0, 0, 0.04);
  const wg = (n, fn) => { const g = k.push(); g.userData.wall = { x: n[0], z: n[1] }; fn(); k.pop(); };
  wg([0, 1], () => { k.b(2.9, 1.0, 0.08, 'wall', 0, fy + 0.5, 0.78, 0, 0.04); k.b(2.92, 0.12, 0.1, 'stripe', 0, fy + 0.35, 0.79, 0, 0.04); k.b(0.6, 0.4, 0.06, '_window', -0.6, fy + 0.68, 0.81, 0, 0.12); k.b(0.55, 0.9, 0.06, 'stripe', 0.65, fy + 0.45, 0.82, 0, 0.06); k.s(0.03, '_gold', 0.85, fy + 0.45, 0.86); });
  wg([0, -1], () => { k.b(2.9, 1.0, 0.08, 'wall', 0, fy + 0.5, -0.78, 0, 0.04); k.b(2.92, 0.12, 0.1, 'stripe', 0, fy + 0.35, -0.79, 0, 0.04); k.b(1.0, 0.4, 0.06, '_window', 0, fy + 0.68, -0.81, 0, 0.12); });
  for (const s of [-1, 1]) wg([s, 0], () => { k.m(G('cvEnd', () => { const g = new THREE.CylinderGeometry(0.78, 0.78, 0.08, 24, 1, false, 0, PI); g.rotateZ(PI / 2); g.rotateY(0); g.scale(1, 1.3, 1); return g; }), 'wall', s * 1.45, fy + 0.0, 0, 0, s > 0 ? 0 : PI, 0); k.c(0.2, 0.2, 0.06, '_window', s * 1.5, fy + 0.6, 0, 0, PI / 2); });
  const r = k.push(); r.userData.roof = true; k.m(G('cvRoof', () => { const g = new THREE.CylinderGeometry(0.82, 0.82, 2.95, 28, 1, false, 0, PI); g.rotateZ(PI / 2); g.scale(1, 0.45, 1); return g; }), 'roof', 0, fy + 1.0, 0, 0, 0, 0); k.pop();
  for (const s of [-1, 1]) { k.c(0.26, 0.26, 0.14, '_tire', 0.2, 0.26, s * 0.78, PI / 2); k.c(0.14, 0.14, 0.15, '_metal', 0.2, 0.26, s * 0.78, PI / 2); }
  k.c(0.03, 0.03, 0.8, 'trim', -1.8, 0.45, 0, 0, PI / 2); k.c(0.05, 0.05, 0.4, 'trim', -2.15, 0.22, 0); k.b(0.5, 0.06, 0.3, 'trim', 0.65, 0.12, 1.05, 0, 0.02);
}, { kind: 'building', interior: [-1.25, -0.65, 1.25, 0.65, 0.51] });

def('japanese_house', 'Japanese-inspired cottage', 'build', 'Houses', { wall: ['Shoji walls', '#F4EEDF', 'painted', 'checks', '#e4dac4'], inner: ['Inner walls', '#efe7d6', 'painted'], roof: ['Tiled roof', '#4f5b5e', 'ceramic'], trim: ['Timber', DWOOD, 'wood'], floor: ['Tatami', '#c9c08a', 'rattan'], deck: ['Engawa', LWOOD, 'wood'] }, k => {
  const W = 4.2, D = 3.4, H = 1.7, fy = 0.45;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.b(0.2, fy, 0.2, 'trim', x * (W / 2 + 0.4), fy / 2, z * (D / 2 + 0.4), 0, 0.03);
  k.b(W, fy - 0.05, D, '_cream', 0, (fy - 0.05) / 2, 0, 0, 0.03); k.surf(k.b(W + 1.0, 0.08, D + 1.0, 'deck', 0, fy - 0.04, 0, 0, 0.02)); floorSlab(k, 'floor', 0, 0, W - 0.1, D - 0.1, fy + 0.01);
  k.b(1.0, 0.1, 0.4, 'deck', 0, 0.12, D / 2 + 0.75, 0, 0.03);
  wall(k, { axis: 'x', at: D / 2, from: -W / 2 - 0.06, to: W / 2 + 0.06, H, fy, t: 0.1, n: [0, 1], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: [{ c: 0, w: 1.1, b: 0, t: 1.55, kind: 'door' }, { c: -1.4, w: 0.8, b: 0.6, t: 1.4 }, { c: 1.4, w: 0.8, b: 0.6, t: 1.4 }] });
  wall(k, { axis: 'x', at: -D / 2, from: -W / 2 - 0.06, to: W / 2 + 0.06, H, fy, t: 0.1, n: [0, -1], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: [{ c: 0, w: 1.2, b: 0.7, t: 1.4 }] });
  for (const s of [-1, 1]) wall(k, { axis: 'z', at: s * W / 2, from: -D / 2, to: D / 2, H, fy, t: 0.1, n: [s, 0], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: [{ c: 0, w: 1.0, b: 0.6, t: 1.4 }] });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.b(0.12, H + 0.1, 0.12, 'trim', x * W / 2, fy + H / 2, z * D / 2, 0, 0.02);
  const r = k.push(0, fy + H, 0); r.userData.roof = true;
  const rf = k.m(G('jroof', () => { const g = new THREE.ConeGeometry(1, 1, 4, 3, true); g.rotateY(PI / 4); const p = g.attributes.position; for (let v = 0; v < p.count; v++) { const y = p.getY(v), u = 0.5 - y; const rr = Math.hypot(p.getX(v), p.getZ(v)); p.setY(v, y + (u * u) * 0.35 * rr); } g.computeVertexNormals(); return g; }), 'roof', 0, 0.55, 0, 0, 0, 0, W / 2 * 1.75, 1.1, D / 2 * 1.85);
  rf.material.side = THREE.DoubleSide; k.b(1.2, 0.18, 0.18, 'roof', 0, 1.08, 0, 0, 0.06); for (const s of [-1, 1]) k.s(0.1, 'roof', s * 0.62, 1.12, 0); k.pop();
  k.b(0.06, 0.06, 0.06, '_glow', 0, 0, 0);
}, { kind: 'building', interior: [-2.0, -1.6, 2.0, 1.6, 0.46] });

def('round_house', 'Rounded contemporary', 'build', 'Houses', { wall: ['Walls', '#E9DCC3', 'painted'], inner: ['Inner walls', CREAM, 'painted'], roof: ['Dome', SAGE, 'painted'], trim: ['Frames', MUST, 'painted'], floor: ['Floor', '#cdbb9a', 'wood'] }, k => {
  const R = 2.0, H = 1.7, fy = 0.2, segs = 10;
  k.c(R + 0.25, R + 0.3, fy, 'wall', 0, fy / 2, 0, 0, 0, 40); k.surf(k.c(R - 0.06, R - 0.06, 0.06, 'floor', 0, fy, 0, 0, 0, 40));
  for (let i = 0; i < segs; i++) {
    const a0 = i / segs * TAU, a = a0 + PI / segs; const g = k.push(); g.userData.wall = { x: Math.sin(a), z: Math.cos(a) };
    const sg = G('rwall', () => { const g2 = new THREE.CylinderGeometry(R, R, H, 6, 1, true, 0, TAU / segs); return g2; }); const sgi = G('rwalli', () => new THREE.CylinderGeometry(R - 0.12, R - 0.12, H, 6, 1, true, 0, TAU / segs));
    const m1 = k.m(sg, 'wall', 0, fy + H / 2, 0, 0, a0, 0); m1.material.side = THREE.DoubleSide; const m2 = k.m(sgi, 'inner', 0, fy + H / 2, 0, 0, a0, 0); m2.material.side = THREE.DoubleSide;
    if (i % 2 === 0 && i !== 0) { k.c(0.3, 0.3, 0.16, '_window', Math.sin(a) * (R - 0.04), fy + 1.0, Math.cos(a) * (R - 0.04), PI / 2, 0).rotation.set(PI / 2, 0, -a, 'YXZ'); const t = k.t(0.32, 0.05, TAU, 'trim', Math.sin(a) * (R + 0.02), fy + 1.0, Math.cos(a) * (R + 0.02)); t.rotation.set(0, a, 0); }
    if (i === 0) { const d = k.b(0.8, 1.4, 0.08, 'trim', Math.sin(a) * (R + 0.03), fy + 0.7, Math.cos(a) * (R + 0.03), a, 0.06); k.s(0.035, '_gold', Math.sin(a) * (R + 0.08) + 0.25, fy + 0.7, Math.cos(a) * (R + 0.08)); }
    k.pop();
  }
  const r = k.push(); r.userData.roof = true; k.m(G('dome', () => new THREE.SphereGeometry(R + 0.2, 36, 14, 0, TAU, 0, PI / 2)), 'roof', 0, fy + H, 0, 0, 0, 0, 1, 0.6, 1); k.t(R + 0.15, 0.08, TAU, 'trim', 0, fy + H, 0, PI / 2); k.c(0.3, 0.3, 0.15, '_glass', 0, fy + H + 1.3, 0); k.pop();
  k.surf(k.b(1.4, 0.08, 0.7, 'wall', 0, 0.06, R + 0.4, 0, 0.03));
}, { kind: 'building', interior: [-1.4, -1.4, 1.4, 1.4, 0.21] });

def('shed', 'Garden shed', 'build', 'Spaces', { wall: ['Walls', SAGE, 'painted'], inner: ['Inside', LWOOD, 'wood'], roof: ['Roof', CHAR, 'painted'], trim: ['Trim', WHITE, 'painted'], floor: ['Floor', WOOD, 'wood'] }, k => {
  const W = 2.0, D = 1.6, H = 1.5, fy = 0.12;
  k.b(W + 0.1, fy, D + 0.1, 'trim', 0, fy / 2, 0, 0, 0.02); floorSlab(k, 'floor', 0, 0, W - 0.1, D - 0.1, fy + 0.01);
  wall(k, { axis: 'x', at: D / 2, from: -W / 2 - 0.06, to: W / 2 + 0.06, H, fy, t: 0.1, n: [0, 1], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: [{ c: 0.35, w: 0.75, b: 0, t: 1.3, kind: 'door' }, { c: -0.55, w: 0.5, b: 0.6, t: 1.1 }] });
  wall(k, { axis: 'x', at: -D / 2, from: -W / 2 - 0.06, to: W / 2 + 0.06, H, fy, t: 0.1, n: [0, -1], slot: 'wall', innerSlot: 'inner', trim: 'trim' });
  for (const s of [-1, 1]) wall(k, { axis: 'z', at: s * W / 2, from: -D / 2, to: D / 2, H, fy, t: 0.1, n: [s, 0], slot: 'wall', innerSlot: 'inner', trim: 'trim' });
  gableRoof(k, 'roof', W, D, fy + H + 0.7, fy + H, 0.22, 'wall');
  k.c(0.015, 0.015, 0.9, '_trunk', -0.75, 0.6, 0.95, 0.2); k.b(0.18, 0.04, 0.06, '_metal', -0.75, 0.15, 1.04, 0, 0.01);
}, { kind: 'building', interior: [-0.9, -0.7, 0.9, 0.7, 0.13] });

def('barn', 'Animal barn', 'build', 'Spaces', { wall: ['Walls', TERRA, 'wood'], inner: ['Inside', LWOOD, 'wood'], roof: ['Roof', CHAR, 'painted'], trim: ['Trim', CREAM, 'painted'], floor: ['Straw floor', '#d8bf7a', 'rattan'] }, k => {
  const W = 3.4, D = 2.8, H = 1.7, fy = 0.1;
  k.b(W + 0.1, fy, D + 0.1, 'trim', 0, fy / 2, 0, 0, 0.02); floorSlab(k, 'floor', 0, 0, W - 0.1, D - 0.1, fy + 0.01);
  const g = wall(k, { axis: 'x', at: D / 2, from: -W / 2 - 0.07, to: W / 2 + 0.07, H, fy, n: [0, 1], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: [{ c: 0, w: 1.4, b: 0, t: 1.4 }] });
  k.stack.push(g); for (const s of [-1, 1]) { k.b(0.06, 1.4, 0.04, 'trim', s * 0.68, fy + 0.7, D / 2 + 0.08, 0, 0.02); const x = k.b(0.06, 1.85, 0.04, 'trim', s * 0.7 + s * 0.0, fy + 0.7, D / 2 + 0.36, 0, 0.02); }
  for (const s of [-1, 1]) { const dr = k.push(s * 0.7, fy, D / 2 + 0.07); dr.rotation.y = s * 1.2; k.b(0.7, 1.4, 0.06, 'wall', -s * 0.35, 0.7, 0, 0, 0.02); const x1 = k.b(0.05, 1.5, 0.03, 'trim', -s * 0.35, 0.7, 0.04, 0, 0.01); x1.rotation.z = 0.46; const x2 = k.b(0.05, 1.5, 0.03, 'trim', -s * 0.35, 0.7, 0.04, 0, 0.01); x2.rotation.z = -0.46; k.pop(); } k.pop();
  wall(k, { axis: 'x', at: -D / 2, from: -W / 2 - 0.07, to: W / 2 + 0.07, H, fy, n: [0, -1], slot: 'wall', innerSlot: 'inner', trim: 'trim' });
  for (const s of [-1, 1]) wall(k, { axis: 'z', at: s * W / 2, from: -D / 2, to: D / 2, H, fy, n: [s, 0], slot: 'wall', innerSlot: 'inner', trim: 'trim', holes: [{ c: 0, w: 0.6, b: 0.8, t: 1.3 }] });
  gableRoof(k, 'roof', W, D, fy + H + 1.1, fy + H, 0.3, 'wall');
  for (const [x, z] of [[-1.1, -0.9], [-0.6, -0.9], [-0.85, -0.9]]) k.b(0.45, 0.3, 0.32, '_yellow', x, fy + 0.16 + (x === -0.85 ? 0.3 : 0), z, 0, 0.06);
}, { kind: 'building', interior: [-1.6, -1.3, 1.6, 1.3, 0.11] });
