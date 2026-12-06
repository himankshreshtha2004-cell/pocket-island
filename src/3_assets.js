/* ================= CATALOG ================= */
const SAGE = '#91AD82', TURQ = '#61BCC5', FOREST = '#477653', CREAM = '#F5E9D3', MUST = '#E4B653', TERRA = '#CA8060', WOOD = '#A47C52', DUSTY = '#799CB8', CHAR = '#46504B', SANDC = '#DFCCA4', LWOOD = '#C9A36F', DWOOD = '#7d5b3c', WHITE = '#F7F2E8';
const CAT = {};
const CATS = {
  build: { label: 'Build', subs: ['Houses', 'Spaces', 'Structures'] },
  furniture: { label: 'Furniture', subs: ['Living', 'Bedroom', 'Kitchen', 'Bathroom', 'Study & Play'] },
  animals: { label: 'Animals', subs: ['Dogs', 'Cats', 'Birds', 'Farm', 'Wild', 'Water'] },
  wild: { label: 'Wild growth', subs: ['Wild'] },
  people: { label: 'People', subs: ['Kids', 'Adults', 'Elders'] },
  plants: { label: 'Plants', subs: ['Trees', 'Shrubs & Flowers', 'Garden'] },
  outdoor: { label: 'Outdoor', subs: ['Leisure', 'Play', 'Garden', 'Transport'] }
};
function def(id, name, cat, sub, slots, build, extra = {}) { CAT[id] = Object.assign({ id, name, cat, sub, slots, build, kind: 'object' }, extra); }
const legs4 = (k, s, w, d, h, r = 0.035, x0 = 0, z0 = 0) => { for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.c(r, r * 0.8, h, s, x0 + sx * w / 2, h / 2, z0 + sz * d / 2, 0, 0, 10); };

/* ---------- LIVING ---------- */
def('sofa_curved', 'Curved sofa', 'furniture', 'Living', { a: ['Upholstery', SAGE, 'fabric'], b: ['Cushions', CREAM, 'fabric'], c: ['Base', WOOD, 'wood'] }, k => {
  const R = 1.05, cz = 0.55, arc = 1.85; k.push(0, 0, cz);
  k.t(R - 0.2, 0.07, arc, 'c', 0, 0.06, 0, ...arcRot(arc));
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.37, r = R - 0.2, x = Math.sin(a) * r, z = -Math.cos(a) * r; k.m(rbox(0.42, 0.18, 0.52, 0.08), 'a', x, 0.19, z, 0, -a); k.m(rbox(0.38, 0.11, 0.42, 0.055), 'b', x * 0.98, 0.33, z * 0.98 + 0.02, 0, -a); }
  k.t(R + 0.06, 0.14, arc + 0.12, 'a', 0, 0.42, 0, ...arcRot(arc + 0.12));
  for (const sg of [-1, 1]) { const a = sg * (arc / 2 + 0.06); k.s(0.16, 'a', Math.sin(a) * (R - 0.15), 0.33, -Math.cos(a) * (R - 0.15)); }
  k.pop();
  for (const a of [-0.55, 0, 0.55]) k.seat(Math.sin(a) * 0.85, 0.39, cz - Math.cos(a) * 0.85, -a);
});
def('sofa_sectional', 'Sectional sofa', 'furniture', 'Living', { a: ['Upholstery', DUSTY, 'fabric'], b: ['Cushions', CREAM, 'fabric'], c: ['Legs', DWOOD, 'wood'] }, k => {
  k.b(2.0, 0.22, 0.75, 'a', 0, 0.2, 0, 0, 0.09); k.b(0.75, 0.22, 0.85, 'a', 0.625, 0.2, 0.78, 0, 0.09);
  k.b(2.0, 0.42, 0.2, 'a', 0, 0.42, -0.3, 0, 0.09); k.b(0.2, 0.32, 0.72, 'a', -0.92, 0.37, 0.08, 0, 0.09);
  for (let i = 0; i < 3; i++) k.b(0.56, 0.1, 0.5, 'b', -0.62 + i * 0.6, 0.35, 0.05, 0, 0.05);
  k.b(0.6, 0.1, 0.7, 'b', 0.62, 0.35, 0.72, 0, 0.05);
  for (let i = 0; i < 2; i++) k.m(rbox(0.32, 0.28, 0.1, 0.05), 'b', -0.5 + i * 0.7, 0.55, -0.15, -0.2);
  for (const [x, z] of [[-0.95, -0.33], [0.95, -0.33], [-0.95, 0.33], [0.95, 1.15], [0.28, 1.15]]) k.c(0.035, 0.03, 0.1, 'c', x, 0.05, z);
  k.seat(-0.6, 0.4, 0.05, 0); k.seat(0.05, 0.4, 0.05, 0); k.seat(0.62, 0.4, 0.75, 0);
});
def('armchair', 'Armchair', 'furniture', 'Living', { a: ['Upholstery', MUST, 'fabric'], b: ['Cushion', CREAM, 'fabric'], c: ['Legs', WOOD, 'wood'] }, k => {
  k.b(0.72, 0.22, 0.66, 'a', 0, 0.22, 0, 0, 0.1); k.b(0.72, 0.5, 0.18, 'a', 0, 0.48, -0.26, 0, 0.09);
  for (const s of [-1, 1]) k.p(0.09, 0.42, 'a', s * 0.33, 0.37, 0.02, PI / 2);
  k.b(0.52, 0.1, 0.5, 'b', 0, 0.37, 0.04, 0, 0.05);
  for (const [x, z] of [[-0.28, -0.25], [0.28, -0.25], [-0.28, 0.25], [0.28, 0.25]]) k.c(0.03, 0.022, 0.12, 'c', x, 0.06, z, z > 0 ? 0.15 : -0.15, 0);
  k.seat(0, 0.42, 0.04, 0);
});
def('beanbag', 'Bean bag', 'furniture', 'Living', { a: ['Fabric', TERRA, 'fabric'] }, k => {
  k.s(0.42, 'a', 0, 0.22, 0, 1, 0.55, 1); k.s(0.3, 'a', 0, 0.36, -0.16, 1.1, 0.75, 0.7); k.s(0.08, 'a', 0, 0.54, -0.22, 1.2, 0.6, 1);
  k.seat(0, 0.3, 0.06, 0);
});
def('rocking_chair', 'Rocking chair', 'furniture', 'Living', { a: ['Frame', LWOOD, 'wood'], b: ['Seat pad', SAGE, 'fabric'] }, k => {
  const rock = k.push();
  for (const s of [-1, 1]) k.t(0.9, 0.03, 1.0, 'a', s * 0.26, 0.92, 0, 0, PI / 2, PI * 1.5 - 0.5);
  k.b(0.56, 0.05, 0.5, 'a', 0, 0.36, 0.02, 0, 0.02);
  for (const s of [-1, 1]) { k.c(0.025, 0.025, 0.33, 'a', s * 0.26, 0.2, 0.2); k.c(0.025, 0.025, 0.75, 'a', s * 0.26, 0.6, -0.24, -0.18); k.c(0.022, 0.022, 0.42, 'a', s * 0.26, 0.5, -0.02, PI / 2 - 0.05); }
  for (let i = 0; i < 4; i++) k.c(0.015, 0.015, 0.5, 'a', -0.15 + i * 0.1, 0.65, -0.28, -0.18);
  k.b(0.6, 0.05, 0.07, 'a', 0, 0.94, -0.33, 0, 0.02);
  k.b(0.48, 0.06, 0.44, 'b', 0, 0.41, 0.03, 0, 0.03);
  k.pop(); k.anim((t) => { rock.rotation.x = Math.sin(t * 1.4) * 0.06; });
  k.seat(0, 0.44, 0.03, 0);
});
def('coffee_table', 'Coffee table', 'furniture', 'Living', { a: ['Top', LWOOD, 'wood'], b: ['Legs', CHAR, 'painted'] }, k => {
  k.surf(k.c(0.52, 0.5, 0.06, 'a', 0, 0.33, 0)); k.c(0.42, 0.42, 0.03, 'a', 0, 0.12, 0);
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3; k.c(0.025, 0.035, 0.34, 'b', Math.cos(a) * 0.34, 0.16, Math.sin(a) * 0.34, Math.sin(a) * 0.12, -Math.cos(a) * 0.12); }
}, { surfaceTop: 0.36 });
def('side_table', 'Side table', 'furniture', 'Living', { a: ['Top', CREAM, 'ceramic'], b: ['Stand', WOOD, 'wood'] }, k => {
  k.surf(k.c(0.24, 0.22, 0.05, 'a', 0, 0.5, 0)); k.c(0.035, 0.05, 0.46, 'b', 0, 0.25, 0); k.c(0.16, 0.18, 0.04, 'b', 0, 0.02, 0);
});
def('tv_unit', 'TV unit', 'furniture', 'Living', { a: ['Cabinet', WHITE, 'painted'], b: ['Doors', SAGE, 'painted'], c: ['TV frame', CHAR, 'painted'] }, k => {
  k.surf(k.b(1.5, 0.38, 0.42, 'a', 0, 0.27, 0, 0, 0.05));
  for (let i = 0; i < 3; i++) { k.b(0.44, 0.28, 0.03, 'b', -0.48 + i * 0.48, 0.27, 0.21, 0, 0.02); k.s(0.022, '_gold', -0.48 + i * 0.48 + 0.15, 0.27, 0.235); }
  for (const s of [-1, 1]) k.c(0.025, 0.02, 0.08, '_dark', s * 0.65, 0.04, 0);
  k.b(1.15, 0.66, 0.06, 'c', 0, 0.82, -0.05, 0, 0.03); k.m(rbox(1.07, 0.58, 0.02, 0.01), '_screen', 0, 0.82, -0.015);
  k.b(0.28, 0.04, 0.16, 'c', 0, 0.48, -0.05, 0, 0.02); k.c(0.03, 0.03, 0.1, 'c', 0, 0.52, -0.05);
});
def('bookshelf', 'Bookshelf', 'furniture', 'Living', { a: ['Frame', WOOD, 'wood'], b: ['Books A', TERRA, 'painted'], c: ['Books B', DUSTY, 'painted'] }, k => {
  const W = 1.0, H = 1.6, D = 0.32;
  for (const s of [-1, 1]) k.b(0.05, H, D, 'a', s * W / 2, H / 2, 0, 0, 0.015);
  k.b(W, 0.05, D, 'a', 0, H, 0, 0, 0.015); k.b(W, 0.04, D, 'a', 0, 0.04, 0, 0, 0.015); k.b(W, H, 0.02, 'a', 0, H / 2, -D / 2 + 0.01, 0, 0.005);
  const r = mulberry(8), slots = ['b', 'c', '_cream', '_yellow', 'b', '_green'];
  for (let sh = 0; sh < 4; sh++) {
    const y = 0.06 + sh * 0.4; if (sh) k.surf(k.b(W - 0.04, 0.035, D - 0.02, 'a', 0, y, 0, 0, 0.01));
    let x = -W / 2 + 0.06; while (x < W / 2 - 0.12) { const w = 0.04 + r() * 0.04, h = 0.2 + r() * 0.12; if (r() < 0.12) { x += 0.08; continue; } k.b(w, h, 0.2, slots[Math.floor(r() * slots.length)], x + w / 2, y + 0.02 + h / 2, 0, 0, 0.01); x += w + 0.01; }
  }
});
def('floor_lamp', 'Floor lamp', 'furniture', 'Living', { a: ['Shade', CREAM, 'fabric'], b: ['Stand', CHAR, 'metal'] }, k => {
  k.c(0.17, 0.19, 0.04, 'b', 0, 0.02, 0); k.c(0.018, 0.018, 1.25, 'b', 0, 0.64, 0);
  k.m(latheG('shade1', [[0.13, 0.0], [0.2, -0.3], [0.21, -0.31]], 24), 'a', 0, 1.52, 0).material.side = THREE.DoubleSide;
  k.s(0.06, '_glow', 0, 1.3, 0); k.light(0, 1.3, 0);
}, { light: true });
def('rug', 'Rug', 'furniture', 'Living', { a: ['Rug', SANDC, 'fabric', 'stripes', TERRA] }, k => {
  const m = k.m(G('rug', () => { const g = new THREE.CylinderGeometry(1, 1, 0.025, 48); g.scale(1.1, 1, 0.75); return g; }), 'a', 0, 0.013, 0); m.castShadow = false; k.surf(m);
}, { flat: true });
def('rug_rect', 'Rectangle rug', 'furniture', 'Living', { a: ['Rug', CREAM, 'fabric', 'geometric', SAGE] }, k => { const m = k.surf(k.b(1.8, 0.025, 1.2, 'a', 0, 0.013, 0, 0, 0.01)); m.castShadow = false; }, { flat: true });
def('cushion', 'Cushion', 'furniture', 'Living', { a: ['Cover', MUST, 'fabric', 'dots', CREAM] }, k => { k.m(rbox(0.34, 0.12, 0.34, 0.06), 'a', 0, 0.06, 0, 0, 0.3); k.s(0.03, 'a', 0, 0.12, 0, 1, 0.4, 1); }, { small: true });
def('painting', 'Framed painting', 'furniture', 'Living', { a: ['Frame', WOOD, 'wood'], b: ['Canvas', CREAM, 'painted', 'abstract', TURQ] }, k => {
  k.push(0, 0, 0, 0); const g = k.push(0, 0.45, 0); g.rotation.x = -0.16;
  k.b(0.7, 0.9, 0.05, 'a', 0, 0, 0, 0, 0.02); k.b(0.6, 0.8, 0.02, 'b', 0, 0, 0.025, 0, 0.005); k.pop();
  k.c(0.015, 0.015, 0.9, 'a', 0, 0.42, -0.16, 0.35); k.pop();
});
def('indoor_plant', 'Indoor plant', 'furniture', 'Living', { a: ['Pot', TERRA, 'ceramic'], b: ['Leaves', FOREST, 'painted'] }, k => {
  k.m(latheG('pot1', [[0, 0], [0.15, 0], [0.19, 0.3], [0.21, 0.32], [0.2, 0.34], [0, 0.34]]), 'a', 0, 0, 0); k.c(0.18, 0.18, 0.02, '_soil', 0, 0.32, 0);
  for (let i = 0; i < 7; i++) { const a = i * TAU / 7, l = 0.32 + (i % 3) * 0.08; const m = k.s(0.11, 'b', Math.cos(a) * 0.12, 0.42 + l * 0.6, Math.sin(a) * 0.12, 0.5, 1.6 * l / 0.35, 0.16); m.rotation.set(Math.sin(a) * 0.5, -a, -Math.cos(a) * 0.5); }
});
def('clock', 'Standing clock', 'furniture', 'Living', { a: ['Case', DWOOD, 'wood'], b: ['Face', CREAM, 'ceramic'] }, k => {
  k.b(0.42, 1.5, 0.28, 'a', 0, 0.75, 0, 0, 0.06); k.c(0.2, 0.2, 0.04, 'a', 0, 1.42, 0.13, PI / 2); k.c(0.16, 0.16, 0.03, 'b', 0, 1.42, 0.155, PI / 2);
  k.b(0.26, 0.6, 0.02, '_glass', 0, 0.75, 0.145, 0, 0.01);
  const pend = k.push(0, 1.12, 0.12); k.c(0.008, 0.008, 0.45, '_gold', 0, -0.22, 0); k.c(0.06, 0.06, 0.02, '_gold', 0, -0.45, 0, PI / 2); k.pop();
  const h1 = k.push(0, 1.42, 0.175); k.b(0.014, 0.09, 0.01, '_dark', 0, 0.04, 0, 0, 0.004); k.pop();
  const h2 = k.push(0, 1.42, 0.18); k.b(0.01, 0.13, 0.01, '_dark', 0, 0.06, 0, 0, 0.004); k.pop();
  k.anim(t => { pend.rotation.z = Math.sin(t * 3) * 0.25; const d = new Date(); h2.rotation.z = -(d.getMinutes() / 60) * TAU; h1.rotation.z = -((d.getHours() % 12) / 12 + d.getMinutes() / 720) * TAU; });
});
def('speaker', 'Speaker', 'furniture', 'Living', { a: ['Cabinet', WOOD, 'wood'], b: ['Grille', CHAR, 'fabric'] }, k => {
  k.b(0.32, 0.9, 0.3, 'a', 0, 0.45, 0, 0, 0.05); k.b(0.27, 0.82, 0.02, 'b', 0, 0.46, 0.15, 0, 0.01);
  const cone = k.c(0.1, 0.1, 0.02, '_dark', 0, 0.3, 0.165, PI / 2); k.c(0.06, 0.06, 0.02, '_dark', 0, 0.66, 0.165, PI / 2);
  k.anim(t => { cone.scale.y = 1 + Math.max(0, Math.sin(t * 9)) * 0.6; }, true);
});

