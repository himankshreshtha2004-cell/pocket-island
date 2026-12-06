/* ================= ANIMALS ================= */
const IRIS = {}; const irisMat = c => IRIS[c] || (IRIS[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, emissive: new THREE.Color(c), emissiveIntensity: 0.15 }));
const DOG = (n, c, o) => Object.assign({ n, fam: 'dog', sub: 'Dogs', c, body: [0.2, 0.17, 0.32], head: 0.15, snout: 'long', ears: 'floppy', tail: 'wag', leg: 0.14, lr: 0.045, mv: 'walk', sp: 0.9, snd: 'bark' }, o);
const CAT_ = (n, c, o) => Object.assign({ n, fam: 'cat', sub: 'Cats', c, body: [0.15, 0.13, 0.27], head: 0.13, snout: 'short', ears: 'pointy', tail: 'cat', leg: 0.12, lr: 0.035, mv: 'walk', sp: 0.7, snd: 'meow', belly: 1 }, o);
const BIRD = (n, c, o) => Object.assign({ n, fam: 'bird', sub: 'Birds', c, type: 'bird', bs: 0.5, mv: 'fly', sp: 2, snd: 'tweet' }, o);
const SPECIES = {
  dog: DOG('Labrador', ['#D9B57C', '#E9CFA0', '#6b5038'], { belly: 1 }),
  golden: DOG('Golden retriever', ['#D49A52', '#E6BE86', '#6b4a2e'], { body: [0.21, 0.17, 0.33], tail: 'plume', ruff: 1, belly: 1 }),
  beagle: DOG('Beagle', [WHITE, '#B0703F', '#3a3330'], { body: [0.17, 0.15, 0.27], head: 0.14, ears: 'long', leg: 0.12, lr: 0.04, saddle: 1, headPatch: 1 }),
  pug: DOG('Pug', ['#D8BD94', CREAM, '#3a3330'], { body: [0.17, 0.15, 0.2], head: 0.15, snout: 'pug', ears: 'fold', tail: 'curlUp', leg: 0.09, lr: 0.045, sp: 0.6 }),
  dachshund: DOG('Dachshund', ['#9a5a32', '#b8784a', '#3a2a20'], { body: [0.13, 0.12, 0.38], head: 0.12, ears: 'long', leg: 0.06, lr: 0.035, sp: 0.7 }),
  husky: DOG('Husky', ['#8d949a', WHITE, '#3f4542'], { body: [0.21, 0.18, 0.33], ears: 'pointy', tail: 'curlUp', leg: 0.15, mask: 1, belly: 1, eye: '#7fb8e0', sp: 1.1, snd: 'howl' }),
  poodle: DOG('Poodle', [WHITE, '#f2ece2', '#3a3330'], { body: [0.15, 0.14, 0.23], head: 0.13, tail: 'puff', leg: 0.17, lr: 0.03, poodle: 1 }),
  corgi: DOG('Corgi', ['#D98A45', WHITE, '#3a3330'], { body: [0.18, 0.15, 0.3], head: 0.14, ears: 'big', tail: 'stub', leg: 0.07, lr: 0.04, mask: 1, belly: 1 }),
  dalmatian: DOG('Dalmatian', [WHITE, WHITE, '#2f3432'], { body: [0.19, 0.16, 0.33], head: 0.14, leg: 0.17, lr: 0.04, spotsSmall: 1 }),
  gsd: DOG('German shepherd', ['#C08A52', '#d9b080', '#2f2a26'], { body: [0.21, 0.18, 0.35], ears: 'pointy', tail: 'bushy', leg: 0.16, saddle: 1, muzzleDark: 1 }),
  shiba: DOG('Shiba Inu', ['#D9823F', CREAM, '#3a3330'], { body: [0.18, 0.16, 0.27], head: 0.14, ears: 'pointy', tail: 'curlUp', leg: 0.13, lr: 0.04, mask: 1, belly: 1 }),
  desi_dog: DOG('Indian pariah', ['#C9925A', CREAM, '#5a4434'], { body: [0.17, 0.15, 0.3], head: 0.135, ears: 'pointy', tail: 'curlUp', leg: 0.17, lr: 0.035, belly: 1, sp: 1.0 }),
  cat: CAT_('Indie cat', ['#9a9a92', CREAM, '#5f625e'], { stripes: 1 }),
  tabby: CAT_('Orange tabby', ['#E0914A', CREAM, '#b05f2a'], { stripes: 1, eye: '#c9b04a' }),
  siamese: CAT_('Siamese', [CREAM, CREAM, '#5a4436'], { points: 1, eye: '#5fa8e0', belly: 0 }),
  persian: CAT_('Persian', [WHITE, WHITE, '#e7a48d'], { body: [0.17, 0.15, 0.25], head: 0.15, snout: 'flat', ears: 'small', tail: 'fluffy', ruff: 1, eye: '#d08a3a', leg: 0.1 }),
  maine_coon: CAT_('Maine coon', ['#8a6a4e', '#d9c6a8', '#3f3328'], { body: [0.19, 0.16, 0.33], head: 0.15, ears: 'tufts', tail: 'fluffy', ruff: 1, stripes: 1, leg: 0.14, lr: 0.04, eye: '#b9b04a' }),
  black_cat: CAT_('Black cat', ['#2f3230', '#3a3d3b', '#2f3230'], { eye: '#e0b84a', belly: 0 }),
  calico: CAT_('Calico', [WHITE, '#E0914A', '#2f3230'], { patches: 1, belly: 0, eye: '#b9b04a' }),
  bengal: CAT_('Bengal', ['#D9A55E', CREAM, '#4a3626'], { rosettes: 1, eye: '#9cc06a' }),
  scottish_fold: CAT_('Scottish fold', ['#a7adb0', CREAM, '#6f7578'], { body: [0.16, 0.14, 0.25], head: 0.145, ears: 'fold', eye: '#d0a040' }),
  ragdoll: CAT_('Ragdoll', [CREAM, WHITE, '#6b5a4d'], { body: [0.18, 0.15, 0.31], head: 0.15, points: 1, tail: 'fluffy', ruff: 1, eye: '#5fa8e0', leg: 0.13 }),
  sphynx: CAT_('Sphynx', ['#e6c3ad', '#e9cdb8', '#d9a58f'], { body: [0.13, 0.12, 0.26], ears: 'big', eye: '#9cc06a', belly: 0, tail: 'thin' }),
  pig: { n: 'Pig', sub: 'Farm', c: ['#E8B4A2', '#e09b88', '#d98a78'], body: [0.26, 0.22, 0.34], head: 0.17, snout: 'pig', ears: 'pigear', tail: 'curl', leg: 0.1, lr: 0.055, mv: 'walk', sp: 0.5, snd: 'oink' },
  piglet: { n: 'Baby pig', sub: 'Farm', c: ['#EDC0AF', '#e3a493', '#d98a78'], body: [0.15, 0.13, 0.19], head: 0.12, snout: 'pig', ears: 'pigear', tail: 'curl', leg: 0.07, lr: 0.035, mv: 'walk', sp: 0.75, snd: 'oink', pitch: 1.6 },
  rabbit: { n: 'Rabbit', sub: 'Farm', c: ['#EDE3D2', '#f7f0e4', '#e7a48d'], body: [0.15, 0.14, 0.19], head: 0.12, snout: 'tiny', ears: 'bunny', tail: 'puff', leg: 0.06, lr: 0.04, mv: 'hop', sp: 1.0, snd: 'squeak' },
  cow: { n: 'Cow', sub: 'Farm', c: [WHITE, CHAR, '#e9b9a8'], body: [0.3, 0.26, 0.48], head: 0.18, snout: 'muzzle', ears: 'side', horns: 1, tail: 'rope', leg: 0.22, lr: 0.06, mv: 'walk', sp: 0.4, snd: 'moo', spots: 1 },
  sheep: { n: 'Sheep', sub: 'Farm', c: ['#F4EEE2', '#4b4f4c', '#4b4f4c'], body: [0.26, 0.23, 0.33], head: 0.13, snout: 'short', ears: 'side', tail: 'puff', leg: 0.14, lr: 0.035, mv: 'walk', sp: 0.45, snd: 'baa', wool: 1, darkHead: 1 },
  goat: { n: 'Goat', sub: 'Farm', c: ['#DCCDB5', '#8a7a62', '#5a5048'], body: [0.2, 0.18, 0.32], head: 0.13, snout: 'muzzle', ears: 'side', goatHorns: 1, beard: 1, tail: 'wag', leg: 0.2, lr: 0.035, mv: 'walk', sp: 0.6, snd: 'baa', pitch: 1.3 },
  horse: { n: 'Horse', sub: 'Farm', c: ['#A0704A', '#4a3a2c', '#3a3330'], body: [0.28, 0.25, 0.55], head: 0.15, snout: 'horse', ears: 'pointy', tail: 'horse', mane: 1, leg: 0.36, lr: 0.055, mv: 'walk', sp: 0.8, snd: 'neigh', neck: 1 },
  deer: { n: 'Deer', sub: 'Wild', c: ['#B9835A', '#F5E9D3', '#4a3a2c'], body: [0.2, 0.18, 0.36], head: 0.13, snout: 'muzzle', ears: 'pointy', antlers: 1, tail: 'puff', leg: 0.3, lr: 0.035, mv: 'walk', sp: 0.7, snd: 'squeak', belly: 1, dots: 1, neck: 1 },
  panda: { n: 'Panda', sub: 'Wild', c: ['#F4EFE6', '#2f3432', '#2f3432'], body: [0.3, 0.28, 0.34], head: 0.21, snout: 'short', ears: 'round', tail: 'puff', leg: 0.12, lr: 0.08, mv: 'walk', sp: 0.35, snd: 'squeak', panda: 1 },
  capybara: { n: 'Capybara', sub: 'Wild', c: ['#A7805A', '#8e6a48', '#5e4a38'], body: [0.26, 0.21, 0.38], head: 0.17, snout: 'capy', ears: 'round', tail: 'none', leg: 0.1, lr: 0.06, mv: 'walk', sp: 0.35, snd: 'squeak', amph: 1 },
  squirrel: { n: 'Squirrel', sub: 'Wild', c: ['#C17A47', CREAM, '#5a4030'], body: [0.1, 0.1, 0.13], head: 0.085, snout: 'tiny', ears: 'pointy', tail: 'squirrel', leg: 0.05, lr: 0.025, mv: 'hop', sp: 1.3, snd: 'squeak', belly: 1, pitch: 2 },
  turtle: { n: 'Turtle', sub: 'Water', c: ['#6f9a5a', '#9a7a4a', '#c9b37a'], type: 'turtle', mv: 'walk', sp: 0.15, snd: 'squeak', amph: 1 },
  frog: { n: 'Frog', sub: 'Water', c: ['#7fae5f', '#e9e2a8', '#c9605b'], type: 'frog', mv: 'hop', sp: 0.7, snd: 'ribbit' },
  fish: { n: 'Fish', sub: 'Water', c: [MUST, CREAM, TERRA], type: 'fish', mv: 'fish', sp: 0.7, snd: 'blub' },
  duck: { n: 'Duck', sub: 'Water', c: [WHITE, '#E4B653', '#e8963f'], type: 'bird', bs: 1, mv: 'swim', sp: 0.5, snd: 'quack', duckBill: 1 },
  duckling: { n: 'Duckling', sub: 'Water', c: ['#F1D46B', '#F1D46B', '#e8963f'], type: 'bird', bs: 0.55, mv: 'swim', sp: 0.6, snd: 'peep', follow: 'duck', duckBill: 1 },
  swan: BIRD('Swan', [WHITE, '#f3efe6', '#e8963f'], { sub: 'Water', bs: 1.2, longNeck: 'swan', mv: 'swim', sp: 0.4, snd: 'honk', duckBill: 1 }),
  flamingo: BIRD('Flamingo', ['#EFA08E', '#f2b5a4', '#2f3432'], { bs: 1.0, longNeck: 'flamingo', longLegs: 1, mv: 'walk', amph: 1, sp: 0.4, snd: 'honk' }),
  chicken: { n: 'Chicken', sub: 'Farm', c: ['#F3ECDD', '#d0574a', '#e8a13f'], type: 'bird', bs: 0.95, comb: 1, mv: 'walk', sp: 0.6, snd: 'cluck', peck: 1 },
  chick: { n: 'Chick', sub: 'Farm', c: ['#F3D96E', '#F3D96E', '#e8a13f'], type: 'bird', bs: 0.5, mv: 'walk', sp: 0.7, snd: 'peep', peck: 1, follow: 'chicken' },
  bird: BIRD('Bluebird', [DUSTY, '#E8A15C', '#3f4542']),
  sparrow: BIRD('Sparrow', ['#9a7652', '#e4d6bd', '#5a4434'], { bs: 0.42, wingBar: '#5a4434' }),
  robin: BIRD('Robin', ['#7d6a5a', '#E07848', '#3f4542']),
  cardinal: BIRD('Cardinal', ['#C9443A', '#a8352e', '#e8a13f'], { crest: 1, mask: 1 }),
  pigeon: BIRD('Pigeon', ['#9aa0a6', '#7f8a92', '#d9837a'], { bs: 0.65, sp: 1.6, snd: 'coo', neckSheen: 1, peck: 1 }),
  crow: BIRD('Crow', ['#2f3432', '#3c4240', '#2a2e2c'], { bs: 0.7, snd: 'caw' }),
  kingfisher: BIRD('Kingfisher', ['#3f8fb8', '#E07848', '#2a2e2c'], { bs: 0.5, beak: 'long' }),
  budgie: BIRD('Budgie', ['#8cc65a', '#F1D46B', '#e9a54a'], { bs: 0.4, wingBar: '#3f4542' }),
  cockatiel: BIRD('Cockatiel', ['#a7a9a6', '#F1D46B', '#e9a54a'], { bs: 0.5, crest: 2, cheeks: 1, longTail: 1 }),
  parrot: BIRD('Ringneck parakeet', ['#5aa36a', '#d0574a', '#3f4542'], { bs: 0.75, longTail: 1, ring: 1, sp: 1.6, snd: 'squawk' }),
  macaw: BIRD('Macaw', ['#d0443a', '#3f78c8', '#F1D46B'], { bs: 0.95, longTail: 1, sp: 1.5, snd: 'squawk', wingTip: 1 }),
  toucan: BIRD('Toucan', ['#2f3432', WHITE, '#E8963F'], { bs: 0.8, beak: 'toucan', sp: 1.4, snd: 'squawk' }),
  owl: BIRD('Owl', ['#9a7652', '#e4d6bd', '#e8a13f'], { bs: 0.85, owl: 1, sp: 1.3, snd: 'hoot' }),
  peacock: BIRD('Peacock', ['#2f6fb0', '#3f9a6a', '#cfb24a'], { bs: 1.0, fan: 1, crest: 3, mv: 'walk', sp: 0.45, snd: 'squawk', longNeck: 'short' }),
  butterfly: { n: 'Butterfly', sub: 'Wild', c: [MUST, CHAR, TURQ], type: 'butterfly', mv: 'flutter', sp: 0.8, snd: 'none' }
};
function buildQuad(k, s) {
  const [bw, bh, bl] = s.body, L = s.leg, by = L + bh * 0.75, R = {};
  const legSlot = s.panda ? 'b' : (s.darkHead || s.points) ? 'c' : 'a';
  R.body = k.push(0, 0, 0);
  if (s.wool || s.poodle) { const r = mulberry(5); k.s(1, 'a', 0, by, 0, bw, bh, bl); for (let i = 0; i < (s.poodle ? 10 : 16); i++) { const a = r() * TAU, e = r() * 1.3 - 0.2; k.s((s.poodle ? 0.07 : 0.09) + r() * 0.04, 'a', Math.cos(a) * Math.cos(e) * bw * 0.95, by + Math.sin(e) * bh * 0.9, Math.sin(a) * Math.cos(e) * bl * 0.9); } }
  else k.s(1, 'a', 0, by, 0, bw, bh, bl);
  if (s.belly) k.s(1, 'b', 0, by - bh * 0.25, bl * 0.12, bw * 0.82, bh * 0.75, bl * 0.8);
  if (s.saddle) k.s(1, 'c', 0, by + bh * 0.32, -bl * 0.12, bw * 0.9, bh * 0.62, bl * 0.72);
  if (s.ruff) k.s(1, 'b', 0, by + bh * 0.2, bl * 0.72, bw * 0.95, bh * 0.95, bl * 0.3);
  if (s.spots) { const r = mulberry(3); for (let i = 0; i < 6; i++) { const a = r() * PI - PI / 2 + (i % 2) * PI, z = (r() - 0.5) * bl * 1.2; k.s(0.08 + r() * 0.05, 'b', Math.sin(a) * bw * 0.93, by + Math.cos(a) * bh * 0.5, z, 0.5, 1, 1.2).rotation.y = a; } }
  if (s.spotsSmall || s.rosettes) { const r = mulberry(s.rosettes ? 9 : 4); for (let i = 0; i < 18; i++) { const a = r() * TAU, e = (r() - 0.2) * 1.3, z = (r() - 0.5) * 1.6; const nx = Math.cos(a) * Math.cos(e), ny = Math.sin(e); k.s(s.rosettes ? 0.022 : 0.026, 'c', nx * bw * 0.97, by + ny * bh * 0.97, z * bl * 0.6, 1, 1, 1); } }
  if (s.stripes) for (let i = 0; i < 5; i++) k.s(1, 'c', 0, by + bh * 0.72, -bl * 0.62 + i * bl * 0.3, bw * 0.78, bh * 0.32, bl * 0.06);
  if (s.patches) { k.s(1, 'b', bw * 0.35, by + bh * 0.4, -bl * 0.25, bw * 0.6, bh * 0.6, bl * 0.45); k.s(1, 'c', -bw * 0.3, by + bh * 0.45, bl * 0.25, bw * 0.55, bh * 0.55, bl * 0.4); k.s(1, 'b', -bw * 0.2, by + bh * 0.3, -bl * 0.55, bw * 0.5, bh * 0.5, bl * 0.3); }
  if (s.dots) for (let i = 0; i < 6; i++) k.s(0.022, 'b', (i % 2 ? 1 : -1) * bw * 0.6, by + bh * 0.6, -bl * 0.4 + i * 0.12);
  if (s.panda) k.s(1, 'b', 0, by + bh * 0.1, bl * 0.2, bw * 1.02, bh * 0.5, bl * 0.35);
  if (s.mane) for (let i = 0; i < 6; i++) k.s(0.05, 'b', 0, by + bh * 0.85 + i * 0.05, bl * 0.55 + i * 0.05);
  R.legs = [];
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const g = k.push(x * bw * 0.55, L + 0.02, z * bl * 0.55); k.c(s.lr, s.lr * 0.9, L, legSlot, 0, -L / 2, 0, 0, 0, 10); k.s(s.lr * 1.08, s.panda ? 'b' : (s.points ? 'c' : s.mask || s.belly && s.fam === 'dog' ? 'b' : 'c'), 0, -L + s.lr * 0.4, s.lr * 0.25, 1, 0.7, 1.2); if (s.poodle) k.s(s.lr * 2.2, 'a', 0, -L + s.lr * 1.4, 0); k.pop(); R.legs.push(g); }
  const hz = bl * 0.9, hy = by + bh * (s.neck ? 1.3 : 0.55);
  if (s.neck) k.c(bw * 0.38, bw * 0.5, hy - by, 'a', 0, (hy + by) / 2, hz * 0.85, 0.45);
  R.head = k.push(0, hy, hz); const h = s.head, headSlot = s.darkHead ? 'c' : 'a';
  k.s(h, headSlot, 0, 0, 0, 1, 0.95, 1);
  if (s.mask) k.s(h * 0.78, 'b', 0, -h * 0.22, h * 0.32, 0.95, 0.75, 0.9);
  if (s.points) k.s(h * 0.6, 'c', 0, -h * 0.15, h * 0.55, 0.9, 0.85, 0.75);
  if (s.headPatch) k.s(h * 0.75, 'b', 0, h * 0.35, -h * 0.1, 1.05, 0.7, 1.05);
  if (s.poodle) k.s(h * 0.6, 'a', 0, h * 0.85, -h * 0.05);
  if (s.snout === 'long') { k.s(h * 0.55, s.muzzleDark ? 'c' : (s.mask ? 'b' : 'b'), 0, -h * 0.25, h * 0.85, 0.9, 0.7, 1.1); k.s(h * 0.2, '_black', 0, -h * 0.05, h * 1.38); }
  else if (s.snout === 'short') { k.s(h * 0.45, 'b', 0, -h * 0.35, h * 0.7, 1.1, 0.7, 0.8); k.s(h * 0.13, s.panda ? '_black' : 'c', 0, -h * 0.15, h * 0.98); }
  else if (s.snout === 'flat') { k.s(h * 0.42, 'b', 0, -h * 0.3, h * 0.72, 1.2, 0.7, 0.55); k.s(h * 0.1, 'c', 0, -h * 0.13, h * 0.92); }
  else if (s.snout === 'pug') { k.s(h * 0.55, 'c', 0, -h * 0.3, h * 0.72, 1.15, 0.85, 0.6); k.s(h * 0.18, '_black', 0, -h * 0.12, h * 1.02); for (const sg of [-1, 1]) k.s(h * 0.2, 'c', sg * h * 0.3, h * 0.35, h * 0.55, 1, 0.4, 0.7); }
  else if (s.snout === 'pig') { k.c(h * 0.38, h * 0.42, h * 0.3, 'b', 0, -h * 0.15, h * 0.95, PI / 2); for (const sg of [-1, 1]) k.s(h * 0.07, 'c', sg * h * 0.14, -h * 0.15, h * 1.11); }
  else if (s.snout === 'muzzle') { k.s(h * 0.6, 'b', 0, -h * 0.35, h * 0.75, 1, 0.75, 1); for (const sg of [-1, 1]) k.s(h * 0.06, '_black', sg * h * 0.2, -h * 0.25, h * 1.3); }
  else if (s.snout === 'horse') { k.m(capG(h * 0.5, h * 1.2), 'a', 0, -h * 0.3, h * 0.9, PI / 2 - 0.4); k.s(h * 0.5, 'b', 0, -h * 0.6, h * 1.5, 1, 0.8, 1); }
  else if (s.snout === 'capy') { k.b(h * 1.5, h * 1.2, h * 1.7, 'a', 0, -h * 0.15, h * 0.75, 0, h * 0.5); }
  else if (s.snout === 'tiny') { k.s(h * 0.35, 'b', 0, -h * 0.3, h * 0.75, 1.1, 0.8, 0.8); k.s(h * 0.12, 'c', 0, -h * 0.12, h * 0.98); }
  const ey = s.snout === 'capy' ? h * 0.35 : h * 0.18, ez = s.snout === 'capy' ? h * 0.6 : h * 0.8, ex = s.snout === 'capy' ? h * 0.55 : h * 0.42;
  for (const sg of [-1, 1]) { if (s.panda) k.s(h * 0.24, '_black', sg * ex, ey, ez * 0.95, 0.8, 1, 0.5); if (s.eye) k.s(h * 0.12, irisMat(s.eye), sg * ex, ey, ez - h * 0.01); k.s(h * (s.eye ? 0.07 : 0.1), '_eye', sg * ex, ey, ez + (s.eye ? h * 0.05 : 0)); k.s(h * 0.035, '_white', sg * ex + h * 0.03, ey + h * 0.04, ez + h * 0.09); }
  if (!s.panda && s.snout !== 'capy' && s.c[0] !== '#2f3230') for (const sg of [-1, 1]) k.s(h * 0.13, '_cheek', sg * h * 0.62, -h * 0.15, h * 0.62, 1, 0.6, 0.4);
  R.ears = [];
  const earSlot = s.points ? 'c' : (s.fam === 'dog' && (s.ears === 'floppy' || s.ears === 'long')) ? 'c' : 'a';
  for (const sg of [-1, 1]) {
    const e = k.push(sg * h * 0.55, h * 0.6, -h * 0.05); R.ears.push(e);
    if (s.ears === 'floppy') { const m = k.s(h * 0.38, s.fam === 'dog' && s.c[2] !== '#3a3330' ? 'a' : earSlot, sg * h * 0.25, -h * 0.5, 0, 0.45, 1.1, 0.75); m.rotation.z = sg * 0.3; }
    else if (s.ears === 'long') { const m = k.s(h * 0.42, 'c', sg * h * 0.28, -h * 0.75, 0.0, 0.4, 1.5, 0.8); m.rotation.z = sg * 0.15; }
    else if (s.ears === 'pointy' || s.ears === 'tufts' || s.ears === 'big' || s.ears === 'small') { const sc = s.ears === 'big' ? 1.45 : s.ears === 'small' ? 0.65 : 1; k.n(h * 0.32 * sc, h * 0.6 * sc, earSlot, 0, h * 0.15 * sc, 0, 10, 0, -sg * 0.3); k.n(h * 0.18 * sc, h * 0.35 * sc, '_pink', sg * -0.01, h * 0.12 * sc, h * 0.08, 8, 0, -sg * 0.3); if (s.ears === 'tufts') k.n(h * 0.06, h * 0.3, 'c', sg * h * 0.12, h * 0.6, 0, 6, 0, -sg * 0.5); }
    else if (s.ears === 'fold') { const m = k.s(h * 0.26, earSlot === 'a' ? 'c' : earSlot, 0, h * 0.02, h * 0.18, 1, 0.45, 0.9); m.rotation.x = 0.7; }
    else if (s.ears === 'bunny') { const m = k.p(h * 0.22, h * 1.5, 'a', 0, h * 0.9, 0, 0, -sg * 0.15); m.scale.set(1, 1, 0.55); k.p(h * 0.12, h * 1.2, '_pink', 0, h * 0.9, h * 0.08, 0, -sg * 0.15).scale.set(1, 1, 0.3); }
    else if (s.ears === 'round') k.s(h * 0.3, s.panda ? 'b' : 'a', 0, 0, 0, 1, 1, 0.6);
    else if (s.ears === 'side') k.s(h * 0.3, s.darkHead ? 'c' : 'a', sg * h * 0.3, -h * 0.35, 0, 1.4, 0.5, 0.8);
    else if (s.ears === 'pigear') k.n(h * 0.3, h * 0.45, 'a', 0, h * 0.05, h * 0.1, 3, 0.6, -sg * 0.5);
    if (s.horns) k.n(h * 0.1, h * 0.5, '_cream', sg * h * 0.05, h * 0.25, 0.0, 8, 0, -sg * 0.8);
    if (s.goatHorns) k.t(h * 0.35, h * 0.08, PI * 0.9, 'c', -sg * h * 0.1, h * 0.1, -h * 0.4, 0, PI / 2, 0);
    if (s.antlers) { k.c(h * 0.05, h * 0.06, h * 1.3, 'c', sg * h * 0.1, h * 0.65, 0, 0, -sg * 0.35); k.c(h * 0.04, h * 0.05, h * 0.6, 'c', sg * h * 0.3, h * 0.9, h * 0.1, -0.4, -sg * 0.9); k.c(h * 0.04, h * 0.05, h * 0.5, 'c', sg * h * 0.4, h * 1.25, -h * 0.05, 0.3, -sg * 0.6); }
    k.pop();
  }
  if (s.beard) k.n(h * 0.18, h * 0.5, 'b', 0, -h * 0.85, h * 0.75, 8, PI);
  if (s.mane) for (let i = 0; i < 4; i++) k.s(h * 0.25, 'b', 0, h * 0.75 - i * 0.03, -h * 0.25 - i * h * 0.35);
  k.pop();
  R.tail = k.push(0, by + bh * 0.3, -bl * 0.95); const tSlot = s.points ? 'c' : 'a';
  if (s.tail === 'wag') k.p(bw * 0.12, bh * 0.9, tSlot, 0, bh * 0.45, -bh * 0.2, -0.6);
  else if (s.tail === 'cat') { k.p(bw * 0.16, bl * 0.8, tSlot, 0, bl * 0.4, -bl * 0.15, -0.35); k.s(bw * 0.17, s.stripes ? 'c' : (s.points ? 'c' : 'b'), 0, bl * 0.82, -bl * 0.32); }
  else if (s.tail === 'thin') k.p(bw * 0.09, bl * 0.8, 'a', 0, bl * 0.4, -bl * 0.15, -0.35);
  else if (s.tail === 'fluffy') { const m = k.s(bw * 0.38, tSlot, 0, bl * 0.4, -bl * 0.2, 0.75, 1.6, 0.75); m.rotation.x = -0.5; }
  else if (s.tail === 'plume') { const m = k.s(bw * 0.25, 'a', 0, -bh * 0.1, -bh * 0.55, 0.7, 0.7, 2.0); m.rotation.x = 0.5; }
  else if (s.tail === 'bushy') { const m = k.s(bw * 0.25, 'a', 0, -bh * 0.3, -bh * 0.4, 0.75, 0.75, 1.9); m.rotation.x = 0.9; k.s(bw * 0.15, 'c', 0, -bh * 0.05, -bh * 0.2); }
  else if (s.tail === 'curlUp') k.t(bw * 0.28, bw * 0.12, PI * 1.25, 'a', 0, bw * 0.3, bw * 0.05, 0, PI / 2, -PI * 0.25);
  else if (s.tail === 'stub') k.s(bw * 0.15, 'a', 0, 0, 0);
  else if (s.tail === 'curl') k.t(bw * 0.12, bw * 0.04, TAU * 0.8, 'a', 0, bw * 0.05, -bw * 0.06, 0, PI / 2, 0);
  else if (s.tail === 'puff') k.s(bw * 0.3, s.wool || s.poodle ? 'a' : 'b', 0, 0, 0);
  else if (s.tail === 'rope') { k.c(0.015, 0.015, bh * 1.3, 'a', 0, -bh * 0.6, -0.02, 0.15); k.s(0.04, 'b', 0, -bh * 1.25, -0.1); }
  else if (s.tail === 'horse') k.p(bw * 0.18, bh * 1.2, 'b', 0, -bh * 0.5, -bh * 0.3, 0.5);
  else if (s.tail === 'squirrel') { k.s(bw * 0.55, 'a', 0, bh * 1.0, -bw * 0.4, 0.7, 1.4, 0.7); k.s(bw * 0.45, 'a', 0, bh * 2.1, -bw * 0.1, 0.7, 1, 0.8); }
  k.pop(); k.pop();
  return R;
}
function buildBird(k, s) {
  const b = s.bs, R = {}; R.body = k.push();
  const L = (s.longLegs ? 0.42 : 0.11) * b; R.legs = [];
  for (const sg of [-1, 1]) { const g = k.push(sg * 0.05 * b, L, 0); k.c(0.012 * b, 0.012 * b, L, 'c', 0, -L / 2, 0, 0, 0, 6); k.b(0.05 * b, 0.015 * b, 0.07 * b, 'c', 0, -L, 0.02 * b, 0, 0.007); k.pop(); R.legs.push(g); }
  if (s.owl) { k.s(0.16 * b, 'a', 0, L + 0.17 * b, 0, 1, 1.15, 0.95); k.s(0.12 * b, 'b', 0, L + 0.14 * b, 0.06 * b, 1, 1.1, 0.8); for (let i = 0; i < 4; i++) k.s(0.025 * b, 'a', (i % 2 ? 0.05 : -0.05) * b, L + (0.08 + i * 0.04) * b, 0.15 * b, 1.6, 0.5, 0.5); }
  else { k.s(0.15 * b, 'a', 0, L + 0.13 * b, 0, 1, 0.9, 1.25); k.s(0.11 * b, 'b', 0, L + 0.09 * b, 0.07 * b, 1, 0.8, 1); }
  let hy = L + (s.owl ? 0.37 : 0.3) * b, hz = (s.owl ? 0.02 : 0.13) * b;
  if (s.longNeck === 'flamingo') { const pts = [new THREE.Vector3(0, L + 0.2 * b, 0.12 * b), new THREE.Vector3(0, L + 0.42 * b, 0.22 * b), new THREE.Vector3(0, L + 0.6 * b, 0.05 * b), new THREE.Vector3(0, L + 0.78 * b, 0.16 * b)]; k.m(G('neckF' + b, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.035 * b, 8)), 'a', 0, 0, 0); hy = L + 0.8 * b; hz = 0.18 * b; }
  else if (s.longNeck === 'swan') { const pts = [new THREE.Vector3(0, L + 0.18 * b, 0.12 * b), new THREE.Vector3(0, L + 0.35 * b, 0.22 * b), new THREE.Vector3(0, L + 0.5 * b, 0.12 * b), new THREE.Vector3(0, L + 0.58 * b, 0.18 * b)]; k.m(G('neckS' + b, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.045 * b, 8)), 'a', 0, 0, 0); hy = L + 0.6 * b; hz = 0.2 * b; }
  else if (s.longNeck === 'short') { k.c(0.05 * b, 0.07 * b, 0.22 * b, 'a', 0, L + 0.3 * b, 0.12 * b, 0.3); hy = L + 0.44 * b; hz = 0.16 * b; }
  R.head = k.push(0, hy, hz); const hr = (s.owl ? 0.12 : 0.1) * b;
  k.s(hr, 'a', 0, 0, 0);
  if (s.owl) { k.s(hr * 0.85, 'b', 0, -hr * 0.05, hr * 0.45, 1.15, 1, 0.5); for (const sg of [-1, 1]) { k.n(hr * 0.25, hr * 0.6, 'a', sg * hr * 0.6, hr * 0.85, 0, 6, 0, -sg * 0.4); k.s(hr * 0.24, irisMat('#e8b84a'), sg * hr * 0.35, hr * 0.12, hr * 0.78); k.s(hr * 0.13, '_eye', sg * hr * 0.35, hr * 0.12, hr * 0.92); } k.n(hr * 0.12, hr * 0.3, 'c', 0, -hr * 0.18, hr * 0.92, 8, PI / 2 + 0.6); }
  else {
    if (s.beak === 'toucan') { k.s(hr * 0.8, 'c', 0, -hr * 0.1, hr * 1.6, 0.6, 0.75, 1.6); k.s(hr * 0.32, '_black', 0, -hr * 0.2, hr * 2.7, 0.6, 0.6, 0.8); }
    else if (s.beak === 'long') k.n(hr * 0.35, hr * 1.6, 'c', 0, -hr * 0.1, hr * 1.5, 10, PI / 2);
    else if (s.duckBill) k.s(hr * 0.45, 'c', 0, -hr * 0.2, hr * 1.1, 1.2, 0.45, 1.6);
    else if (s.longLegs) { const m = k.n(hr * 0.35, hr * 1.1, 'c', 0, -hr * 0.5, hr * 1.0, 10, PI / 2 + 0.9); }
    else k.n(hr * 0.4, hr, 'c', 0, -hr * 0.1, hr * 1.2, 10, PI / 2);
    for (const sg of [-1, 1]) { k.s(hr * 0.18, '_eye', sg * hr * 0.6, hr * 0.25, hr * 0.7); k.s(hr * 0.2, '_cheek', sg * hr * 0.75, -hr * 0.2, hr * 0.5, 1, 0.6, 0.6); if (s.cheeks) k.s(hr * 0.28, '_orange', sg * hr * 0.72, -hr * 0.1, hr * 0.42, 0.5, 1, 1); if (s.mask) k.s(hr * 0.3, '_black', sg * hr * 0.35, -hr * 0.05, hr * 0.82, 0.8, 0.8, 0.5); }
  }
  if (s.comb) { for (let i = 0; i < 3; i++) k.s(hr * 0.3, 'b', 0, hr, (0.4 - i * 0.4) * hr); k.s(hr * 0.25, 'b', 0, -hr * 0.7, hr, 0.6, 1.2, 0.6); }
  if (s.crest === 1 || s.crest === 2) for (let i = 0; i < 3; i++) k.n(hr * 0.25, hr * 1.2, s.crest === 2 ? 'b' : 'a', 0, hr * 1.2, -hr * 0.3 * i, 6, -0.5 - i * 0.3);
  if (s.crest === 3) for (let i = -1; i <= 1; i++) { k.c(hr * 0.03, hr * 0.03, hr * 0.8, 'c', i * hr * 0.2, hr * 1.3, -hr * 0.1, -0.2, i * 0.3); k.s(hr * 0.12, 'a', i * hr * 0.32, hr * 1.7, -hr * 0.2); }
  if (s.ring) k.t(hr * 0.75, hr * 0.12, TAU, '_black', 0, -hr * 0.75, -hr * 0.1, PI / 2 - 0.3);
  if (s.neckSheen) k.s(hr * 1.05, 'b', 0, -hr * 0.85, -hr * 0.1, 1, 0.7, 1);
  k.pop();
  R.wings = [];
  for (const sg of [-1, 1]) { const w = k.push(sg * 0.13 * b, L + 0.17 * b, 0.0); const wm = k.s(0.1 * b, s.n === 'Ringneck parakeet' ? 'a' : (s.wingTip || s.fan ? 'b' : 'a'), sg * 0.03 * b, -0.02 * b, -0.03 * b, 0.35, 0.75, 1.3); if (s.wingBar) k.s(0.06 * b, irisMat(s.wingBar), sg * 0.045 * b, -0.02 * b, -0.08 * b, 0.3, 0.4, 1.2); if (s.wingTip) k.s(0.07 * b, '_yellow', sg * 0.04 * b, -0.04 * b, -0.1 * b, 0.3, 0.6, 1.2); k.pop(); R.wings.push(w); }
  if (s.fan) {
    R.fan = k.push(0, L + 0.18 * b, -0.18 * b);
    for (let i = 0; i < 13; i++) { const a = (i / 12 - 0.5) * 2.4; const f = k.push(0, 0, 0); f.rotation.z = a; k.s(0.09 * b, 'b', 0, 0.42 * b, 0, 0.45, 1.0, 0.12); k.s(0.035 * b, 'c', 0, 0.62 * b, 0.012 * b, 1, 1, 0.35); k.s(0.018 * b, '_blue', 0, 0.62 * b, 0.022 * b, 1, 1, 0.35); k.c(0.008 * b, 0.008 * b, 0.4 * b, 'b', 0, 0.2 * b, 0); k.pop(); }
    k.pop(); R.fan.rotation.x = -0.25; R.fan.scale.set(0.35, 0.35, 0.6);
  }
  else if (s.longTail) { k.b(0.06 * b, 0.02 * b, 0.32 * b, 'b', 0, L + 0.12 * b, -0.3 * b, 0, 0.01).rotation.x = 0.4; k.b(0.05 * b, 0.02 * b, 0.26 * b, 'a', 0, L + 0.14 * b, -0.27 * b, 0, 0.01).rotation.x = 0.35; }
  else if (s.longNeck === 'swan') k.n(0.08 * b, 0.12 * b, 'a', 0, L + 0.2 * b, -0.18 * b, 6, -1.0);
  else k.n(0.07 * b, 0.12 * b, 'a', 0, L + 0.2 * b, -0.18 * b, 4, -1.2);
  k.pop(); return R;
}
function buildTurtle(k) { const R = {}; R.body = k.push(); R.legs = []; for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const g = k.push(x * 0.17, 0.08, z * 0.15); k.s(0.07, 'c', 0, -0.03, 0, 1.2, 0.6, 1); k.pop(); R.legs.push(g); }
  k.m(G('shell', () => new THREE.SphereGeometry(0.26, 24, 12, 0, TAU, 0, PI / 2)), 'a', 0, 0.08, 0, 0, 0, 0, 1, 0.75, 1.15); k.c(0.27, 0.27, 0.04, 'b', 0, 0.08, 0, 0, 0, 24).scale.set(1, 1, 1.15);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.s(0.06, 'b', Math.cos(a) * 0.13, 0.2, Math.sin(a) * 0.15, 1, 0.3, 1); } k.s(0.07, 'b', 0, 0.27, 0, 1, 0.3, 1);
  R.head = k.push(0, 0.12, 0.3); k.s(0.08, 'c', 0, 0, 0, 1, 0.9, 1.1); for (const s of [-1, 1]) k.s(0.014, '_eye', s * 0.045, 0.025, 0.06); k.pop(); k.n(0.04, 0.08, 'c', 0, 0.08, -0.3, 6, -PI / 2); k.pop(); return R; }