/* ---------- BEDROOM ---------- */
function bed(k, w, l, h = 0.3) {
  k.b(w + 0.1, 0.16, l + 0.1, 'a', 0, 0.15, 0, 0, 0.04); legs4(k, 'a', w, l, 0.1, 0.04);
  k.b(w + 0.12, 0.62, 0.1, 'a', 0, 0.4, -l / 2 - 0.02, 0, 0.05);
  k.surf(k.b(w, 0.16, l, '_white', 0, 0.3, 0, 0, 0.07));
  k.b(w + 0.04, 0.08, l * 0.62, 'b', 0, 0.39, l * 0.19, 0, 0.04); k.b(w + 0.06, 0.2, 0.06, 'b', 0, 0.3, l / 2 - 0.13, 0, 0.03);
  const np = w > 1 ? 2 : 1; for (let i = 0; i < np; i++) k.m(rbox(np === 2 ? w / 2 - 0.08 : w - 0.14, 0.11, 0.3, 0.05), 'c', np === 2 ? (i ? 1 : -1) * w / 4 : 0, 0.43, -l / 2 + 0.25, -0.12);
}
def('bed_single', 'Single bed', 'furniture', 'Bedroom', { a: ['Frame', LWOOD, 'wood'], b: ['Blanket', SAGE, 'fabric', 'checks', CREAM], c: ['Pillow', CREAM, 'fabric'] }, k => { bed(k, 0.9, 1.8); k.seat(0, 0.47, -0.1, 0, 'lie'); });
def('bed_double', 'Double bed', 'furniture', 'Bedroom', { a: ['Frame', WOOD, 'wood'], b: ['Blanket', DUSTY, 'fabric'], c: ['Pillows', CREAM, 'fabric'] }, k => { bed(k, 1.5, 1.95); k.seat(-0.35, 0.47, -0.1, 0, 'lie'); k.seat(0.35, 0.47, -0.1, 0, 'lie'); });
def('bunk_bed', 'Bunk bed', 'furniture', 'Bedroom', { a: ['Frame', DUSTY, 'painted'], b: ['Blankets', MUST, 'fabric'], c: ['Ladder', LWOOD, 'wood'] }, k => {
  const w = 0.9, l = 1.8;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.b(0.07, 1.7, 0.07, 'a', x * w / 2, 0.85, z * l / 2, 0, 0.03);
  for (const y of [0.25, 1.05]) { k.b(w + 0.04, 0.08, l + 0.04, 'a', 0, y, 0, 0, 0.03); k.surf(k.b(w - 0.04, 0.12, l - 0.06, '_white', 0, y + 0.1, 0, 0, 0.05)); k.b(w, 0.06, l * 0.6, 'b', 0, y + 0.18, l * 0.18, 0, 0.03); k.b(w - 0.2, 0.08, 0.26, '_cream', 0, y + 0.2, -l / 2 + 0.22, 0, 0.04); }
  k.b(0.05, 0.22, l * 0.7, 'a', -w / 2, 1.3, -0.1, 0, 0.02);
  for (const s of [0, 1]) k.c(0.02, 0.02, 1.4, 'c', w / 2 + 0.04, 0.7, l / 2 - 0.15 - s * 0.32);
  for (let i = 0; i < 5; i++) k.c(0.018, 0.018, 0.32, 'c', w / 2 + 0.04, 0.2 + i * 0.25, l / 2 - 0.31, PI / 2);
  k.seat(0, 0.44, -0.1, 0, 'lie');
});
def('bedside_table', 'Bedside table', 'furniture', 'Bedroom', { a: ['Body', WHITE, 'painted'], b: ['Drawer', SAGE, 'painted'] }, k => {
  k.surf(k.b(0.42, 0.44, 0.38, 'a', 0, 0.3, 0, 0, 0.05)); k.b(0.36, 0.15, 0.02, 'b', 0, 0.38, 0.19, 0, 0.02); k.b(0.36, 0.15, 0.02, 'b', 0, 0.2, 0.19, 0, 0.02);
  k.s(0.022, '_gold', 0, 0.38, 0.21); k.s(0.022, '_gold', 0, 0.2, 0.21); legs4(k, 'a', 0.32, 0.28, 0.08, 0.02);
});
def('wardrobe', 'Wardrobe', 'furniture', 'Bedroom', { a: ['Body', LWOOD, 'wood'], b: ['Doors', CREAM, 'painted'], c: ['Handles', MUST, 'metal'] }, k => {
  k.b(1.1, 1.75, 0.55, 'a', 0, 0.95, 0, 0, 0.06); for (const s of [-1, 1]) { k.b(0.5, 1.58, 0.03, 'b', s * 0.265, 0.97, 0.28, 0, 0.03); k.c(0.015, 0.015, 0.2, 'c', s * 0.05, 1.0, 0.31); }
  k.b(1.16, 0.06, 0.6, 'a', 0, 1.85, 0, 0, 0.03); legs4(k, 'a', 0.95, 0.4, 0.1, 0.03);
});
def('dressing_table', 'Dressing table', 'furniture', 'Bedroom', { a: ['Table', WHITE, 'painted'], b: ['Mirror frame', MUST, 'painted'], c: ['Stool', TERRA, 'fabric'] }, k => {
  k.surf(k.b(1.0, 0.06, 0.45, 'a', 0, 0.72, 0, 0, 0.02)); k.b(0.3, 0.28, 0.42, 'a', -0.33, 0.55, 0, 0, 0.03); k.b(0.3, 0.28, 0.42, 'a', 0.33, 0.55, 0, 0, 0.03);
  legs4(k, 'a', 0.9, 0.36, 0.42, 0.025);
  k.m(G('mirO', () => { const g = new THREE.CylinderGeometry(0.3, 0.3, 0.04, 32); g.scale(1, 1, 1.35); g.rotateX(PI / 2); return g; }), 'b', 0, 1.18, -0.16);
  k.m(G('mirI', () => { const g = new THREE.CylinderGeometry(0.26, 0.26, 0.02, 32); g.scale(1, 1, 1.35); g.rotateX(PI / 2); return g; }), '_metal', 0, 1.18, -0.135);
  k.c(0.17, 0.15, 0.1, 'c', 0, 0.42, 0.45); k.c(0.025, 0.025, 0.38, 'a', 0, 0.19, 0.45);
  k.s(0.04, '_pink', -0.3, 0.78, 0.05); k.c(0.03, 0.03, 0.08, '_blue', 0.25, 0.79, 0.02);
});
def('mirror', 'Standing mirror', 'furniture', 'Bedroom', { a: ['Frame', WOOD, 'wood'] }, k => {
  const g = k.push(0, 0.85, 0); g.rotation.x = -0.1;
  k.m(G('stmO', () => { const g = new THREE.CylinderGeometry(0.32, 0.32, 0.05, 32); g.scale(1, 1, 2.4); g.rotateX(PI / 2); return g; }), 'a', 0, 0, 0);
  k.m(G('stmI', () => { const g = new THREE.CylinderGeometry(0.28, 0.28, 0.02, 32); g.scale(1, 1, 2.4); g.rotateX(PI / 2); return g; }), '_metal', 0, 0, 0.025);
  k.pop(); for (const s of [-1, 1]) k.c(0.025, 0.03, 0.5, 'a', s * 0.22, 0.12, -0.12, 0.6, 0);
});
def('night_lamp', 'Night lamp', 'furniture', 'Bedroom', { a: ['Shade', MUST, 'ceramic'], b: ['Base', CREAM, 'ceramic'] }, k => {
  k.m(latheG('nlb', [[0, 0], [0.09, 0], [0.11, 0.08], [0.06, 0.18], [0.025, 0.22], [0, 0.22]]), 'b', 0, 0, 0);
  k.s(0.15, 'a', 0, 0.32, 0, 1, 0.8, 1); k.s(0.05, '_glow', 0, 0.26, 0); k.light(0, 0.3, 0);
}, { light: true, small: true });
def('curtains', 'Curtains', 'furniture', 'Bedroom', { a: ['Fabric', TURQ, 'fabric'], b: ['Rod', WOOD, 'wood'] }, k => {
  k.c(0.022, 0.022, 1.6, 'b', 0, 1.7, 0, 0, PI / 2); for (const s of [-1, 1]) k.s(0.04, 'b', s * 0.82, 1.7, 0);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.c(0.055, 0.075, 1.62, 'a', s * (0.68 - i * 0.1), 0.86, (i % 2) * 0.04);
  for (const s of [-1, 1]) k.c(0.15, 0.15, 0.04, 'b', s * 0.62, 0.9, 0.02, PI / 2, 0, 10);
}, { flatShadow: true });
def('pillows', 'Pillow stack', 'furniture', 'Bedroom', { a: ['Pillow A', CREAM, 'fabric'], b: ['Pillow B', SAGE, 'fabric', 'stripes', CREAM] }, k => { k.b(0.5, 0.12, 0.34, 'a', 0, 0.06, 0, 0, 0.06); k.m(rbox(0.46, 0.12, 0.32, 0.06), 'b', 0.02, 0.17, 0, 0, 0.2); k.m(rbox(0.36, 0.1, 0.36, 0.05), 'a', -0.02, 0.27, 0.02, 0, -0.3); }, { small: true });
def('blanket', 'Folded blanket', 'furniture', 'Bedroom', { a: ['Blanket', TERRA, 'fabric', 'checks', CREAM] }, k => { for (let i = 0; i < 3; i++) k.b(0.5, 0.06, 0.36, 'a', 0, 0.03 + i * 0.06, 0, i * 0.04, 0.03); }, { small: true });

/* ---------- KITCHEN ---------- */
def('fridge', 'Refrigerator', 'furniture', 'Kitchen', { a: ['Body', '#dfe7e1', 'ceramic'], b: ['Handles', CHAR, 'metal'] }, k => {
  k.b(0.7, 1.7, 0.66, 'a', 0, 0.86, 0, 0, 0.1); k.b(0.64, 0.02, 0.02, '_dark', 0, 1.18, 0.33, 0, 0.005);
  k.b(0.04, 0.24, 0.05, 'b', -0.24, 1.42, 0.36, 0, 0.02); k.b(0.04, 0.5, 0.05, 'b', -0.24, 0.78, 0.36, 0, 0.02);
  for (const s of [-1, 1]) k.c(0.03, 0.03, 0.04, '_dark', s * 0.26, 0.02, 0.2); k.s(0.04, '_yellow', 0.15, 1.5, 0.34, 1, 1, 0.3); k.s(0.035, '_red', 0.05, 1.42, 0.34, 1, 1, 0.3);
});
def('stove', 'Cooking stove', 'furniture', 'Kitchen', { a: ['Body', CREAM, 'ceramic'], b: ['Knobs', CHAR, 'metal'] }, k => {
  k.b(0.7, 0.86, 0.6, 'a', 0, 0.44, 0, 0, 0.06); k.b(0.72, 0.03, 0.62, '_dark', 0, 0.88, 0, 0, 0.01);
  for (const [x, z] of [[-0.17, -0.13], [0.17, -0.13], [-0.17, 0.14], [0.17, 0.14]]) { k.c(0.1, 0.1, 0.02, '_black', x, 0.9, z); k.t(0.07, 0.012, TAU, '_metal', x, 0.91, z, PI / 2); }
  k.b(0.56, 0.36, 0.02, '_dark', 0, 0.42, 0.3, 0, 0.03); k.b(0.4, 0.2, 0.02, '_glass', 0, 0.44, 0.315, 0, 0.02); k.c(0.012, 0.012, 0.44, 'b', 0, 0.66, 0.34, 0, PI / 2);
  for (let i = 0; i < 4; i++) k.c(0.03, 0.03, 0.04, 'b', -0.24 + i * 0.16, 0.76, 0.31, PI / 2);
  const pan = k.push(0.17, 0.92, 0.14); k.c(0.11, 0.09, 0.07, '_metal', 0, 0.035, 0); k.c(0.012, 0.012, 0.18, '_dark', 0.18, 0.06, 0, 0, PI / 2); k.pop();
});
def('counter', 'Kitchen counter', 'furniture', 'Kitchen', { a: ['Cabinets', SAGE, 'painted'], b: ['Worktop', WHITE, 'stone'], c: ['Handles', MUST, 'metal'] }, k => {
  k.b(1.4, 0.8, 0.58, 'a', 0, 0.42, 0, 0, 0.04); k.surf(k.b(1.46, 0.06, 0.64, 'b', 0, 0.85, 0, 0, 0.02));
  for (let i = 0; i < 3; i++) { k.b(0.43, 0.68, 0.02, 'a', -0.46 + i * 0.46, 0.42, 0.29, 0, 0.02); k.b(0.14, 0.025, 0.03, 'c', -0.46 + i * 0.46, 0.68, 0.31, 0, 0.01); }
  k.b(0.46, 0.04, 0.36, '_metal', 0.4, 0.865, 0, 0, 0.03); k.c(0.015, 0.015, 0.22, '_metal', 0.4, 0.98, -0.2); k.c(0.012, 0.012, 0.14, '_metal', 0.4, 1.08, -0.14, PI / 2);
  k.b(0.06, 0.04, 0.64, '_dark', 0, 0.04, 0.0, 0, 0.01);
});
def('kitchen_island', 'Kitchen island', 'furniture', 'Kitchen', { a: ['Base', DUSTY, 'painted'], b: ['Top', LWOOD, 'wood'], c: ['Stools', MUST, 'leather'] }, k => {
  k.b(1.5, 0.8, 0.7, 'a', 0, 0.42, 0, 0, 0.05); k.surf(k.b(1.7, 0.07, 0.95, 'b', 0, 0.86, 0.1, 0, 0.03));
  for (const x of [-0.45, 0.45]) { k.c(0.16, 0.15, 0.08, 'c', x, 0.62, 0.72); k.c(0.02, 0.02, 0.58, '_metal', x, 0.3, 0.72); k.t(0.12, 0.012, TAU, '_metal', x, 0.22, 0.72, PI / 2); k.c(0.13, 0.14, 0.02, '_metal', x, 0.01, 0.72); }
  k.seat(-0.45, 0.66, 0.72, PI); k.seat(0.45, 0.66, 0.72, PI);
});
def('dining_table', 'Dining table', 'furniture', 'Kitchen', { a: ['Top', WOOD, 'wood'], b: ['Legs', DWOOD, 'wood'] }, k => {
  k.surf(k.b(1.5, 0.07, 0.9, 'a', 0, 0.72, 0, 0, 0.03)); for (const [x, z] of [[-0.64, -0.36], [0.64, -0.36], [-0.64, 0.36], [0.64, 0.36]]) k.c(0.04, 0.03, 0.7, 'b', x, 0.35, z);
  k.b(1.3, 0.08, 0.7, 'b', 0, 0.64, 0, 0, 0.02);
});
def('dining_chair', 'Dining chair', 'furniture', 'Kitchen', { a: ['Frame', LWOOD, 'wood'], b: ['Seat', TERRA, 'fabric'] }, k => {
  legs4(k, 'a', 0.36, 0.36, 0.42, 0.025); k.b(0.44, 0.05, 0.44, 'a', 0, 0.43, 0, 0, 0.02); k.b(0.38, 0.05, 0.38, 'b', 0, 0.47, 0.01, 0, 0.025);
  for (const s of [-1, 1]) k.c(0.022, 0.022, 0.5, 'a', s * 0.18, 0.7, -0.19); for (let i = 0; i < 3; i++) k.c(0.012, 0.012, 0.34, 'a', -0.08 + i * 0.08, 0.68, -0.19);
  k.b(0.44, 0.08, 0.04, 'a', 0, 0.94, -0.19, 0, 0.02);
  k.seat(0, 0.5, 0.02, 0);
});
def('cabinet', 'Kitchen hutch', 'furniture', 'Kitchen', { a: ['Body', CREAM, 'painted'], b: ['Trim', TERRA, 'painted'] }, k => {
  k.b(1.0, 0.8, 0.5, 'a', 0, 0.42, 0, 0, 0.04); k.surf(k.b(1.05, 0.05, 0.54, 'b', 0, 0.84, 0, 0, 0.02)); k.b(0.95, 0.9, 0.3, 'a', 0, 1.32, -0.1, 0, 0.04); k.b(1.0, 0.06, 0.34, 'b', 0, 1.79, -0.1, 0, 0.02);
  for (const s of [-1, 1]) { k.b(0.44, 0.66, 0.02, 'b', s * 0.24, 0.42, 0.25, 0, 0.02); k.b(0.4, 0.78, 0.02, '_glass', s * 0.22, 1.32, 0.06, 0, 0.02); }
  for (let i = 0; i < 4; i++) { k.c(0.08, 0.08, 0.01, '_white', -0.3 + i * 0.2, 1.2, -0.02, PI / 2 - 0.2); k.c(0.05, 0.04, 0.08, '_blue', -0.3 + i * 0.2, 1.52, -0.08); }
});
def('coffee_machine', 'Coffee machine', 'furniture', 'Kitchen', { a: ['Body', CHAR, 'metal'], b: ['Accent', MUST, 'painted'] }, k => {
  k.b(0.24, 0.34, 0.24, 'a', 0, 0.17, 0, 0, 0.05); k.b(0.2, 0.06, 0.12, 'b', 0, 0.27, 0.14, 0, 0.02); k.c(0.025, 0.02, 0.04, '_metal', 0, 0.22, 0.16);
  k.m(latheG('mug', [[0, 0], [0.04, 0], [0.045, 0.08], [0, 0.08]]), '_white', 0, 0.03, 0.15); k.t(0.022, 0.007, TAU, '_white', 0.045, 0.07, 0.15); k.b(0.2, 0.02, 0.1, '_dark', 0, 0.01, 0.14, 0, 0.005);
}, { small: true });
def('toaster', 'Toaster', 'furniture', 'Kitchen', { a: ['Body', TURQ, 'ceramic'] }, k => {
  k.b(0.3, 0.2, 0.18, 'a', 0, 0.1, 0, 0, 0.06); for (const s of [-1, 1]) k.b(0.2, 0.01, 0.025, '_dark', 0, 0.2, s * 0.04, 0, 0.004);
  const toast = []; for (const s of [-1, 1]) toast.push(k.b(0.16, 0.13, 0.02, '_orange', 0, 0.18, s * 0.04, 0, 0.02));
  k.b(0.03, 0.06, 0.02, '_dark', 0.17, 0.12, 0, 0, 0.01);
  k.anim(t => { const ph = (t % 6); const up = ph > 5 ? Math.sin((ph - 5) * PI) * 0.08 : 0; for (const m of toast) m.position.y = 0.18 + up; }, true);
}, { small: true });
def('fruit_basket', 'Fruit basket', 'furniture', 'Kitchen', { a: ['Basket', LWOOD, 'rattan'] }, k => {
  k.m(latheG('bowl', [[0, 0], [0.12, 0], [0.2, 0.1], [0.21, 0.12], [0.19, 0.12], [0.11, 0.025], [0, 0.025]]), 'a', 0, 0, 0);
  const f = [['_orange', -0.06, 0.03], ['_red', 0.07, 0.02], ['_green', 0.0, -0.07], ['_orange', 0.04, 0.09]]; for (const [m, x, z] of f) k.s(0.06, m, x, 0.1, z);
  const b = k.p(0.025, 0.14, '_yellow', -0.02, 0.15, 0.0, 0, PI / 2 - 0.3); b.rotation.y = 0.6;
}, { small: true });
def('plates_cups', 'Plates & cups', 'furniture', 'Kitchen', { a: ['Ceramic', WHITE, 'ceramic'], b: ['Accent', DUSTY, 'ceramic'] }, k => {
  for (let i = 0; i < 4; i++) k.m(latheG('plate', [[0, 0], [0.09, 0], [0.13, 0.02], [0.13, 0.025], [0, 0.012]]), i % 2 ? 'b' : 'a', -0.08, i * 0.022, 0);
  for (const [x, z] of [[0.1, -0.05], [0.13, 0.08]]) { k.m(latheG('cup', [[0, 0], [0.04, 0], [0.05, 0.09], [0.045, 0.09], [0, 0.01]]), 'b', x, 0, z); k.t(0.025, 0.007, TAU, 'b', x + 0.05, 0.05, z); }
}, { small: true });

/* ---------- BATHROOM ---------- */
def('bathtub', 'Bathtub', 'furniture', 'Bathroom', { a: ['Tub', WHITE, 'ceramic'], b: ['Feet', MUST, 'metal'] }, k => {
  const outer = G('tubO', () => { const g = new THREE.CapsuleGeometry(0.36, 0.9, 6, 20); g.rotateZ(PI / 2); g.scale(1, 0.7, 1); return g; });
  const tub = k.m(outer, 'a', 0, 0.36, 0); tub.scale.set(1, 1, 1);
  k.m(G('tubW', () => { const g = new THREE.CapsuleGeometry(0.3, 0.84, 4, 20); g.rotateZ(PI / 2); g.scale(1, 0.05, 1); return g; }), '_water', 0, 0.52, 0);
  k.m(G('tubT', () => { const g = new THREE.CapsuleGeometry(0.36, 0.9, 4, 20); g.rotateZ(PI / 2); g.scale(1, 0.04, 1); return g; }), 'a', 0, 0.55, 0);
  for (const [x, z] of [[-0.48, -0.2], [0.48, -0.2], [-0.48, 0.2], [0.48, 0.2]]) k.s(0.06, 'b', x, 0.07, z, 1, 1.4, 1);
  k.c(0.02, 0.02, 0.22, '_metal', -0.7, 0.62, 0); k.c(0.015, 0.015, 0.12, '_metal', -0.65, 0.72, 0, 0, PI / 2);
  for (let i = 0; i < 4; i++) k.s(0.05 + i * 0.01, '_white', -0.15 + i * 0.12, 0.56, (i % 2) * 0.08 - 0.04);
});
def('shower', 'Shower', 'furniture', 'Bathroom', { a: ['Tray', WHITE, 'ceramic'], b: ['Fittings', CHAR, 'metal'] }, k => {
  k.b(0.9, 0.08, 0.9, 'a', 0, 0.04, 0, 0, 0.03); k.b(0.9, 1.9, 0.03, '_glass', 0, 1.0, 0.44, 0, 0.01); k.b(0.03, 1.9, 0.9, '_glass', 0.44, 1.0, 0, 0, 0.01);
  k.b(0.9, 1.9, 0.05, '_white', 0, 1.0, -0.44, 0, 0.01); k.b(0.05, 1.9, 0.9, '_white', -0.44, 1.0, 0, 0, 0.01);
  k.c(0.015, 0.015, 1.7, 'b', -0.38, 1.0, -0.38); k.c(0.012, 0.012, 0.3, 'b', -0.25, 1.85, -0.25, PI / 2, 0); const head = k.c(0.09, 0.06, 0.03, 'b', -0.12, 1.83, -0.12);
  const drops = []; for (let i = 0; i < 10; i++) drops.push(k.c(0.006, 0.006, 0.12, '_water', -0.12 + rand(-0.05, 0.05), 1.0, -0.12 + rand(-0.05, 0.05)));
  k.anim(t => { drops.forEach((d, i) => { d.position.y = 1.8 - ((t * 2.5 + i * 0.17) % 1.7); }); }, true);
});
def('washbasin', 'Washbasin', 'furniture', 'Bathroom', { a: ['Basin', WHITE, 'ceramic'], b: ['Tap', MUST, 'metal'] }, k => {
  k.m(latheG('ped', [[0, 0], [0.16, 0], [0.12, 0.05], [0.08, 0.6], [0.1, 0.68], [0, 0.68]]), 'a', 0, 0, 0);
  k.m(latheG('bas', [[0, 0], [0.18, 0.02], [0.28, 0.14], [0.29, 0.16], [0.26, 0.16], [0.17, 0.06], [0, 0.05]]), 'a', 0, 0.68, 0);
  k.c(0.018, 0.018, 0.18, 'b', 0, 0.9, -0.2); k.c(0.014, 0.014, 0.12, 'b', 0, 0.98, -0.15, PI / 2); k.s(0.025, 'b', -0.08, 0.86, -0.22);
  k.b(0.5, 0.65, 0.03, '_metal', 0, 1.42, -0.28, 0, 0.1);
});
def('toilet', 'Toilet', 'furniture', 'Bathroom', { a: ['Ceramic', WHITE, 'ceramic'], b: ['Seat', LWOOD, 'wood'] }, k => {
  k.m(latheG('tbase', [[0, 0], [0.13, 0], [0.11, 0.2], [0.2, 0.38], [0, 0.38]]), 'a', 0, 0, 0.06);
  k.t(0.16, 0.035, TAU, 'b', 0, 0.4, 0.07, PI / 2); k.b(0.4, 0.42, 0.18, 'a', 0, 0.58, -0.2, 0, 0.06); k.b(0.42, 0.04, 0.2, 'a', 0, 0.8, -0.2, 0, 0.02); k.c(0.03, 0.03, 0.02, '_metal', 0.1, 0.83, -0.2);
});
def('towel_rack', 'Towel rack', 'furniture', 'Bathroom', { a: ['Towels', TURQ, 'fabric', 'stripes', CREAM], b: ['Rack', WOOD, 'wood'] }, k => {
  for (const s of [-1, 1]) { k.c(0.022, 0.022, 1.0, 'b', s * 0.32, 0.5, 0); k.b(0.06, 0.03, 0.3, 'b', s * 0.32, 0.015, 0, 0, 0.01); }
  for (const y of [0.55, 0.9]) k.c(0.015, 0.015, 0.64, 'b', 0, y, 0, 0, PI / 2);
  k.b(0.5, 0.5, 0.05, 'a', 0, 0.68, 0.02, 0, 0.02); k.b(0.4, 0.3, 0.04, '_cream', 0, 0.78, -0.04, 0, 0.02);
});
def('bath_storage', 'Bathroom shelf', 'furniture', 'Bathroom', { a: ['Shelf', WHITE, 'painted'], b: ['Baskets', LWOOD, 'rattan'] }, k => {
  for (const s of [-1, 1]) k.b(0.04, 1.2, 0.3, 'a', s * 0.3, 0.6, 0, 0, 0.015);
  for (let i = 0; i < 4; i++) k.surf(k.b(0.6, 0.03, 0.3, 'a', 0, 0.05 + i * 0.36, 0, 0, 0.01));
  for (const x of [-0.13, 0.13]) k.b(0.22, 0.2, 0.24, 'b', x, 0.17, 0, 0, 0.03);
  k.c(0.04, 0.04, 0.14, '_turq' in SH ? '_turq' : '_blue', -0.15, 0.5, 0); k.c(0.045, 0.04, 0.12, '_cream', 0.0, 0.49, 0); k.c(0.035, 0.035, 0.16, '_green', 0.15, 0.51, 0);
  k.b(0.36, 0.08, 0.2, '_white', 0, 0.82, 0, 0, 0.03); k.b(0.36, 0.08, 0.2, '_blue', 0, 0.9, 0, 0, 0.03);
});