function buildFrog(k) { const R = {}; R.body = k.push(); R.legs = []; k.s(0.14, 'a', 0, 0.1, 0, 1.1, 0.75, 1.1); k.s(0.11, 'b', 0, 0.07, 0.04, 1, 0.6, 1);
  for (const s of [-1, 1]) { k.s(0.05, 'a', s * 0.07, 0.19, 0.06); k.s(0.025, '_eye', s * 0.08, 0.21, 0.1); const g = k.push(s * 0.12, 0.05, -0.05); k.s(0.06, 'a', 0, 0, 0, 0.8, 0.6, 1.6); k.s(0.035, 'a', s * 0.02, -0.03, 0.08, 1.3, 0.4, 1); k.pop(); R.legs.push(g); k.s(0.025, 'a', s * 0.08, 0.02, 0.12, 1, 0.5, 1.4); }
  k.t(0.04, 0.007, PI, 'c', 0, 0.09, 0.14, PI, 0, 0); R.head = k.push(0, 0.1, 0.1); k.pop(); k.pop(); return R; }
function buildFish(k) { const R = {}; R.body = k.push(); k.s(0.12, 'a', 0, 0, 0, 0.5, 0.8, 1.2); R.tail = k.push(0, 0, -0.13); k.m(G('fin', () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(-0.08, -0.1); s.quadraticCurveTo(-0.05, 0, -0.08, 0.1); s.lineTo(0, 0); const g = new THREE.ShapeGeometry(s); g.rotateY(PI / 2); return g; }), 'b', 0, 0, 0).material.side = THREE.DoubleSide; k.pop();
  k.n(0.05, 0.08, 'c', 0, 0.09, 0, 4, -0.5); for (const s of [-1, 1]) k.s(0.015, '_eye', s * 0.05, 0.02, 0.08); k.pop(); return R; }