/* ---------- STUDY & PLAY ---------- */
def('computer_desk', 'Computer desk', 'furniture', 'Study & Play', { a: ['Desk', WHITE, 'painted'], b: ['Tech', CHAR, 'metal'], c: ['Accent', TURQ, 'painted'] }, k => {
  k.surf(k.b(1.3, 0.05, 0.6, 'a', 0, 0.74, 0, 0, 0.02)); for (const s of [-1, 1]) k.b(0.05, 0.72, 0.56, 'a', s * 0.62, 0.36, 0, 0, 0.02);
  k.b(0.62, 0.38, 0.03, 'b', 0, 1.1, -0.15, 0, 0.03); k.b(0.58, 0.33, 0.01, '_screen', 0, 1.1, -0.13, 0, 0.01); k.c(0.02, 0.025, 0.14, 'b', 0, 0.84, -0.17); k.b(0.18, 0.02, 0.12, 'b', 0, 0.77, -0.17, 0, 0.01);
  k.b(0.42, 0.02, 0.13, 'b', 0, 0.775, 0.1, 0, 0.01); k.b(0.07, 0.02, 0.1, 'b', 0.33, 0.775, 0.12, 0, 0.02);
  k.b(0.2, 0.42, 0.4, 'b', 0.45, 0.24, 0, 0, 0.03); k.b(0.02, 0.3, 0.02, 'c', 0.45, 0.3, 0.205, 0, 0.005);
});
def('gaming_chair', 'Gaming chair', 'furniture', 'Study & Play', { a: ['Body', CHAR, 'leather'], b: ['Accents', TURQ, 'leather'] }, k => {
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5; k.b(0.3, 0.03, 0.05, '_dark', Math.cos(a) * 0.15, 0.06, Math.sin(a) * 0.15, -a, 0.01); k.s(0.035, '_black', Math.cos(a) * 0.3, 0.035, Math.sin(a) * 0.3); }
  k.c(0.035, 0.035, 0.32, '_metal', 0, 0.24, 0); k.b(0.5, 0.1, 0.5, 'a', 0, 0.45, 0, 0, 0.05); k.b(0.38, 0.03, 0.44, 'b', 0, 0.5, 0, 0, 0.015);
  const back = k.push(0, 0.5, -0.22); back.rotation.x = -0.12; k.b(0.48, 0.85, 0.1, 'a', 0, 0.45, 0, 0, 0.06); k.b(0.08, 0.7, 0.02, 'b', -0.14, 0.42, 0.05, 0, 0.01); k.b(0.08, 0.7, 0.02, 'b', 0.14, 0.42, 0.05, 0, 0.01); k.b(0.22, 0.1, 0.08, 'b', 0, 0.85, 0.07, 0, 0.04); k.pop();
  for (const s of [-1, 1]) { k.b(0.06, 0.04, 0.32, 'a', s * 0.27, 0.66, 0.02, 0, 0.02); k.c(0.02, 0.02, 0.18, 'a', s * 0.27, 0.56, 0.02); }
  k.seat(0, 0.52, 0.02, 0);
});
def('study_desk', 'Study desk', 'furniture', 'Study & Play', { a: ['Desk', LWOOD, 'wood'], b: ['Drawers', SAGE, 'painted'], c: ['Lamp', MUST, 'metal'] }, k => {
  k.surf(k.b(1.2, 0.05, 0.6, 'a', 0, 0.74, 0, 0, 0.02)); k.b(0.4, 0.68, 0.56, 'b', 0.38, 0.36, 0, 0, 0.03);
  for (let i = 0; i < 3; i++) { k.b(0.36, 0.18, 0.02, 'b', 0.38, 0.16 + i * 0.22, 0.285, 0, 0.02); k.s(0.018, '_gold', 0.38, 0.17 + i * 0.22, 0.3); }
  k.c(0.03, 0.03, 0.72, 'a', -0.55, 0.36, -0.25); k.c(0.03, 0.03, 0.72, 'a', -0.55, 0.36, 0.25);
  k.c(0.07, 0.08, 0.02, 'c', -0.42, 0.77, -0.15); k.c(0.012, 0.012, 0.36, 'c', -0.42, 0.94, -0.15, 0, 0.3); k.n(0.09, 0.12, 'c', -0.36, 1.08, -0.15, 18, 0, 2.3); k.light(-0.32, 1.02, -0.13);
  k.b(0.3, 0.04, 0.22, '_cream', -0.05, 0.78, 0.05, 0.2, 0.01); k.b(0.18, 0.03, 0.24, '_blue', 0.12, 0.79, -0.12, -0.1, 0.01);
}, { light: true });
def('monitor', 'Monitor', 'furniture', 'Study & Play', { a: ['Frame', CHAR, 'metal'] }, k => { k.b(0.6, 0.36, 0.03, 'a', 0, 0.3, 0, 0, 0.025); k.b(0.56, 0.32, 0.01, '_screen', 0, 0.3, 0.017, 0, 0.01); k.c(0.02, 0.025, 0.12, 'a', 0, 0.08, -0.03); k.b(0.18, 0.02, 0.12, 'a', 0, 0.01, -0.03, 0, 0.01); }, { small: true });
def('game_console', 'Game console', 'furniture', 'Study & Play', { a: ['Console', WHITE, 'ceramic'], b: ['Controller', CHAR, 'leather'] }, k => {
  k.b(0.32, 0.08, 0.24, 'a', 0, 0.04, 0, 0, 0.03); k.b(0.24, 0.01, 0.02, '_screen', 0, 0.06, 0.12, 0, 0.004);
  const c = k.push(0.05, 0.02, 0.24, 0.3); k.b(0.14, 0.035, 0.07, 'b', 0, 0, 0, 0, 0.017); for (const s of [-1, 1]) k.s(0.03, 'b', s * 0.07, -0.005, 0.02); k.s(0.012, '_red', 0.04, 0.02, -0.01); k.s(0.012, '_blue', -0.04, 0.02, -0.01); k.pop();
}, { small: true });
def('guitar', 'Guitar on stand', 'furniture', 'Study & Play', { a: ['Body', TERRA, 'wood'], b: ['Neck', DWOOD, 'wood'] }, k => {
  const g = k.push(0, 0.05, 0); g.rotation.x = -0.25;
  k.s(0.2, 'a', 0, 0.22, 0, 1, 1.05, 0.38); k.s(0.15, 'a', 0, 0.48, 0, 1, 1, 0.38); k.c(0.06, 0.06, 0.02, '_dark', 0, 0.36, 0.075, PI / 2);
  k.b(0.06, 0.55, 0.035, 'b', 0, 0.85, 0.02, 0, 0.015); k.b(0.09, 0.14, 0.03, 'b', 0, 1.18, 0.02, 0, 0.02); k.b(0.08, 0.02, 0.02, '_dark', 0, 0.2, 0.08, 0, 0.005);
  k.pop(); k.b(0.32, 0.03, 0.2, '_dark', 0, 0.015, 0.05, 0, 0.01); k.c(0.012, 0.012, 0.8, '_dark', 0, 0.4, -0.12, 0.2);
});
def('piano', 'Upright piano', 'furniture', 'Study & Play', { a: ['Body', DWOOD, 'wood'], b: ['Stool', TERRA, 'leather'] }, k => {
  k.b(1.3, 1.1, 0.42, 'a', 0, 0.62, -0.1, 0, 0.04); k.surf(k.b(1.34, 0.05, 0.46, 'a', 0, 1.18, -0.1, 0, 0.02)); k.b(1.3, 0.08, 0.28, 'a', 0, 0.68, 0.22, 0, 0.02);
  k.b(1.2, 0.03, 0.2, '_white', 0, 0.735, 0.24, 0, 0.005); for (let i = 0; i < 16; i++) if (i % 7 !== 2 && i % 7 !== 6) k.b(0.035, 0.03, 0.11, '_black', -0.55 + i * 0.075, 0.76, 0.2, 0, 0.005);
  for (const s of [-1, 1]) k.b(0.06, 0.6, 0.06, 'a', s * 0.6, 0.32, 0.3, 0, 0.02);
  k.b(0.6, 0.08, 0.34, 'b', 0, 0.48, 0.7, 0, 0.03); legs4(k, '_dark', 0.5, 0.24, 0.45, 0.02, 0, 0.7);
  k.seat(0, 0.53, 0.7, PI, 'music');
});
def('books', 'Book stack', 'furniture', 'Study & Play', { a: ['Book A', TERRA, 'leather'], b: ['Book B', SAGE, 'leather'], c: ['Book C', DUSTY, 'leather'] }, k => {
  k.b(0.32, 0.06, 0.24, 'a', 0, 0.03, 0, 0, 0.012); k.b(0.3, 0.05, 0.22, 'b', 0.01, 0.085, 0, 0.18, 0.012); k.b(0.28, 0.06, 0.2, 'c', -0.01, 0.14, 0, -0.12, 0.012); k.b(0.26, 0.012, 0.18, '_cream', -0.01, 0.17, 0, -0.12, 0.004);
}, { small: true });
def('board_game', 'Board game', 'furniture', 'Study & Play', { a: ['Board', CREAM, 'painted', 'checks', FOREST], b: ['Pieces', TERRA, 'painted'] }, k => {
  k.b(0.4, 0.025, 0.4, 'a', 0, 0.012, 0, 0, 0.008);
  for (let i = 0; i < 6; i++) { const x = -0.13 + (i % 3) * 0.13, z = i < 3 ? -0.13 : 0.13; k.c(0.022, 0.026, 0.035, i < 3 ? 'b' : '_cream', x, 0.04, z); }
  k.b(0.05, 0.05, 0.05, '_white', 0.24, 0.025, 0.1, 0.4, 0.012);
}, { small: true });
def('toy_rocket', 'Toy rocket', 'furniture', 'Study & Play', { a: ['Body', WHITE, 'ceramic'], b: ['Fins', TERRA, 'painted'] }, k => {
  k.m(latheG('rocket', [[0, 0.06], [0.07, 0.07], [0.08, 0.2], [0.06, 0.32], [0, 0.42]]), 'a', 0, 0, 0); k.c(0.03, 0.03, 0.01, '_blue', 0, 0.24, 0.072, PI / 2);
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3; k.b(0.012, 0.1, 0.07, 'b', Math.cos(a) * 0.08, 0.09, Math.sin(a) * 0.08, -a, 0.005); }
  k.n(0.05, 0.06, '_orange', 0, 0.04, 0, 12, PI);
}, { small: true });
def('toy_robot', 'Toy robot', 'furniture', 'Study & Play', { a: ['Body', DUSTY, 'metal'], b: ['Details', MUST, 'painted'] }, k => {
  for (const s of [-1, 1]) k.b(0.06, 0.1, 0.07, 'a', s * 0.045, 0.05, 0, 0, 0.02); k.b(0.18, 0.15, 0.12, 'a', 0, 0.17, 0, 0, 0.035); k.b(0.06, 0.06, 0.01, 'b', 0, 0.18, 0.062, 0, 0.01);
  for (const s of [-1, 1]) k.p(0.022, 0.08, 'a', s * 0.12, 0.17, 0); const head = k.push(0, 0.3, 0); k.b(0.14, 0.11, 0.11, 'a', 0, 0, 0, 0, 0.035); for (const s of [-1, 1]) k.s(0.018, '_screen', s * 0.035, 0.01, 0.055); k.c(0.006, 0.006, 0.06, 'b', 0, 0.08, 0); k.s(0.016, 'b', 0, 0.11, 0); k.pop();
  k.anim(t => { head.rotation.y = Math.sin(t * 1.2) * 0.5; });
}, { small: true });
def('easel', 'Art easel', 'furniture', 'Study & Play', { a: ['Easel', LWOOD, 'wood'], b: ['Canvas', CREAM, 'painted', 'botanical', SAGE] }, k => {
  for (const s of [-1, 1]) k.c(0.02, 0.02, 1.45, 'a', s * 0.22, 0.72, 0.05, -0.1, s * 0.12); k.c(0.02, 0.02, 1.4, 'a', 0, 0.68, -0.25, 0.32);
  k.b(0.6, 0.04, 0.08, 'a', 0, 0.62, 0.11, 0, 0.01);
  const cv = k.push(0, 0.98, 0.1); cv.rotation.x = -0.1; k.b(0.62, 0.66, 0.03, 'b', 0, 0, 0, 0, 0.01); k.pop();
  k.b(0.24, 0.02, 0.16, 'a', 0.35, 0.01, 0.3, 0.3, 0.01); for (const [m, x] of [['_red', 0.3], ['_yellow', 0.36], ['_blue', 0.42]]) k.s(0.02, m, x, 0.03, 0.3, 1, 0.4, 1);
});
def('telescope', 'Telescope', 'furniture', 'Study & Play', { a: ['Tube', CREAM, 'metal'], b: ['Tripod', WOOD, 'wood'] }, k => {
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + PI / 2; k.c(0.018, 0.018, 1.05, 'b', Math.cos(a) * 0.17, 0.5, Math.sin(a) * 0.17, Math.sin(a) * 0.33, -Math.cos(a) * 0.33); }
  k.s(0.05, '_dark', 0, 1.0, 0); const tube = k.push(0, 1.04, 0); tube.rotation.x = -0.6;
  k.c(0.07, 0.06, 0.8, 'a', 0, 0, 0.1, PI / 2); k.c(0.08, 0.08, 0.08, '_dark', 0, 0, 0.5, PI / 2); k.c(0.025, 0.025, 0.12, '_dark', 0, 0, -0.34, PI / 2); k.pop();
  k.anim(t => { tube.rotation.y = Math.sin(t * 0.2) * 0.4; });
});

/* ---------- OUTDOOR: leisure ---------- */
def('bench', 'Garden bench', 'outdoor', 'Leisure', { a: ['Slats', WOOD, 'wood'], b: ['Frame', CHAR, 'metal'] }, k => {
  for (let i = 0; i < 3; i++) k.b(1.4, 0.04, 0.12, 'a', 0, 0.42, -0.14 + i * 0.14, 0, 0.015);
  for (let i = 0; i < 2; i++) k.b(1.4, 0.12, 0.04, 'a', 0, 0.62 + i * 0.16, -0.24 - i * 0.03, 0, 0.015);
  for (const s of [-1, 1]) { k.b(0.05, 0.42, 0.05, 'b', s * 0.62, 0.21, 0.16, 0, 0.015); k.b(0.05, 0.85, 0.05, 'b', s * 0.62, 0.42, -0.2, 0, 0.015); k.p(0.03, 0.34, 'b', s * 0.62, 0.62, -0.02, PI / 2); }
  k.seat(-0.32, 0.45, 0.0, 0); k.seat(0.32, 0.45, 0.0, 0);
});
def('hammock', 'Hammock', 'outdoor', 'Leisure', { a: ['Fabric', MUST, 'fabric', 'stripes', CREAM], b: ['Posts', WOOD, 'wood'] }, k => {
  for (const s of [-1, 1]) { k.c(0.06, 0.07, 1.4, 'b', s * 1.2, 0.7, 0); k.s(0.07, 'b', s * 1.2, 1.41, 0); }
  const sw = k.push(0, 1.25, 0);
  const hm = k.m(G('hamm2', () => { const g = new THREE.PlaneGeometry(2.1, 0.62, 24, 6); g.rotateX(-PI / 2); const p = g.attributes.position; for (let v = 0; v < p.count; v++) { const x = p.getX(v) / 1.05, z = p.getZ(v) / 0.31; p.setY(v, -0.55 * (1 - x * x) + 0.1 * z * z * (1 - x * x)); p.setZ(v, p.getZ(v) * (0.35 + 0.65 * (1 - x * x))); } g.computeVertexNormals(); return g; }), 'a', 0, 0, 0); hm.material.side = THREE.DoubleSide;
  for (const s of [-1, 1]) for (const z of [-0.08, 0.08]) { const r = k.c(0.006, 0.006, 0.18, '_rope', s * 1.13, 0.02, z, 0, s * 1.2); }
  k.pop(); k.anim(t => { sw.rotation.x = Math.sin(t * 0.9) * 0.08; });
  k.seat(0.0, 0.72, 0, PI / 2, 'lie');
});
def('swing', 'Swing', 'outdoor', 'Play', { a: ['Frame', TERRA, 'painted'], b: ['Seat', LWOOD, 'wood'] }, k => {
  for (const s of [-1, 1]) { k.c(0.05, 0.05, 1.9, 'a', s * 0.7, 0.85, 0.28, -0.3, 0); k.c(0.05, 0.05, 1.9, 'a', s * 0.7, 0.85, -0.28, 0.3, 0); }
  k.c(0.055, 0.055, 1.6, 'a', 0, 1.72, 0, 0, PI / 2);
  const sw = k.push(0, 1.7, 0); for (const s of [-1, 1]) k.c(0.01, 0.01, 1.25, '_rope', s * 0.22, -0.62, 0); k.b(0.55, 0.05, 0.22, 'b', 0, -1.25, 0, 0, 0.02); k.pop();
  k.anim(t => { sw.rotation.x = Math.sin(t * 1.6) * 0.35; });
});
def('picnic_table', 'Picnic table', 'outdoor', 'Leisure', { a: ['Wood', LWOOD, 'wood'], b: ['Cloth', CREAM, 'fabric', 'checks', TERRA] }, k => {
  k.surf(k.b(1.6, 0.06, 0.7, 'a', 0, 0.72, 0, 0, 0.02)); k.b(1.2, 0.012, 0.66, 'b', 0, 0.756, 0, 0, 0.004);
  for (const s of [-1, 1]) { k.b(1.6, 0.05, 0.28, 'a', 0, 0.42, s * 0.6, 0, 0.02); for (const x of [-0.6, 0.6]) { k.b(0.06, 0.8, 0.06, 'a', x, 0.38, s * 0.3, 0, 0.02).rotation.x = s * 0.55; } }
  for (const x of [-0.6, 0.6]) k.b(0.06, 0.05, 1.4, 'a', x, 0.3, 0, 0, 0.02);
  k.seat(-0.4, 0.45, 0.6, PI); k.seat(0.4, 0.45, 0.6, PI); k.seat(-0.4, 0.45, -0.6, 0); k.seat(0.4, 0.45, -0.6, 0);
});
def('bbq', 'Barbecue', 'outdoor', 'Leisure', { a: ['Kettle', CHAR, 'metal'], b: ['Legs', DWOOD, 'wood'] }, k => {
  k.m(G('kettle', () => new THREE.SphereGeometry(0.32, 24, 12, 0, TAU, PI / 2, PI / 2)), 'a', 0, 0.82, 0);
  k.c(0.3, 0.3, 0.015, '_metal', 0, 0.8, 0); for (let i = 0; i < 6; i++) k.p(0.035, 0.12, i % 2 ? '_orange' : '_red', -0.15 + i * 0.06, 0.83, (i % 3 - 1) * 0.08, 0, PI / 2);
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3; k.c(0.022, 0.02, 0.62, 'b', Math.cos(a) * 0.2, 0.3, Math.sin(a) * 0.2, Math.sin(a) * 0.2, -Math.cos(a) * 0.2); }
  k.t(0.06, 0.015, PI, '_dark', 0.32, 0.72, 0, 0, 0, -PI / 2);
  const smoke = []; for (let i = 0; i < 4; i++) smoke.push(k.s(0.06, '_white', 0, 1, 0));
  for (const s of smoke) { s.castShadow = false; s.material = s.material.clone(); s.material.transparent = true; }
  k.anim(t => smoke.forEach((s, i) => { const p = (t * 0.4 + i / 4) % 1; s.position.set(Math.sin(p * 6 + i) * 0.05, 0.9 + p * 0.9, 0); s.scale.setScalar(0.6 + p * 1.6); s.material.opacity = (1 - p) * 0.5; }), true);
});
def('umbrella', 'Beach umbrella', 'outdoor', 'Leisure', { a: ['Canopy', CREAM, 'fabric', 'stripes', TURQ], b: ['Pole', WOOD, 'wood'] }, k => {
  k.c(0.025, 0.025, 2.1, 'b', 0, 1.05, 0); k.m(G('umb', () => new THREE.ConeGeometry(1.05, 0.42, 12, 1, true)), 'a', 0, 2.05, 0).material.side = THREE.DoubleSide;
  k.s(0.05, 'b', 0, 2.28, 0); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; k.s(0.035, 'a', Math.cos(a) * 1.04, 1.84, Math.sin(a) * 1.04); }
});
def('deck_chair', 'Deck chair', 'outdoor', 'Leisure', { a: ['Fabric', TURQ, 'fabric', 'stripes', CREAM], b: ['Frame', LWOOD, 'wood'] }, k => {
  for (const sg of [-1, 1]) { k.b(0.05, 0.05, 1.2, 'b', sg * 0.3, 0.2, 0.05, 0, 0.02).rotation.x = -0.12; k.b(0.05, 0.05, 0.75, 'b', sg * 0.3, 0.52, -0.42, 0, 0.02).rotation.x = 1.0; k.b(0.05, 0.22, 0.05, 'b', sg * 0.3, 0.1, 0.6, 0, 0.02); k.b(0.05, 0.3, 0.05, 'b', sg * 0.3, 0.15, -0.3, 0, 0.02); }
  k.surf(k.b(0.56, 0.035, 1.05, 'a', 0, 0.27, 0.12, 0, 0.015)).rotation.x = -0.12;
  k.b(0.56, 0.035, 0.72, 'a', 0, 0.55, -0.43, 0, 0.015).rotation.x = 1.0; k.b(0.45, 0.1, 0.18, '_cream', 0, 0.8, -0.6, 0, 0.05).rotation.x = 1.0;
  k.seat(0, 0.3, 0.1, 0, 'lounge');
});
def('tent', 'Camping tent', 'outdoor', 'Leisure', { a: ['Canvas', SAGE, 'fabric'], b: ['Door & trim', MUST, 'fabric'] }, k => {
  k.m(G('tent', () => { const g = new THREE.CylinderGeometry(0.8, 0.8, 1.8, 3, 1); g.rotateX(PI / 2); g.rotateZ(PI); g.translate(0, 0.4, 0); return g; }), 'a', 0, 0, 0);
  k.m(G('tentD', () => { const s = new THREE.Shape(); s.moveTo(-0.45, 0); s.lineTo(0, 0.85); s.lineTo(0.45, 0); s.lineTo(-0.45, 0); return new THREE.ShapeGeometry(s); }), 'b', 0, 0.01, 0.91).material.side = THREE.DoubleSide;
  k.c(0.02, 0.02, 1.95, 'b', 0, 1.2, 0, PI / 2); for (const s of [-1, 1]) { k.c(0.03, 0.03, 0.25, 'b', 0, 1.3, s * 0.97); k.c(0.006, 0.006, 0.9, '_rope', 0, 0.65, s * 1.2, s * 0.55, 0); }
}, {});
def('lantern', 'Outdoor lantern', 'outdoor', 'Leisure', { a: ['Post', CHAR, 'metal'], b: ['Cap', MUST, 'metal'] }, k => {
  k.c(0.12, 0.14, 0.08, 'a', 0, 0.04, 0); k.c(0.035, 0.035, 1.2, 'a', 0, 0.62, 0);
  k.b(0.2, 0.26, 0.2, '_glow', 0, 1.36, 0, 0, 0.04); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.c(0.012, 0.012, 0.3, 'a', x * 0.1, 1.36, z * 0.1, 0, 0, 6);
  k.n(0.18, 0.12, 'b', 0, 1.56, 0, 4).rotation.y = PI / 4; k.s(0.03, 'b', 0, 1.64, 0); k.light(0, 1.36, 0);
}, { light: true, lantern: true });
def('string_lights', 'Hanging lanterns', 'outdoor', 'Leisure', { a: ['Posts', WOOD, 'wood'], b: ['Lanterns', MUST, 'fabric'] }, k => {
  for (const s of [-1, 1]) k.c(0.04, 0.05, 1.9, 'a', s * 1.3, 0.95, 0);
  const pts = []; for (let i = 0; i <= 8; i++) { const x = -1.3 + i * 0.325, y = 1.8 - Math.sin(i / 8 * PI) * 0.35; pts.push(new THREE.Vector3(x, y, 0)); }
  k.m(G('strl', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.008, 4)), '_dark', 0, 0, 0);
  for (let i = 1; i < 8; i++) { k.s(0.07, i % 2 ? 'b' : '_glow', pts[i].x, pts[i].y - 0.1, 0, 1, 1.2, 1); } k.light(0, 1.45, 0);
}, { light: true });
def('fountain', 'Fountain', 'outdoor', 'Garden', { a: ['Stone', '#D9D2C2', 'stone'], b: ['Trim', SAGE, 'stone'] }, k => {
  k.m(latheG('fb', [[0, 0], [0.95, 0], [1.0, 0.1], [1.0, 0.32], [0.9, 0.34], [0.86, 0.12], [0, 0.12]], 36), 'a', 0, 0, 0);
  k.c(0.87, 0.87, 0.02, '_water', 0, 0.26, 0, 0, 0, 36); k.c(0.12, 0.16, 0.7, 'b', 0, 0.55, 0);
  k.m(latheG('fb2', [[0, 0], [0.42, 0.02], [0.46, 0.12], [0.4, 0.13], [0, 0.06]], 28), 'a', 0, 0.86, 0); k.c(0.4, 0.4, 0.02, '_water', 0, 0.96, 0);
  k.c(0.05, 0.07, 0.3, 'b', 0, 1.1, 0); k.s(0.08, 'b', 0, 1.28, 0);
  const jets = []; for (let i = 0; i < 14; i++) jets.push(k.s(0.035, '_water', 0, 1.3, 0));
  k.anim(t => jets.forEach((j, i) => { const a = i / 14 * TAU, p = (t * 0.8 + (i % 5) / 5) % 1; const r = 0.12 + p * 0.38; j.position.set(Math.cos(a) * r, 1.32 + Math.sin(p * PI) * 0.22 - p * 0.36, Math.sin(a) * r); }), true);
});
def('pool', 'Swimming pool', 'outdoor', 'Play', { a: ['Edge', WHITE, 'stone'], b: ['Tiles', TURQ, 'ceramic', 'checks', '#7fd0d6'], c: ['Ladder', '#c9ccc8', 'metal'] }, k => {
  const W = 3.0, D = 2.0;
  k.b(W + 0.3, 0.14, 0.18, 'a', 0, 0.07, D / 2 + 0.06, 0, 0.04); k.b(W + 0.3, 0.14, 0.18, 'a', 0, 0.07, -D / 2 - 0.06, 0, 0.04);
  k.b(0.18, 0.14, D, 'a', W / 2 + 0.06, 0.07, 0, 0, 0.04); k.b(0.18, 0.14, D, 'a', -W / 2 - 0.06, 0.07, 0, 0, 0.04);
  k.b(W, 0.04, D, 'b', 0, -0.0, 0, 0, 0.02);
  const w = k.m(G('poolW', () => new THREE.PlaneGeometry(W, D, 24, 16).rotateX(-PI / 2)), new THREE.MeshStandardMaterial({ color: '#7fd6db', roughness: 0.05, transparent: true, opacity: 0.75, envMapIntensity: 1.3 }), 0, 0.1, 0);
  w.castShadow = false; const pa = w.geometry.attributes.position; const base = pa.array.slice();
  for (const s of [0, 1]) { k.c(0.02, 0.02, 0.5, 'c', W / 2 - 0.1, 0.25, -0.15 + s * 0.3); } k.t(0.15, 0.02, PI, 'c', W / 2 - 0.02, 0.5, 0, 0, PI / 2, 0);
  k.s(0.18, '_red', -0.6, 0.12, 0.3, 1, 0.4, 1); k.t(0.16, 0.06, TAU, '_yellow', 0.5, 0.12, -0.4, PI / 2);
  k.anim(t => { for (let v = 0; v < pa.count; v++) pa.array[v * 3 + 1] = Math.sin(base[v * 3] * 3 + t * 2) * 0.012 + Math.cos(base[v * 3 + 2] * 4 + t * 1.6) * 0.01; pa.needsUpdate = true; });
}, { flat: true, cover: true });
def('slide', 'Slide', 'outdoor', 'Play', { a: ['Chute', MUST, 'painted'], b: ['Frame', DUSTY, 'painted'] }, k => {
  for (const [x, z] of [[-0.3, -0.6], [0.3, -0.6], [-0.3, -0.1], [0.3, -0.1]]) k.c(0.035, 0.035, 1.3, 'b', x, 0.65, z);
  k.surf(k.b(0.66, 0.06, 0.6, 'b', 0, 1.2, -0.35, 0, 0.02)); for (const s of [-1, 1]) k.c(0.02, 0.02, 0.4, 'b', s * 0.3, 1.43, -0.35);
  for (let i = 0; i < 5; i++) k.c(0.018, 0.018, 0.6, 'b', 0, 0.2 + i * 0.22, -0.68, 0, PI / 2);
  const ch = k.push(0, 0.62, 0.55); ch.rotation.x = 0.72; k.b(0.5, 0.04, 1.45, 'a', 0, 0, 0, 0, 0.02); for (const s of [-1, 1]) k.b(0.05, 0.12, 1.45, 'a', s * 0.26, 0.05, 0, 0, 0.02); k.pop();
  k.b(0.5, 0.04, 0.3, 'a', 0, 0.05, 1.18, 0, 0.02);
});
def('trampoline', 'Trampoline', 'outdoor', 'Play', { a: ['Pad', TURQ, 'fabric'], b: ['Frame', CHAR, 'metal'] }, k => {
  k.t(0.9, 0.09, TAU, 'a', 0, 0.48, 0, PI / 2); const mat = k.c(0.82, 0.82, 0.02, '_dark', 0, 0.44, 0, 0, 0, 32);
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6; k.c(0.03, 0.03, 0.5, 'b', Math.cos(a) * 0.9, 0.22, Math.sin(a) * 0.9); }
  k.anim(t => { mat.position.y = 0.44 - Math.max(0, Math.sin(t * 3)) * 0.05; }, true);
});
def('basketball', 'Basketball hoop', 'outdoor', 'Play', { a: ['Board', WHITE, 'painted'], b: ['Pole', CHAR, 'metal'], c: ['Ring', TERRA, 'metal'] }, k => {
  k.c(0.25, 0.28, 0.1, 'b', 0, 0.05, -0.2); k.c(0.05, 0.05, 2.5, 'b', 0, 1.25, -0.2); k.b(1.0, 0.65, 0.05, 'a', 0, 2.4, -0.05, 0, 0.03); k.b(0.36, 0.26, 0.01, '_red', 0, 2.3, -0.02, 0, 0.005);
  k.t(0.2, 0.02, TAU, 'c', 0, 2.15, 0.2, PI / 2); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; k.c(0.004, 0.004, 0.3, '_white', Math.cos(a) * 0.17, 2.0, 0.2 + Math.sin(a) * 0.17); }
  k.s(0.12, '_orange', 0.5, 0.12, 0.6);
});
def('fire_pit', 'Fire pit', 'outdoor', 'Leisure', { a: ['Stones', '#B8B0A2', 'stone'] }, k => {
  for (let i = 0; i < 11; i++) { const a = i * TAU / 11; const m = k.m(dodG(0.13), 'a', Math.cos(a) * 0.45, 0.08, Math.sin(a) * 0.45); m.scale.set(1.1, 0.75, 0.9); m.rotation.y = a; }
  for (let i = 0; i < 3; i++) { const l = k.c(0.05, 0.05, 0.6, '_trunk', 0, 0.08, 0, PI / 2); l.rotation.set(PI / 2, 0, i * PI / 3); l.rotation.order = 'ZXY'; }
  const fl = []; for (let i = 0; i < 4; i++) { fl.push(k.n(0.12 - i * 0.02, 0.38 - i * 0.05, i % 2 ? '_flame2' : '_flame', (i - 1.5) * 0.05, 0.3, (i % 2) * 0.05, 10)); } fl.forEach(f => f.castShadow = false);
  k.light(0, 0.45, 0, 0xff9a4a);
  k.anim(t => fl.forEach((f, i) => { f.scale.y = 0.8 + Math.sin(t * 9 + i * 2) * 0.2 + Math.sin(t * 13 + i) * 0.1; f.position.y = 0.26 + f.scale.y * 0.05; }), true);
}, { light: true, fire: true });
def('cafe_cart', 'Café cart', 'outdoor', 'Leisure', { a: ['Cart', TURQ, 'painted'], b: ['Awning', CREAM, 'fabric', 'stripes', TERRA], c: ['Counter', LWOOD, 'wood'] }, k => {
  k.b(1.4, 0.8, 0.7, 'a', 0, 0.6, 0, 0, 0.06); k.surf(k.b(1.5, 0.06, 0.8, 'c', 0, 1.03, 0, 0, 0.02));
  for (const s of [-1, 1]) { k.t(0.22, 0.05, TAU, '_tire', s * 0.45, 0.22, 0.36, 0, 0, 0); k.c(0.06, 0.06, 0.06, '_dark', s * 0.45, 0.22, 0.38, PI / 2); }
  for (const [x, z] of [[-0.68, -0.3], [0.68, -0.3], [-0.68, 0.3], [0.68, 0.3]]) k.c(0.02, 0.02, 0.9, 'a', x, 1.48, z);
  const aw = k.push(0, 1.95, 0); aw.rotation.x = 0.12; k.b(1.6, 0.05, 0.95, 'b', 0, 0, 0, 0, 0.02); for (let i = 0; i < 8; i++) k.s(0.1, 'b', -0.7 + i * 0.2, -0.03, 0.47, 1, 0.6, 0.3); k.pop();
  k.m(latheG('mug', [[0, 0], [0.04, 0], [0.045, 0.08], [0, 0.08]]), '_white', 0.3, 1.06, 0.1); k.b(0.28, 0.2, 0.2, '_metal', -0.35, 1.16, -0.1, 0, 0.04); k.m(latheG('bowl', [[0, 0], [0.12, 0], [0.2, 0.1], [0.21, 0.12], [0.19, 0.12], [0.11, 0.025], [0, 0.025]]), '_cream', 0.1, 1.06, -0.15);
  k.b(0.5, 0.36, 0.03, '_dark', 0, 0.62, 0.36, 0, 0.02);
});