function buildButterfly(k) { const R = {}; R.body = k.push(); k.p(0.012, 0.08, '_dark', 0, 0, 0, PI / 2); R.wings = [];
  for (const sg of [-1, 1]) { const w = k.push(0, 0, 0); const wm = G('bwing', () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.08, 0.1, 0.14, 0.04, 0.12, -0.01); s.bezierCurveTo(0.12, -0.06, 0.04, -0.09, 0, 0); const g = new THREE.ShapeGeometry(s, 10); g.rotateX(-PI / 2); return g; }); const m = k.m(wm, 'a', 0, 0, 0, 0, 0, 0, sg, 1, 1); m.material.side = THREE.DoubleSide; k.s(0.015, 'b', sg * 0.07, 0.003, 0.0, 1, 0.2, 1); k.s(0.012, 'c', sg * 0.05, 0.004, -0.04, 1, 0.2, 1); k.pop(); R.wings.push(w); }
  k.pop(); return R; }
for (const [id, s] of Object.entries(SPECIES)) {
  def(id, s.n, 'animals', s.sub, { a: ['Body', s.c[0], 'painted'], b: ['Markings', s.c[1], 'painted'], c: ['Details', s.c[2], 'painted'] }, k => {
    const R = s.type === 'bird' ? buildBird(k, s) : s.type === 'turtle' ? buildTurtle(k) : s.type === 'frog' ? buildFrog(k) : s.type === 'fish' ? buildFish(k) : s.type === 'butterfly' ? buildButterfly(k) : buildQuad(k, s);
    k.rig = R;
  }, { kind: 'animal', sp: s, small: true, fam: s.fam });
}
const FAMILY = fam => Object.keys(SPECIES).filter(id => SPECIES[id].fam === fam);