/* ---------- OUTDOOR: garden + transport + structures ---------- */
def('bridge', 'Wooden bridge', 'build', 'Structures', { a: ['Deck', WOOD, 'wood'], b: ['Rails', LWOOD, 'wood'] }, k => {
  const L = 3.2, n = 14;
  for (let i = 0; i < n; i++) { const u = i / (n - 1), x = -L / 2 + u * L, y = 0.3 + Math.sin(u * PI) * 0.45, a = Math.cos(u * PI) * 0.45; k.surf(k.b(0.24, 0.06, 1.1, 'a', x, y, 0, 0, 0.02)).rotation.z = -a * 0.9; }
  for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector3(-L / 2 + u * L, 0.95 + Math.sin(u * PI) * 0.45, s * 0.52)); } k.m(G('brR' + s, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.035, 8)), 'b', 0, 0, 0); for (let i = 0; i <= 6; i++) { const u = i / 6; k.c(0.03, 0.03, 0.6, 'b', -L / 2 + u * L, 0.62 + Math.sin(u * PI) * 0.45, s * 0.52); } }
}, { water: true, walk: true });
def('fence', 'Wooden fence', 'build', 'Structures', { a: ['Fence', LWOOD, 'wood'] }, k => {
  for (let i = 0; i < 5; i++) { k.b(0.12, 0.7, 0.05, 'a', -0.8 + i * 0.4, 0.35, 0, 0, 0.02); k.n(0.085, 0.1, 'a', -0.8 + i * 0.4, 0.74, 0, 4).rotation.y = PI / 4; }
  for (const y of [0.25, 0.52]) k.b(1.8, 0.07, 0.04, 'a', 0, y, -0.04, 0, 0.015);
});
def('gate', 'Garden gate', 'build', 'Structures', { a: ['Gate', SAGE, 'painted'], b: ['Arch', WHITE, 'painted'] }, k => {
  for (const s of [-1, 1]) k.b(0.12, 1.5, 0.12, 'b', s * 0.62, 0.75, 0, 0, 0.03);
  k.t(0.62, 0.05, PI, 'b', 0, 1.5, 0, 0, 0, 0);
  const d = k.push(-0.56, 0, 0); for (let i = 0; i < 5; i++) k.b(0.12, 0.8, 0.04, 'a', 0.1 + i * 0.22, 0.5, 0, 0, 0.02); for (const y of [0.3, 0.72]) k.b(1.1, 0.07, 0.04, 'a', 0.55, y, 0.03, 0, 0.015); k.pop();
  for (let i = 0; i < 9; i++) { const a = i / 8 * PI; k.s(0.08, i % 3 ? '_leaf' : '_pink', Math.cos(a) * 0.62, 1.5 + Math.sin(a) * 0.62, 0.05); }
  k.anim(t => { d.rotation.y = Math.max(0, Math.sin(t * 0.4)) * 0.9 - 0.0; });
});
def('stepping_stones', 'Stepping stones', 'build', 'Structures', { a: ['Stone', '#C9C3B6', 'stone'] }, k => {
  for (let i = 0; i < 5; i++) { const m = k.m(G('stp', () => { const g = new THREE.CylinderGeometry(0.22, 0.24, 0.07, 9); return g; }), 'a', Math.sin(i * 1.3) * 0.15, 0.035, -1 + i * 0.5); m.rotation.y = i; m.scale.set(1 + (i % 2) * 0.2, 1, 0.85); k.surf(m); }
}, { flat: true });
def('wood_path', 'Wooden pathway', 'build', 'Structures', { a: ['Planks', WOOD, 'wood'] }, k => {
  for (let i = 0; i < 8; i++) { const m = k.surf(k.b(1.0, 0.06, 0.2, 'a', 0, 0.04, -0.84 + i * 0.24, (i % 3 - 1) * 0.04, 0.02)); }
}, { flat: true });
def('stone_path', 'Stone pathway', 'build', 'Structures', { a: ['Stones', '#D6CDBA', 'stone'] }, k => {
  const r = mulberry(3); for (let i = 0; i < 12; i++) { const m = k.m(G('sp' + (i % 3), () => new THREE.CylinderGeometry(0.16 + (i % 3) * 0.03, 0.17 + (i % 3) * 0.03, 0.05, 7)), 'a', (i % 2) * 0.32 - 0.16 + (r() - 0.5) * 0.1, 0.025, -0.9 + Math.floor(i / 2) * 0.34); m.rotation.y = r() * 3; k.surf(m); }
}, { flat: true });
def('gazebo', 'Gazebo', 'build', 'Spaces', { a: ['Roof', TERRA, 'painted'], b: ['Posts', WHITE, 'painted'], c: ['Floor', LWOOD, 'wood'] }, k => {
  k.surf(k.c(1.4, 1.45, 0.16, 'c', 0, 0.08, 0, 0, 0, 6)); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; k.c(0.06, 0.06, 1.7, 'b', Math.cos(a) * 1.25, 1.0, Math.sin(a) * 1.25); if (i !== 1) k.b(1.2, 0.06, 0.05, 'b', Math.cos(a + PI / 6) * 1.08, 0.55, Math.sin(a + PI / 6) * 1.08, -(a + PI / 6) + PI / 2, 0.02); }
  const roof = k.n(1.75, 0.95, 'a', 0, 2.3, 0, 6); roof.userData.roof = true; k.s(0.08, 'b', 0, 2.82, 0); k.c(1.6, 1.6, 0.08, 'b', 0, 1.85, 0, 0, 0, 6);
  k.seat(0.6, 0.55, -0.6, PI * 0.75);
}, { walk: true });
def('pergola', 'Pergola', 'build', 'Spaces', { a: ['Wood', LWOOD, 'wood'], b: ['Vines', FOREST, 'painted'] }, k => {
  for (const [x, z] of [[-1, -0.8], [1, -0.8], [-1, 0.8], [1, 0.8]]) k.b(0.12, 2.0, 0.12, 'a', x, 1.0, z, 0, 0.03);
  for (const z of [-0.8, 0.8]) k.b(2.4, 0.14, 0.08, 'a', 0, 2.0, z, 0, 0.02); for (let i = 0; i < 7; i++) k.b(0.07, 0.1, 2.0, 'a', -1.05 + i * 0.35, 2.1, 0, 0, 0.02);
  const r = mulberry(5); for (let i = 0; i < 16; i++) k.s(0.12 + r() * 0.08, 'b', -1.1 + r() * 2.2, 2.15 + r() * 0.1, -0.9 + r() * 1.8, 1, 0.6, 1); for (let i = 0; i < 6; i++) k.s(0.09, 'b', -1 + (i % 2) * 2, 1.2 + (i % 3) * 0.3, (i < 3 ? -0.8 : 0.8));
}, { walk: true });
def('lighthouse', 'Lighthouse', 'build', 'Structures', { a: ['Stripes', TERRA, 'painted'], b: ['Tower', WHITE, 'painted'], c: ['Roof', FOREST, 'metal'] }, k => {
  for (let i = 0; i < 5; i++) k.c(0.62 - i * 0.07 - 0.07, 0.62 - i * 0.07, 0.72, i % 2 ? 'a' : 'b', 0, 0.36 + i * 0.72, 0, 0, 0, 28);
  k.c(0.5, 0.5, 0.08, 'c', 0, 3.64, 0); k.c(0.32, 0.32, 0.5, '_glass', 0, 3.93, 0); const lamp = k.s(0.16, '_glow', 0, 3.93, 0);
  k.n(0.42, 0.45, 'c', 0, 4.4, 0); k.s(0.06, 'c', 0, 4.65, 0); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; k.c(0.015, 0.015, 0.3, 'c', Math.cos(a) * 0.48, 3.82, Math.sin(a) * 0.48); }
  k.b(0.3, 0.55, 0.05, '_dark', 0, 0.3, 0.6, 0, 0.1); k.c(0.1, 0.1, 0.02, '_window', 0, 1.8, 0.48, PI / 2); k.c(0.08, 0.08, 0.02, '_window', 0, 2.7, 0.4, PI / 2);
  const beam = k.push(0, 3.93, 0); const bm = k.m(G('beam', () => { const g = new THREE.ConeGeometry(0.9, 6, 16, 1, true); g.rotateZ(PI / 2); g.translate(3, 0, 0); return g; }), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), 0, 0, 0); bm.castShadow = false; bm.userData.beam = true; bm.raycast = () => { }; k.pop();
  k.anim(t => { beam.rotation.y = t * 0.8; bm.material.opacity = ENV.nightAmt * 0.22; });
  k.light(0, 3.93, 0);
}, { light: true });
def('jetty', 'Wooden jetty', 'build', 'Structures', { a: ['Deck', WOOD, 'wood'], b: ['Posts', DWOOD, 'wood'] }, k => {
  for (let i = 0; i < 12; i++) k.surf(k.b(1.2, 0.07, 0.24, 'a', 0, 0.36, -1.35 + i * 0.25, 0, 0.02));
  for (const z of [-1.3, -0.2, 0.9]) for (const s of [-1, 1]) k.c(0.07, 0.07, 1.6, 'b', s * 0.55, -0.35, z);
  for (const s of [-1, 1]) k.c(0.06, 0.06, 0.5, 'b', s * 0.55, 0.6, 1.4); k.t(0.08, 0.025, TAU, '_rope', 0.55, 0.62, 1.42, 0, PI / 2);
}, { water: true, walk: true });
def('waterfall', 'Waterfall', 'plants', 'Garden', { a: ['Rocks', '#B9B3A5', 'stone'] }, k => {
  const H = 1.4;
  const fall = k.m(G('fall', () => { const g = new THREE.PlaneGeometry(0.9, H, 1, 12); const p = g.attributes.position; for (let v = 0; v < p.count; v++) { const y = p.getY(v), u = (H / 2 - y) / H; p.setZ(v, Math.sin(u * PI * 0.5) * 0.35); } g.computeVertexNormals(); g.translate(0, H / 2, 0); return g; }), new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { uTime: swayU.uTime }, vertexShader: 'varying vec2 vU; void main(){vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uTime; varying vec2 vU; void main(){ float s=sin(vU.x*40.0+sin(vU.x*13.0)*3.0)*0.5+0.5; float f=fract(vU.y*3.0+uTime*1.6+s*0.3); float w=smoothstep(0.55,1.0,f)*0.6+0.35; vec3 c=mix(vec3(0.55,0.85,0.88),vec3(1.0),w); float a=0.85*smoothstep(0.0,0.08,vU.x)*smoothstep(1.0,0.92,vU.x); gl_FragColor=vec4(c,a);\n#include <colorspace_fragment>\n}' }), 0, 0, 0.05);
  fall.castShadow = false;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const m = k.m(dodG(0.22), 'a', s * (0.55 + i * 0.05), 0.2 + i * 0.45, 0.05 - i * 0.05); m.scale.set(1, 1.2, 0.9); }
  const foam = []; for (let i = 0; i < 6; i++) { const f = k.s(0.12, '_white', (i - 2.5) * 0.14, 0.02, 0.45); f.castShadow = false; foam.push(f); }
  k.anim(t => foam.forEach((f, i) => { const s = 0.8 + Math.sin(t * 5 + i * 1.7) * 0.25; f.scale.set(s, s * 0.6, s); }), true);
}, { water: true });

/* vehicles */
def('rowboat', 'Rowing boat', 'outdoor', 'Transport', { a: ['Hull', TERRA, 'painted'], b: ['Inside', LWOOD, 'wood'], c: ['Trim', CREAM, 'painted'] }, k => {
  const bob = k.push();
  k.m(G('hull', () => { const g = new THREE.SphereGeometry(1, 28, 14, 0, TAU, PI / 2, PI / 2); g.scale(0.62, 0.42, 1.35); return g; }), 'a', 0, 0.32, 0);
  k.m(G('hullT', () => { const g = new THREE.TorusGeometry(1, 0.05, 8, 40); g.rotateX(PI / 2); g.scale(0.62, 1, 1.35); return g; }), 'c', 0, 0.32, 0);
  k.surf(k.m(G('hullI', () => { const g = new THREE.CircleGeometry(1, 30); g.rotateX(-PI / 2); g.scale(0.55, 1, 1.25); return g; }), 'b', 0, 0.12, 0));
  for (const z of [-0.45, 0.35]) k.b(1.05, 0.05, 0.22, 'b', 0, 0.28, z, 0, 0.02);
  for (const s of [-1, 1]) { const o = k.c(0.02, 0.02, 1.3, 'b', s * 0.6, 0.35, 0, PI / 2 - 0.2, s * 0.25); }
  k.pop(); k.anim(t => { bob.position.y = Math.sin(t * 1.5) * 0.03; bob.rotation.z = Math.sin(t * 1.1) * 0.04; });
  k.seat(0, 0.32, 0.35, 0);
}, { float: true, water: true });
def('sailboat', 'Sailboat', 'outdoor', 'Transport', { a: ['Hull', DUSTY, 'painted'], b: ['Sail', CREAM, 'fabric'], c: ['Deck', LWOOD, 'wood'] }, k => {
  const bob = k.push();
  k.m(G('shull', () => { const g = new THREE.SphereGeometry(1, 28, 14, 0, TAU, PI / 2, PI / 2); g.scale(0.7, 0.5, 1.7); return g; }), 'a', 0, 0.36, 0);
  k.surf(k.m(G('sdeck', () => { const g = new THREE.CircleGeometry(1, 30); g.rotateX(-PI / 2); g.scale(0.68, 1, 1.68); return g; }), 'c', 0, 0.37, 0));
  k.c(0.035, 0.035, 2.6, '_white', 0, 1.65, -0.1); k.c(0.025, 0.025, 1.2, '_white', 0, 0.62, 0.45, PI / 2);
  k.m(G('sail', () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.25, 1.1, 0, 2.3); s.lineTo(0, 0); const g = new THREE.ShapeGeometry(s, 12); g.rotateY(PI / 2); return g; }), 'b', 0, 0.62, -0.08).material.side = THREE.DoubleSide;
  k.m(G('sail2', () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.0, 1.6); s.quadraticCurveTo(0.2, 0.6, 1.0, 0); s.lineTo(0, 0); const g = new THREE.ShapeGeometry(s, 12); g.rotateY(-PI / 2); return g; }), 'b', 0, 0.68, -0.2).material.side = THREE.DoubleSide;
  k.b(0.2, 0.14, 0.02, '_red', 0, 2.88, -0.05, 0, 0.01);
  k.pop(); k.anim(t => { bob.position.y = Math.sin(t * 1.3) * 0.04; bob.rotation.z = Math.sin(t * 0.9) * 0.05; bob.rotation.x = Math.sin(t * 0.7) * 0.02; });
}, { float: true, water: true });
def('bicycle', 'Bicycle', 'outdoor', 'Transport', { a: ['Frame', TURQ, 'metal'], b: ['Seat', CHAR, 'leather'], c: ['Basket', LWOOD, 'rattan'] }, k => bicycle(k), { bike: true });
function bicycle(k) {
  for (const z of [-0.42, 0.42]) { k.t(0.24, 0.03, TAU, '_tire', 0, 0.27, z, 0, PI / 2); k.c(0.025, 0.025, 0.06, '_metal', 0, 0.27, z, 0, PI / 2); for (let i = 0; i < 6; i++) { const s = k.c(0.004, 0.004, 0.44, '_metal', 0, 0.27, z); s.rotation.x = i * PI / 6; } }
  k.c(0.022, 0.022, 0.7, 'a', 0, 0.48, 0.0, PI / 2 - 0.15); k.c(0.022, 0.022, 0.48, 'a', 0, 0.4, -0.2, 0.75); k.c(0.022, 0.022, 0.5, 'a', 0, 0.42, 0.2, -0.75 + 0.2);
  k.c(0.02, 0.02, 0.5, 'a', 0, 0.48, 0.4, -0.25); k.c(0.016, 0.016, 0.42, '_dark', 0, 0.74, 0.44, 0, PI / 2);
  k.c(0.018, 0.018, 0.3, 'a', 0, 0.55, -0.24, -0.25); k.m(rbox(0.12, 0.05, 0.2, 0.025), 'b', 0, 0.7, -0.28, 0);
  k.c(0.07, 0.07, 0.015, '_metal', 0.03, 0.27, 0, 0, PI / 2); k.b(0.24, 0.14, 0.18, 'c', 0, 0.68, 0.6, 0, 0.03);
}
def('scooter', 'Scooter', 'outdoor', 'Transport', { a: ['Body', MUST, 'painted'], b: ['Seat', CHAR, 'leather'] }, k => {
  for (const z of [-0.45, 0.5]) { k.t(0.16, 0.06, TAU, '_tire', 0, 0.2, z, 0, PI / 2); k.c(0.1, 0.1, 0.06, '_metal', 0, 0.2, z, 0, PI / 2); }
  k.m(G('scb', () => { const g = new THREE.SphereGeometry(0.4, 24, 16); g.scale(0.65, 0.7, 1.2); return g; }), 'a', 0, 0.42, -0.25); k.b(0.3, 0.08, 0.6, 'a', 0, 0.26, 0.15, 0, 0.04);
  k.m(rbox(0.28, 0.1, 0.48, 0.05), 'b', 0, 0.72, -0.28, 0); k.b(0.34, 0.65, 0.12, 'a', 0, 0.55, 0.5, 0, 0.06).rotation.x = -0.2;
  k.c(0.02, 0.02, 0.55, '_metal', 0, 0.95, 0.56, 0, PI / 2); k.s(0.06, '_glow', 0, 0.82, 0.58); k.s(0.09, 'a', 0, 0.2, 0.52, 1, 0.4, 1.4);
});
def('car', 'Little car', 'outdoor', 'Transport', { a: ['Body', SAGE, 'painted'], b: ['Roof', CREAM, 'painted'], c: ['Trim', CHAR, 'metal'] }, k => {
  k.m(G('carb', () => { const g = new RoundedBoxGeometry(1.1, 0.5, 1.9, 4, 0.22); return g; }), 'a', 0, 0.45, 0);
  k.m(G('carc', () => { const g = new THREE.SphereGeometry(0.62, 28, 16, 0, TAU, 0, PI / 2); g.scale(0.9, 0.85, 1.05); return g; }), 'b', 0, 0.66, -0.1);
  k.m(G('carw', () => { const g = new THREE.SphereGeometry(0.6, 28, 16, 0, TAU, 0, PI / 2); g.scale(0.92, 0.8, 1.07); return g; }), '_glass', 0, 0.665, -0.1);
  for (const [x, z] of [[-0.5, -0.6], [0.5, -0.6], [-0.5, 0.6], [0.5, 0.6]]) { k.c(0.21, 0.21, 0.16, '_tire', x, 0.21, z, 0, PI / 2); k.c(0.11, 0.11, 0.17, '_metal', x, 0.21, z, 0, PI / 2); }
  for (const s of [-1, 1]) { k.s(0.09, '_glow', s * 0.35, 0.5, 0.94, 1, 1, 0.4); k.s(0.06, '_red', s * 0.38, 0.5, -0.95, 1, 1, 0.4); }
  k.b(0.7, 0.08, 0.06, 'c', 0, 0.33, 0.96, 0, 0.03); k.b(0.7, 0.08, 0.06, 'c', 0, 0.33, -0.96, 0, 0.03);
});
def('golf_cart', 'Golf cart', 'outdoor', 'Transport', { a: ['Body', WHITE, 'painted'], b: ['Roof', TURQ, 'painted'], c: ['Seats', TERRA, 'leather'] }, k => {
  k.b(1.0, 0.36, 1.7, 'a', 0, 0.42, 0, 0, 0.12); k.b(0.9, 0.3, 0.5, 'a', 0, 0.6, 0.62, 0, 0.12);
  k.b(0.9, 0.14, 0.42, 'c', 0, 0.7, -0.15, 0, 0.05); k.b(0.9, 0.42, 0.1, 'c', 0, 0.92, -0.38, 0, 0.05);
  for (const [x, z] of [[-0.45, 0.35], [0.45, 0.35], [-0.45, -0.75], [0.45, -0.75]]) k.c(0.022, 0.022, 1.1, '_metal', x, 1.15, z);
  k.b(1.1, 0.06, 1.35, 'b', 0, 1.72, -0.2, 0, 0.03); k.b(0.85, 0.5, 0.02, '_glass', 0, 1.3, 0.36, 0, 0.01).rotation.x = -0.1;
  for (const [x, z] of [[-0.48, -0.55], [0.48, -0.55], [-0.48, 0.55], [0.48, 0.55]]) k.c(0.17, 0.17, 0.12, '_tire', x, 0.17, z, 0, PI / 2);
  k.c(0.1, 0.1, 0.02, '_dark', 0.2, 0.9, 0.3, -0.9); k.b(0.3, 0.3, 0.3, '_cream', 0, 0.85, -0.65, 0, 0.04);
  k.seat(-0.22, 0.75, -0.15, 0); k.seat(0.22, 0.75, -0.15, 0);
});