/* ================= PEOPLE ================= */
const SKINS = ['#F6D7BD', '#EBC3A0', '#D9A77F', '#C68C62', '#A86F4B', '#8A5638', '#6B4129', '#F2CFB0'];
const HAIRC = ['#2F2A26', '#5A3E2B', '#8A5A35', '#C58E52', '#E2C07D', '#B7B3AA', '#ECE8E0', '#7E3B2A', '#46504B', '#799CB8'];
const HAIRS = { short: 'Short', curly: 'Curly', bob: 'Bob', long: 'Long', ponytail: 'Ponytail', bun: 'Top bun', spiky: 'Tufty', bald: 'Bald', braids: 'Braids' };
const HATS = { none: 'None', cap: 'Cap', sun: 'Sun hat', beanie: 'Beanie', bucket: 'Bucket hat' };
const AGES = { child: 'Child', teen: 'Teen', adult: 'Adult', elder: 'Elder' };
const PERSON_SLOTS = { skin: ['Skin', SKINS[1], 'leather'], hair: ['Hair', HAIRC[1], 'fabric'], shirt: ['Top', TURQ, 'fabric'], pants: ['Bottoms', DUSTY, 'fabric'], shoes: ['Shoes', CHAR, 'leather'], extra: ['Hat & jacket', MUST, 'fabric'] };
function buildPerson(k, o) {
  const age = o.age || 'adult', sc = { child: 0.68, teen: 0.86, adult: 1, elder: 0.97 }[age];
  const R = {}; R.root = k.push(); R.root.scale.setScalar(sc);
  const LL = age === 'child' ? 0.26 : 0.33, hipY = LL + 0.05;
  R.body = k.push(0, 0, 0);
  R.legs = [];
  for (const sg of [-1, 1]) { const g = k.push(sg * 0.07, hipY, 0); k.c(0.05, 0.045, LL, o.shorts ? 'skin' : 'pants', 0, -LL / 2, 0, 0, 0, 12); if (o.shorts) k.c(0.058, 0.055, 0.12, 'pants', 0, -0.05, 0, 0, 0, 12); k.m(rbox(0.1, 0.07, 0.16, 0.035), 'shoes', 0, -LL + 0.02, 0.03); k.pop(); R.legs.push(g); }
  R.torso = k.push(0, hipY, 0);
  k.s(0.1, 'pants', 0, 0.02, 0, 1.25, 0.6, 0.95);
  if (o.skirt) k.n(0.2, 0.3, 'pants', 0, -0.08, 0, 20).rotation.x = PI;
  k.m(capG(0.12, 0.12, 16), 'shirt', 0, 0.16, 0, 0, 0, 0, 1, 1, 0.82);
  if (o.jacket) { k.m(G('jk', () => new THREE.CapsuleGeometry(0.128, 0.12, 4, 16, 1)), 'extra', 0, 0.16, -0.012, 0, 0, 0, 1.03, 1, 0.82); k.b(0.05, 0.22, 0.03, 'shirt', 0, 0.15, 0.1, 0, 0.015); }
  R.arms = [];
  for (const sg of [-1, 1]) { const g = k.push(sg * 0.15, 0.3, 0); k.c(0.042, 0.036, 0.24, o.jacket ? 'extra' : 'shirt', 0, -0.11, 0, 0, 0, 10); k.s(0.04, 'skin', 0, -0.25, 0); k.pop(); R.arms.push(g); }
  R.prop = k.push(0.17, 0.05, 0.08); k.pop(); R.arms[1].add(R.prop); R.prop.position.set(0, -0.27, 0.04);
  R.head = k.push(0, 0.38, 0); const hr = 0.17;
  k.c(0.04, 0.045, 0.06, 'skin', 0, -0.03, 0);
  k.s(hr, 'skin', 0, hr * 0.9, 0, 1, 0.96, 0.95);
  for (const sg of [-1, 1]) { k.s(0.016, '_eye', sg * 0.06, hr * 0.98, hr * 0.86); k.s(0.006, '_white', sg * 0.06 + 0.005, hr * 0.98 + 0.006, hr * 0.92); k.s(0.028, '_cheek', sg * 0.095, hr * 0.78, hr * 0.78, 1, 0.6, 0.4); k.s(0.03, 'skin', sg * hr * 0.98, hr * 0.85, 0); }
  k.t(0.028, 0.006, PI, '_dark', 0, hr * 0.72, hr * 0.9, PI, 0, 0); k.s(0.016, 'skin', 0, hr * 0.86, hr * 0.97);
  if (age === 'elder' || o.glasses) { for (const sg of [-1, 1]) k.t(0.035, 0.006, TAU, '_dark', sg * 0.062, hr * 0.98, hr * 0.92, 0, 0, 0); k.c(0.004, 0.004, 0.05, '_dark', 0, hr * 1.0, hr * 0.95, 0, PI / 2); }
  const hatOn = (o.hat || 'none') !== 'none'; let hs = o.hairStyle || 'short'; if (hatOn && (hs === 'curly' || hs === 'bun' || hs === 'spiky')) hs = 'short'; const H = 'hair';
  const cap = () => k.m(G('hcap', () => new THREE.SphereGeometry(hr * 1.06, 24, 12, 0, TAU, 0, PI * 0.55)), H, 0, hr * 0.92, -0.01, -0.25, 0, 0);
  if (hs === 'short') { cap(); k.s(hr * 0.5, H, 0.05, hr * 1.7, 0.08, 1.3, 0.5, 0.9); }
  else if (hs === 'curly') { cap(); const r = mulberry(4); for (let i = 0; i < 14; i++) { const a = r() * TAU, e = 0.2 + r() * 1.2; k.s(hr * 0.32, H, Math.cos(a) * Math.cos(e) * hr, hr * 0.95 + Math.sin(e) * hr, Math.sin(a) * Math.cos(e) * hr * 0.9 - 0.02); } }
  else if (hs === 'bob') { cap(); k.m(G('hbob', () => new THREE.SphereGeometry(hr * 1.12, 24, 14, PI / 2 + 1.0, TAU - 2.0, PI * 0.3, PI * 0.42)), H, 0, hr * 0.95, -0.02).scale.set(1, 1, 1); k.b(hr * 1.4, 0.05, 0.08, H, 0, hr * 1.55, hr * 0.7, 0, 0.025).rotation.x = -0.3; }
  else if (hs === 'long') { cap(); k.m(G('hlong', () => { const g = new THREE.CylinderGeometry(hr * 1.05, hr * 1.15, hr * 1.5, 20, 1, true, 1.0, TAU - 2.0); return g; }), H, 0, hr * 0.5, -0.01).material.side = THREE.DoubleSide; k.s(hr * 0.55, H, 0.06, hr * 1.65, 0.08, 1.3, 0.45, 0.9); }
  else if (hs === 'ponytail') { cap(); k.s(hr * 0.35, H, 0, hr * 1.2, -hr * 1.0); k.p(hr * 0.3, hr * 0.7, H, 0, hr * 0.7, -hr * 1.15, 0.3); k.t(0.03, 0.012, TAU, 'extra', 0, hr * 1.15, -hr * 0.95, 0.3); }
  else if (hs === 'bun') { cap(); k.s(hr * 0.45, H, 0, hr * 2.05, -0.03); }
  else if (hs === 'spiky') { cap(); for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; k.n(0.045, 0.12, H, Math.sin(a) * hr * 0.6, hr * 1.75, Math.cos(a) * hr * 0.4 - 0.02, 6, -0.3 + Math.cos(a) * 0.5, -Math.sin(a) * 0.6); } }
  else if (hs === 'braids') { cap(); for (const sg of [-1, 1]) for (let i = 0; i < 4; i++) k.s(0.038 - i * 0.003, H, sg * hr * 0.85, hr * 0.7 - i * 0.065, -0.03); }
  else if (hs === 'bald') { if (age === 'elder') for (const sg of [-1, 1]) k.s(hr * 0.35, H, sg * hr * 0.75, hr * 0.95, -hr * 0.3, 0.6, 0.8, 1); }
  const hat = o.hat || 'none';
  if (hat === 'cap') { k.m(G('capH', () => new THREE.SphereGeometry(hr * 1.1, 24, 12, 0, TAU, 0, PI / 2)), 'extra', 0, hr * 1.05, -0.01); k.b(hr * 1.2, 0.025, hr * 0.9, 'extra', 0, hr * 1.1, hr * 0.95, 0, 0.012).rotation.x = 0.15; }
  else if (hat === 'sun') { k.c(hr * 1.9, hr * 1.9, 0.02, 'extra', 0, hr * 1.4, 0, 0, 0, 28).rotation.x = -0.12; k.c(hr * 0.85, hr * 1.0, hr * 0.6, 'extra', 0, hr * 1.65, -0.02); k.c(hr * 1.01, hr * 1.01, 0.04, '_cream', 0, hr * 1.42, -0.02); }
  else if (hat === 'beanie') { k.m(G('bean', () => new THREE.SphereGeometry(hr * 1.1, 24, 12, 0, TAU, 0, PI * 0.52)), 'extra', 0, hr * 1.0, -0.01); k.c(hr * 1.1, hr * 1.1, 0.06, 'extra', 0, hr * 1.02, -0.01); k.s(0.05, '_cream', 0, hr * 2.15, 0); }
  else if (hat === 'bucket') { k.c(hr * 0.95, hr * 1.4, hr * 0.25, 'extra', 0, hr * 1.4, -0.01, 0, 0, 24); k.c(hr * 0.8, hr * 0.95, hr * 0.45, 'extra', 0, hr * 1.7, -0.01, 0, 0, 24); }
  k.pop(); k.pop(); k.pop(); k.pop();
  if (age === 'elder') R.torso.rotation.x = 0.12;
  return R;
}
const PEOPLE = [
  ['p_boy', 'Boy', 'Kids', { age: 'child', hairStyle: 'spiky', shorts: true }, { skin: SKINS[3], hair: HAIRC[0], shirt: MUST, pants: DUSTY, shoes: TERRA, extra: TURQ }],
  ['p_girl', 'Girl', 'Kids', { age: 'child', hairStyle: 'braids', skirt: true }, { skin: SKINS[1], hair: HAIRC[2], shirt: SAGE, pants: TERRA, shoes: CHAR, extra: MUST }],
  ['p_kid', 'Child', 'Kids', { age: 'child', hairStyle: 'curly', hat: 'cap' }, { skin: SKINS[5], hair: HAIRC[0], shirt: TERRA, pants: SANDC, shoes: WHITE, extra: TURQ }],
  ['p_teen', 'Teen', 'Kids', { age: 'teen', hairStyle: 'bob', jacket: true }, { skin: SKINS[0], hair: HAIRC[8], shirt: CREAM, pants: CHAR, shoes: WHITE, extra: SAGE }],
  ['p_man', 'Adult man', 'Adults', { age: 'adult', hairStyle: 'short' }, { skin: SKINS[2], hair: HAIRC[1], shirt: DUSTY, pants: '#5d6660', shoes: DWOOD, extra: MUST }],
  ['p_woman', 'Adult woman', 'Adults', { age: 'adult', hairStyle: 'ponytail' }, { skin: SKINS[4], hair: HAIRC[0], shirt: SAGE, pants: CREAM, shoes: CHAR, extra: SAGE }],
  ['p_gardener', 'Gardener', 'Adults', { age: 'adult', hairStyle: 'long', hat: 'sun' }, { skin: SKINS[6], hair: HAIRC[0], shirt: SAGE, pants: '#8a7a62', shoes: DWOOD, extra: SANDC }],
  ['p_surfer', 'Beach goer', 'Adults', { age: 'adult', hairStyle: 'curly', shorts: true, hat: 'bucket' }, { skin: SKINS[3], hair: HAIRC[4], shirt: TURQ, pants: MUST, shoes: CREAM, extra: CREAM }],
  ['p_grandpa', 'Grandpa', 'Elders', { age: 'elder', hairStyle: 'bald', jacket: true }, { skin: SKINS[1], hair: HAIRC[6], shirt: CREAM, pants: '#6b6458', shoes: DWOOD, extra: '#8a9b7c' }],
  ['p_grandma', 'Grandma', 'Elders', { age: 'elder', hairStyle: 'bun', skirt: true }, { skin: SKINS[4], hair: HAIRC[5], shirt: DUSTY, pants: SAGE, shoes: CHAR, extra: TERRA }]
];
for (const [id, n, sub, opts, cols] of PEOPLE) {
  const slots = {}; for (const [kk, v] of Object.entries(PERSON_SLOTS)) slots[kk] = [v[0], cols[kk], v[2]];
  def(id, n, 'people', sub, slots, (k, rec) => { k.rig = buildPerson(k, Object.assign({}, opts, rec && rec.opts || {})); }, { kind: 'person', opts, small: true });
}