/* ---------- PLANTS ---------- */
function canopy(k, slot, x, y, z, r, n = 6, seed = 1, flat = 0.8) { const rr = mulberry(seed); k.s(r, slot, x, y, z, 1, flat, 1); for (let i = 0; i < n; i++) { const a = i / n * TAU + rr(), d = r * (0.55 + rr() * 0.25); k.s(r * (0.5 + rr() * 0.3), slot, x + Math.cos(a) * d, y + (rr() - 0.3) * r * 0.6, z + Math.sin(a) * d, 1, flat, 1); } }
function trunk(k, slot, h, r0 = 0.12, r1 = 0.08, lean = 0) { k.c(r1, r0, h, slot, Math.sin(lean) * h / 2, h / 2, 0, 0, -lean, 10); }
const swayAnim = (k, g, amt = 0.03, sp = 1.1) => k.anim(t => { g.rotation.z = Math.sin(t * sp + g.id) * amt; g.rotation.x = Math.cos(t * sp * 0.8 + g.id) * amt * 0.6; });
function palm(k, h, nFronds, coco, curve, seed) {
  const top = k.push(); const segs = 7; let x = 0, y = 0;
  for (let i = 0; i < segs; i++) { const u = i / segs, nx = Math.sin(u * 1.2) * curve, ny = (i + 1) / segs * h; const r = 0.12 - u * 0.04; k.c(r * 0.9, r, h / segs + 0.04, 'b', (x + nx) / 2, (y + ny) / 2, 0, 0, -(nx - x) / (h / segs) * 0.9, 9); x = nx; y = ny; }
  const crown = k.push(x, y, 0); const rr = mulberry(seed);
  for (let i = 0; i < nFronds; i++) { const a = i / nFronds * TAU + rr() * 0.3; const f = k.push(0, 0, 0, -a); f.rotation.z = 0; const fr = k.push(0, 0, 0); fr.rotation.x = 0; for (let j = 0; j < 5; j++) { const u = j / 5; k.s(0.16 - u * 0.02, 'a', 0, 0.05 - u * u * 0.7, 0.18 + j * 0.2, 0.55, 0.12, 1.2); } k.pop(); k.pop(); }
  for (let i = 0; i < coco; i++) { const a = i / coco * TAU; k.s(0.075, '_trunk', Math.cos(a) * 0.1, -0.1, Math.sin(a) * 0.1); }
  k.pop(); k.pop(); swayAnim(k, top, 0.025, 0.9);
}
def('palm', 'Palm tree', 'plants', 'Trees', { a: ['Fronds', '#5f9a5a', 'painted'], b: ['Trunk', '#a8875f', 'wood'] }, k => palm(k, 2.6, 8, 2, 0.5, 3));
def('coconut', 'Coconut tree', 'plants', 'Trees', { a: ['Fronds', '#4f8d55', 'painted'], b: ['Trunk', '#9a7a55', 'wood'] }, k => palm(k, 3.3, 11, 5, 0.95, 9));
def('oak', 'Leafy tree', 'plants', 'Trees', { a: ['Leaves', '#6fa463', 'painted'], b: ['Trunk', '#8a6a48', 'wood'] }, k => { const g = k.push(); trunk(k, 'b', 1.3, 0.16, 0.1); k.c(0.05, 0.07, 0.6, 'b', 0.2, 1.1, 0, 0, -0.7); canopy(k, 'a', 0, 1.9, 0, 0.75, 7, 4); k.pop(); swayAnim(k, g, 0.015); });
def('mango', 'Mango tree', 'plants', 'Trees', { a: ['Leaves', '#4f8a4f', 'painted'], b: ['Trunk', '#7d5f42', 'wood'], c: ['Mangoes', MUST, 'ceramic'] }, k => {
  const g = k.push(); trunk(k, 'b', 1.0, 0.15, 0.1); canopy(k, 'a', 0, 1.6, 0, 0.8, 6, 12, 0.7); const r = mulberry(2);
  for (let i = 0; i < 9; i++) { const a = r() * TAU; k.s(0.08, 'c', Math.cos(a) * 0.8, 1.35 + r() * 0.4, Math.sin(a) * 0.8, 0.8, 1.15, 0.8); } k.pop(); swayAnim(k, g, 0.012);
});
def('pine', 'Pine tree', 'plants', 'Trees', { a: ['Needles', '#3f6f4f', 'painted'], b: ['Trunk', '#7a5a3c', 'wood'] }, k => { const g = k.push(); trunk(k, 'b', 0.7, 0.12, 0.1); for (let i = 0; i < 4; i++) k.n(0.85 - i * 0.17, 0.9 - i * 0.1, 'a', 0, 1.0 + i * 0.5, 0, 12); k.pop(); swayAnim(k, g, 0.012); });
def('bamboo', 'Bamboo', 'plants', 'Trees', { a: ['Stems', '#8fb35a', 'painted'], b: ['Leaves', '#5f9a5a', 'painted'] }, k => {
  const r = mulberry(6); const g = k.push();
  for (let i = 0; i < 6; i++) { const x = (r() - 0.5) * 0.5, z = (r() - 0.5) * 0.5, h = 1.6 + r() * 1.2; for (let s = 0; s < 6; s++) { k.c(0.04, 0.045, h / 6 - 0.02, 'a', x, s * h / 6 + h / 12, z, 0, 0, 8); k.c(0.05, 0.05, 0.03, 'a', x, (s + 1) * h / 6, z, 0, 0, 8); } for (let l = 0; l < 3; l++) { const m = k.s(0.12, 'b', x + 0.12 * Math.cos(l * 2), h - 0.2 * l, z + 0.12 * Math.sin(l * 2), 1.4, 0.15, 0.4); m.rotation.y = l * 2; } }
  k.pop(); swayAnim(k, g, 0.03, 1.4);
});
def('blossom', 'Flowering tree', 'plants', 'Trees', { a: ['Blossom', '#f2d4c2', 'painted'], b: ['Trunk', '#7d5f42', 'wood'], c: ['Leaves', '#8fb67a', 'painted'] }, k => {
  const g = k.push(); trunk(k, 'b', 1.1, 0.13, 0.08, 0.1); k.c(0.05, 0.06, 0.6, 'b', -0.2, 1.0, 0, 0, 0.6); canopy(k, 'a', 0.05, 1.7, 0, 0.65, 8, 21, 0.75); canopy(k, 'c', -0.1, 1.45, 0.1, 0.4, 3, 8, 0.7); k.pop(); swayAnim(k, g, 0.014);
});
def('bush', 'Round bush', 'plants', 'Shrubs & Flowers', { a: ['Leaves', '#6c9f5f', 'painted'] }, k => canopy(k, 'a', 0, 0.32, 0, 0.36, 5, 31, 0.85));
def('flower_bush', 'Flowering bush', 'plants', 'Shrubs & Flowers', { a: ['Leaves', '#5f9a5a', 'painted'], b: ['Flowers', MUST, 'painted'] }, k => { canopy(k, 'a', 0, 0.3, 0, 0.34, 5, 17, 0.85); const r = mulberry(4); for (let i = 0; i < 14; i++) { const a = r() * TAU, e = r() * 1.2; k.s(0.055, 'b', Math.cos(a) * Math.cos(e) * 0.42, 0.3 + Math.sin(e) * 0.32, Math.sin(a) * Math.cos(e) * 0.42); } });
def('flowers', 'Flower patch', 'plants', 'Shrubs & Flowers', { a: ['Petals A', '#E4B653', 'painted'], b: ['Petals B', CREAM, 'painted'], c: ['Petals C', DUSTY, 'painted'] }, k => {
  const r = mulberry(13), g = k.push(); for (let i = 0; i < 12; i++) { const x = (r() - 0.5) * 0.9, z = (r() - 0.5) * 0.9, h = 0.2 + r() * 0.2, s = ['a', 'b', 'c'][i % 3]; k.c(0.01, 0.012, h, '_leaf', x, h / 2, z, 0, 0, 5); for (let p = 0; p < 5; p++) { const a = p / 5 * TAU; k.s(0.04, s, x + Math.cos(a) * 0.04, h, z + Math.sin(a) * 0.04, 1, 0.4, 1); } k.s(0.025, '_yellow', x, h + 0.01, z); k.s(0.05, '_leaf', x + 0.03, h * 0.4, z, 1, 0.3, 0.6); }
  k.pop(); swayAnim(k, g, 0.04, 1.8);
});
def('tulips', 'Tulip row', 'plants', 'Shrubs & Flowers', { a: ['Tulips', TERRA, 'painted'], b: ['Planter', LWOOD, 'wood'] }, k => {
  k.b(1.2, 0.22, 0.36, 'b', 0, 0.11, 0, 0, 0.04); k.b(1.12, 0.02, 0.28, '_soil', 0, 0.22, 0, 0, 0.01);
  for (let i = 0; i < 7; i++) { const x = -0.48 + i * 0.16; k.c(0.01, 0.01, 0.3, '_leaf', x, 0.37, 0); k.m(latheG('tulip', [[0, 0], [0.045, 0.02], [0.05, 0.08], [0.035, 0.1], [0, 0.06]], 10), i % 2 ? 'a' : '_yellow', x, 0.5, 0); k.s(0.04, '_leaf', x + 0.03, 0.3, 0, 0.4, 1.2, 0.4); }
});
def('grass_patch', 'Grass patch', 'plants', 'Shrubs & Flowers', { a: ['Grass', '#7fae6c', 'painted'] }, k => {
  const r = mulberry(19), g = k.push(); for (let i = 0; i < 22; i++) { const x = (r() - 0.5) * 0.9, z = (r() - 0.5) * 0.9, h = 0.22 + r() * 0.25; const m = k.n(0.04, h, 'a', x, h / 2, z, 4); m.rotation.z = (r() - 0.5) * 0.4; } k.pop(); swayAnim(k, g, 0.05, 2);
}, { flat: true });
def('rock', 'Rock', 'plants', 'Garden', { a: ['Rock', '#B8B1A3', 'stone'], b: ['Moss', '#8fb67a', 'painted'] }, k => { const m = k.m(dodG(0.4), 'a', 0, 0.22, 0); m.scale.set(1.2, 0.7, 1); k.m(dodG(0.25), 'a', 0.45, 0.12, 0.15).scale.set(1, 0.7, 1); k.s(0.18, 'b', -0.1, 0.45, 0.0, 1.4, 0.3, 1.1); });
def('mushrooms', 'Mushrooms', 'plants', 'Garden', { a: ['Caps', TERRA, 'painted'], b: ['Stems', CREAM, 'painted'] }, k => {
  for (const [x, z, s] of [[0, 0, 1], [0.18, 0.1, 0.7], [-0.15, 0.12, 0.6], [0.05, -0.18, 0.5]]) { k.c(0.05 * s, 0.06 * s, 0.2 * s, 'b', x, 0.1 * s, z); k.m(G('mcap', () => new THREE.SphereGeometry(0.13, 18, 10, 0, TAU, 0, PI / 2)), 'a', x, 0.19 * s, z, 0, 0, 0, s, s * 0.9, s); for (let d = 0; d < 3; d++) k.s(0.018 * s, '_cream', x + Math.cos(d * 2) * 0.07 * s, 0.25 * s, z + Math.sin(d * 2) * 0.07 * s); }
}, { small: true });
def('water_lily', 'Water lilies', 'plants', 'Garden', { a: ['Pads', '#6aa05e', 'painted'], b: ['Flowers', CREAM, 'painted'] }, k => {
  const bob = k.push(); for (const [x, z, s] of [[0, 0, 1], [0.4, 0.2, 0.8], [-0.3, 0.3, 0.7], [0.1, -0.4, 0.75]]) { k.m(G('pad', () => new THREE.CylinderGeometry(0.22, 0.22, 0.02, 20, 1, false, 0.3, TAU - 0.3)), 'a', x, 0.02, z, 0, 0, 0, s, 1, s); }
  for (let p = 0; p < 6; p++) { const a = p / 6 * TAU; const m = k.s(0.06, 'b', Math.cos(a) * 0.05, 0.07, Math.sin(a) * 0.05, 0.6, 0.5, 1.2); m.rotation.y = -a; m.rotation.x = 0.5; } k.s(0.03, '_yellow', 0, 0.09, 0);
  k.pop(); k.anim(t => { bob.position.y = Math.sin(t * 1.4) * 0.015; });
}, { float: true, water: true, small: true });
def('veg_patch', 'Vegetable patch', 'plants', 'Garden', { a: ['Bed', WOOD, 'wood'] }, k => {
  for (const s of [-1, 1]) { k.b(1.8, 0.2, 0.08, 'a', 0, 0.1, s * 0.56, 0, 0.02); k.b(0.08, 0.2, 1.2, 'a', s * 0.88, 0.1, 0, 0, 0.02); }
  k.b(1.7, 0.16, 1.06, '_soil', 0, 0.08, 0, 0, 0.03);
  for (let i = 0; i < 5; i++) { k.s(0.12, '_green', -0.7 + i * 0.35, 0.22, -0.3, 1, 0.75, 1); k.s(0.08, '_leaf2', -0.7 + i * 0.35, 0.27, -0.3); }
  for (let i = 0; i < 7; i++) { k.n(0.03, 0.1, '_orange', -0.72 + i * 0.24, 0.17, 0.05, 8, PI); for (let l = 0; l < 3; l++) k.n(0.015, 0.14, '_leaf', -0.72 + i * 0.24 + (l - 1) * 0.02, 0.28, 0.05, 4); }
  for (let i = 0; i < 4; i++) { k.c(0.01, 0.01, 0.6, '_trunk', -0.6 + i * 0.4, 0.45, 0.35); k.s(0.11, '_leaf', -0.6 + i * 0.4, 0.55, 0.35, 1, 1.4, 1); k.s(0.04, '_red', -0.56 + i * 0.4, 0.5, 0.42); k.s(0.035, '_red', -0.64 + i * 0.4, 0.62, 0.4); }
}, { cover: true });
def('berry_bush', 'Fruit plant', 'plants', 'Garden', { a: ['Leaves', '#5f9a5a', 'painted'], b: ['Fruit', '#c95a4b', 'ceramic'], c: ['Pot', TERRA, 'ceramic'] }, k => {
  k.m(latheG('pot2', [[0, 0], [0.2, 0], [0.24, 0.3], [0.26, 0.32], [0, 0.32]]), 'c', 0, 0, 0); canopy(k, 'a', 0, 0.62, 0, 0.3, 5, 44, 1);
  const r = mulberry(7); for (let i = 0; i < 12; i++) { const a = r() * TAU, e = r() * 1.2 - 0.3; k.s(0.045, 'b', Math.cos(a) * Math.cos(e) * 0.36, 0.62 + Math.sin(e) * 0.3, Math.sin(a) * Math.cos(e) * 0.36); }
});
def('planter', 'Herb planter', 'plants', 'Garden', { a: ['Box', CREAM, 'ceramic'], b: ['Herbs', '#6fa463', 'painted'] }, k => {
  k.b(0.8, 0.34, 0.34, 'a', 0, 0.17, 0, 0, 0.05); k.b(0.72, 0.02, 0.26, '_soil', 0, 0.33, 0, 0, 0.01); for (let i = 0; i < 5; i++) canopy(k, 'b', -0.3 + i * 0.15, 0.42, 0, 0.08, 3, i + 2, 1.3);
}, { small: true });
