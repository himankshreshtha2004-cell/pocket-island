/* ================= TERRAIN ================= */
const N = 30, HU = 0.4, WATER_Y = 0.0, BOTTOM = -1.3, MAXH = 6;
const TT = {
  g: { name: 'Grass', top: '#7FAA65', side: '#B89B74', lip: 0.1, det: 'leather' },
  m: { name: 'Meadow', top: '#9DBE72', side: '#B89B74', lip: 0.1, det: 'leather' },
  s: { name: 'Sand', top: '#E6D2A2', side: '#D8C291', lip: 0.03, det: 'sand', off: -0.12 },
  r: { name: 'Stone', top: '#BDB8AC', side: '#A39E92', lip: 0.03, det: 'stone' },
  d: { name: 'Dirt path', top: '#CFAB7E', side: '#B08B60', lip: 0.04, det: 'stone', off: -0.03 },
  k: { name: 'Wood deck', top: '#BE9163', side: '#9A6F47', lip: 0.04, det: 'planks', off: 0.04 },
  w: { name: 'Water' }
};
const terr = { t: new Array(N * N).fill('w'), h: new Uint8Array(N * N) };
const tIdx = (i, j) => j * N + i;
const inB = (i, j) => i >= 0 && j >= 0 && i < N && j < N;
const cellOf = (x, z) => { const i = Math.floor(x + N / 2), j = Math.floor(z + N / 2); return inB(i, j) ? [i, j] : null; };
const cellCenter = (i, j) => [i - N / 2 + 0.5, j - N / 2 + 0.5];
function cellTop(i, j) { const k = tIdx(i, j), t = terr.t[k]; if (t === 'w') return WATER_Y - 0.6; return terr.h[k] * HU + (TT[t].off || 0) - 0.08; }
function isLand(x, z) { const c = cellOf(x, z); return !!c && terr.t[tIdx(c[0], c[1])] !== 'w'; }
function groundY(x, z) { const c = cellOf(x, z); if (!c) return WATER_Y; const t = terr.t[tIdx(c[0], c[1])]; return t === 'w' ? WATER_Y : cellTop(c[0], c[1]); }
function cellType(x, z) { const c = cellOf(x, z); return c ? terr.t[tIdx(c[0], c[1])] : 'w'; }
const encodeTerrain = () => terr.t.join('') + '|' + Array.from(terr.h).join('');
function decodeTerrain(s) { if (typeof s !== 'string') return false; const [a, b] = s.split('|'); if (!a || !b || a.length !== N * N || b.length !== N * N) return false; for (let k = 0; k < N * N; k++) { terr.t[k] = TT[a[k]] ? a[k] : 'w'; terr.h[k] = clamp(+b[k] || 0, 0, MAXH); if (terr.t[k] !== 'w' && terr.h[k] < 1) terr.h[k] = 1; } return true; }

function generateIsland() {
  const r = mulberry(1234);
  const ph = [r() * TAU, r() * TAU, r() * TAU];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const [x, z] = cellCenter(i, j), a = Math.atan2(z, x), d = Math.hypot(x * 0.96, z * 1.08);
    const R = 11.3 + 1.3 * Math.sin(3 * a + ph[0]) + 0.8 * Math.sin(5 * a + ph[1]) + 0.5 * Math.sin(8 * a + ph[2]);
    const k = tIdx(i, j);
    if (d < R) { terr.t[k] = R - d < 1.7 ? 's' : 'g'; terr.h[k] = 1; } else { terr.t[k] = 'w'; terr.h[k] = 0; }
  }
  const set = (x0, x1, z0, z1, t, h, onlyLand = true) => { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const c = cellOf(x + 0.5, z + 0.5); if (!c) continue; const k = tIdx(c[0], c[1]); if (onlyLand && terr.t[k] === 'w') continue; if (t) terr.t[k] = t; if (h != null) terr.h[k] = h; } };
  // hill + cliff in the north-west
  set(-9, 0, -11, -5, 'g', 2);
  set(-7, -2, -11, -7, 'r', 3);
  set(-6, -4, -11, -8, 'g', 4);
  set(-8, -8, -9, -7, 'r', 2);
  // pond fed by the waterfall
  set(-6, -3, -6, -4, 'w', 0);
  set(-5, -4, -3, -3, 'w', 0);
  // meadows
  set(4, 7, -8, -5, 'm', 1); set(-10, -7, 1, 3, 'm', 1);
  // dirt paths
  set(2, 2, 2, 6, 'd', 1); set(3, 6, 6, 6, 'd', 1); set(-2, 1, 2, 2, 'd', 1); set(-2, -2, -2, 1, 'd', 1);
  for (let k = 0; k < N * N; k++) if (terr.t[k] === 's' && terr.h[k] > 1) terr.h[k] = 1;
}

/* terrain meshes: one InstancedMesh per (type,height) with baked top/side colours */
const terrRoot = new THREE.Group(); scene.add(terrRoot);
const tMeshes = new Map(); const tMats = {};
function planksTex() { return canvasTex('planks', 128, (g, s) => { g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 32) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y, s, 2); for (let x = (y / 32) % 2 * 40; x < s; x += 80) g.fillRect(x, y, 2, 32); } }); }
function sandTex() { return canvasTex('sand', 128, (g, s) => { g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); noiseFill(g, s, 0.85, 1, 260, 0.4, 1.2, mulberry(9)); }); }
function terrMat(t) {
  if (tMats[t]) return tMats[t];
  const d = TT[t].det, map = d === 'planks' ? planksTex() : d === 'sand' ? sandTex() : detailTex(d);
  return (tMats[t] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, map, envMapIntensity: 0.35 }));
}
function terrGeo(t, h) {
  return G(`terr${t}${h}`, () => {
    const top = h * HU + (TT[t].off || 0) - 0.08, H = top - BOTTOM;
    const g = new RoundedBoxGeometry(1.0, H, 1.0, 2, 0.035); g.translate(0, BOTTOM + H / 2, 0);
    const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
    const ct = new THREE.Color(TT[t].top), cs = new THREE.Color(TT[t].side), cd = cs.clone().multiplyScalar(0.62), tmp = new THREE.Color();
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v);
      if (y > top - TT[t].lip) tmp.copy(ct); else tmp.copy(cs).lerp(cd, clamp((top - TT[t].lip - y) / 1.6, 0, 1));
      col.set([tmp.r, tmp.g, tmp.b], v * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  });
}
// decorations
const tuftGeo = (() => { const parts = []; for (let i = 0; i < 4; i++) { const c = new THREE.ConeGeometry(0.03, 0.2 + i * 0.03, 4); c.translate(0, 0.1, 0); c.rotateZ((i - 1.5) * 0.25); c.rotateY(i * 1.3); c.translate((i - 1.5) * 0.035, 0, (i % 2) * 0.03); parts.push(c); } return mergeGeometries(parts); })();
const tuftMat = new THREE.MeshStandardMaterial({ roughness: 0.9, envMapIntensity: 0.3 });
const swayU = { uTime: { value: 0 } };
tuftMat.onBeforeCompile = sh => { sh.uniforms.uTime = swayU.uTime; sh.uniforms.uSnow = SNOW_U; sh.fragmentShader = 'uniform float uSnow;\n' + sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93,0.95,1.0), min(1.0, uSnow * 1.3) * 0.8);'); sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float sw = sin(uTime*1.7 + instanceMatrix[3][0]*0.8 + instanceMatrix[3][2]*0.6);\n transformed.x += sw*0.05*position.y/0.25; transformed.z += cos(uTime*1.3+instanceMatrix[3][0])*0.02*position.y/0.25;'); };
const MAXT = 3400, MAXF = 1400, MAXP = 500;
const tufts = new THREE.InstancedMesh(tuftGeo, tuftMat, MAXT); tufts.receiveShadow = true; tufts.frustumCulled = false; scene.add(tufts);
const flowerGeo = (() => { const s = new THREE.SphereGeometry(0.055, 8, 6); s.translate(0, 0.21, 0); const st = new THREE.CylinderGeometry(0.008, 0.008, 0.2, 4); st.translate(0, 0.1, 0); return mergeGeometries([s, st]); })();
const flowers = new THREE.InstancedMesh(flowerGeo, new THREE.MeshStandardMaterial({ roughness: 0.7 }), MAXF); flowers.frustumCulled = false; scene.add(flowers);
const pebbles = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.07, 0), new THREE.MeshStandardMaterial({ color: '#cfc6b4', roughness: 0.9 }), MAXP); pebbles.castShadow = true; pebbles.frustumCulled = false; scene.add(pebbles);
const FLOWERC = ['#E4B653', '#F5E9D3', '#CA8060', '#799CB8', '#e9d36b', '#ffffff', '#c98fb0'].map(c => new THREE.Color(c));
const GRASSC = ['#7fae6c', '#93bb76', '#6f9f62', '#a3c27f'].map(c => new THREE.Color(c));

let coveredCells = new Set();
function rebuildTerrain() {
  const buckets = new Map();
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = tIdx(i, j), t = terr.t[k]; if (t === 'w') continue;
    const key = t + terr.h[k]; if (!buckets.has(key)) buckets.set(key, []); buckets.get(key).push([i, j]);
  }
  for (const [key, im] of tMeshes) if (!buckets.has(key)) { terrRoot.remove(im); im.dispose(); tMeshes.delete(key); }
  const m4 = new THREE.Matrix4(), c = new THREE.Color();
  for (const [key, cells] of buckets) {
    let im = tMeshes.get(key);
    if (!im || im.count < cells.length && im.instanceMatrix.count < cells.length) {
      if (im) { terrRoot.remove(im); im.dispose(); }
      im = new THREE.InstancedMesh(terrGeo(key[0], +key.slice(1)), terrMat(key[0]), Math.max(cells.length + 40, 64));
      im.receiveShadow = true; im.castShadow = true; im.userData.terrain = true; terrRoot.add(im); tMeshes.set(key, im);
    }
    im.count = cells.length;
    cells.forEach(([i, j], n) => {
      const [x, z] = cellCenter(i, j); m4.makeTranslation(x, 0, z); im.setMatrixAt(n, m4);
      const r = mulberry(i * 97 + j * 13)(); c.setScalar(0.975 + r * 0.04); im.setColorAt(n, c);
    });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.computeBoundingSphere();
  }
  rebuildDecor(); rebuildMask();
}
function rebuildDecor() {
  let nt = 0, nf = 0, np = 0; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = tIdx(i, j), t = terr.t[k]; if (t === 'w' || coveredCells.has(k)) continue;
    const r = mulberry(i * 131 + j * 71 + 5), [cx, cz] = cellCenter(i, j), y = cellTop(i, j);
    if (t === 'g' || t === 'm') {
      const n = t === 'm' ? 4 : 3;
      for (let a = 0; a < n && nt < MAXT; a++) { p.set(cx + (r() - 0.5) * 0.85, y, cz + (r() - 0.5) * 0.85); e.set(0, r() * TAU, 0); q.setFromEuler(e); const sc = 0.7 + r() * 0.7; s.set(sc, sc * (0.8 + r() * 0.5), sc); m4.compose(p, q, s); tufts.setMatrixAt(nt, m4); tufts.setColorAt(nt, GRASSC[Math.floor(r() * 4)]); nt++; }
      const nfl = t === 'm' ? 3 : (r() < 0.18 ? 1 : 0);
      for (let a = 0; a < nfl && nf < MAXF; a++) { p.set(cx + (r() - 0.5) * 0.8, y, cz + (r() - 0.5) * 0.8); q.identity(); const sc = 0.8 + r() * 0.5; s.set(sc, sc, sc); m4.compose(p, q, s); flowers.setMatrixAt(nf, m4); flowers.setColorAt(nf, FLOWERC[Math.floor(r() * FLOWERC.length)]); nf++; }
    } else if ((t === 's' || t === 'r') && r() < 0.35 && np < MAXP) {
      p.set(cx + (r() - 0.5) * 0.8, y + 0.02, cz + (r() - 0.5) * 0.8); e.set(r() * 3, r() * 3, r()); q.setFromEuler(e); const sc = 0.6 + r() * 1.1; s.set(sc, sc * 0.6, sc); m4.compose(p, q, s); pebbles.setMatrixAt(np++, m4);
    }
  }
  tufts.count = nt; flowers.count = nf; pebbles.count = np;
  for (const im of [tufts, flowers, pebbles]) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
}

/* land mask for shoreline foam + shallow water */
const MR = N * 4;
const maskData = new Uint8Array(MR * MR);
const maskTex = new THREE.DataTexture(maskData, MR, MR, THREE.RedFormat, THREE.UnsignedByteType);
maskTex.magFilter = maskTex.minFilter = THREE.LinearFilter; maskTex.needsUpdate = true;
function rebuildMask() {
  const a = new Float32Array(MR * MR), b = new Float32Array(MR * MR);
  for (let y = 0; y < MR; y++) for (let x = 0; x < MR; x++) a[y * MR + x] = terr.t[tIdx(x >> 2, y >> 2)] !== 'w' ? 1 : 0;
  const blur = (src, dst, rad, horiz) => { for (let y = 0; y < MR; y++) for (let x = 0; x < MR; x++) { let s = 0, n = 0; for (let d = -rad; d <= rad; d++) { const xx = horiz ? x + d : x, yy = horiz ? y : y + d; if (xx < 0 || yy < 0 || xx >= MR || yy >= MR) { n++; continue; } s += src[yy * MR + xx]; n++; } dst[y * MR + x] = s / n; } };
  for (let it = 0; it < 2; it++) { blur(a, b, 5, true); blur(b, a, 5, false); }
  for (let k = 0; k < MR * MR; k++) maskData[k] = Math.round(clamp(a[k], 0, 1) * 255);
  maskTex.needsUpdate = true;
}

/* ocean */
const oceanU = Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), {
  uTime: { value: 0 }, uMask: { value: maskTex }, uN: { value: N },
  uDeep: { value: new THREE.Color('#2f8fa6') }, uShallow: { value: new THREE.Color('#7fd6d2') }, uFoam: { value: new THREE.Color('#f7fbf6') },
  uSunDir: { value: new THREE.Vector3(0.5, 0.6, 0.3) }, uSunCol: { value: new THREE.Color('#fff4d6') }, uSky: { value: new THREE.Color('#bfe3ee') }, uIce: { value: 0 }
});
const ocean = new THREE.Mesh((() => { const g = new THREE.PlaneGeometry(240, 240, 180, 180); g.rotateX(-PI / 2); return g; })(), new THREE.ShaderMaterial({
  uniforms: oceanU, transparent: true, fog: true, depthWrite: false,
  vertexShader: `uniform float uTime; uniform sampler2D uMask; uniform float uN; varying vec3 vW; varying float vM; varying vec3 vNr;
  #include <fog_pars_vertex>
  float wv(vec2 p){ return sin(p.x*0.55+uTime*0.9)*0.05 + sin(p.y*0.75-uTime*1.05)*0.04 + sin((p.x+p.y)*1.4+uTime*1.8)*0.018; }
  void main(){ vec3 p=position; vec2 uv=(p.xz+uN*0.5)/uN; float m=0.0; if(uv.x>0.0&&uv.x<1.0&&uv.y>0.0&&uv.y<1.0) m=texture2D(uMask,uv).r;
   float amp=1.0-smoothstep(0.3,0.85,m)*0.85; p.y+=wv(p.xz)*amp; float e=0.12;
   float dx=(wv(p.xz+vec2(e,0.))-wv(p.xz-vec2(e,0.)))/(2.*e)*amp; float dz=(wv(p.xz+vec2(0.,e))-wv(p.xz-vec2(0.,e)))/(2.*e)*amp;
   vNr=normalize(vec3(-dx,1.,-dz)); vM=m; vec4 wp=modelMatrix*vec4(p,1.); vW=wp.xyz; vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`,
  fragmentShader: `uniform float uTime; uniform float uIce; uniform vec3 uDeep,uShallow,uFoam,uSunDir,uSunCol,uSky; varying vec3 vW; varying float vM; varying vec3 vNr;
  #include <fog_pars_fragment>
  void main(){ vec3 V=normalize(cameraPosition-vW); float m=vM; float sh=smoothstep(0.02,0.5,m);
   float far=smoothstep(14.0,60.0,length(vW.xz)); vec3 col=mix(mix(uDeep,uShallow,sh), uDeep*0.8, far*0.6);
   float cst=sin(vW.x*2.6+uTime*1.2+sin(vW.z*1.7+uTime))*sin(vW.z*2.3-uTime*0.9+sin(vW.x*1.3)); col+=vec3(0.9,1.0,0.95)*max(cst,0.0)*0.12*sh;
   float band=smoothstep(0.14,0.3,m)*(1.0-smoothstep(0.42,0.52,m)); float rp=0.5+0.5*sin(m*40.0-uTime*2.0); float foam=band*smoothstep(0.45,0.95,rp);
   foam=foam*0.7+smoothstep(0.47,0.53,m)*0.9; col=mix(col,uFoam,clamp(foam,0.0,1.0)*0.85);
   float fr=pow(1.0-max(dot(V,vNr),0.0),3.0); col=mix(col,uSky,fr*0.5);
   vec3 L=normalize(uSunDir); vec3 H=normalize(L+V); col+=uSunCol*pow(max(dot(vNr,H),0.0),160.0)*1.3;
   float ice=uIce*smoothstep(0.6,0.78,m); col=mix(col,vec3(0.86,0.93,0.97)+vec3(0.06)*sin(vW.x*3.0+vW.z*2.0),ice*0.9);
   float a=mix(0.94,0.66,sh); a=max(a,clamp(foam,0.0,1.0)); a=max(a,ice*0.95);
   gl_FragColor=vec4(col,a);
   #include <colorspace_fragment>
   #include <fog_fragment>
  }`
}));
ocean.renderOrder = 2; scene.add(ocean);
const seabed = (() => {
  const g = new THREE.PlaneGeometry(240, 240, 60, 60); g.rotateX(-PI / 2);
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3), c1 = new THREE.Color('#dcc896'), c2 = new THREE.Color('#5fa7a8'), c3 = new THREE.Color('#2b6a80'), t = new THREE.Color();
  for (let v = 0; v < pos.count; v++) { const d = Math.hypot(pos.getX(v), pos.getZ(v)); t.copy(c1).lerp(c2, smooth(11, 18, d)).lerp(c3, smooth(18, 45, d)); col.set([t.r, t.g, t.b], v * 3); pos.setY(v, -1.2 - smooth(12, 40, d) * 2.5); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); setSnowK(m.material, 0); m.receiveShadow = true; scene.add(m); return m;
})();

/* heightfield ray march (fast terrain picking) */
const _rp = new THREE.Vector3();
function rayTerrain(ray, maxT = 400) {
  const o = ray.origin, d = ray.direction; if (d.y >= -1e-4) return null;
  const top = MAXH * HU + 0.2; let t = Math.max(0, (o.y - top) / -d.y); const tEnd = Math.min(maxT, (o.y - WATER_Y) / -d.y);
  const hAt = (x, z) => groundY(x, z);
  let prev = t;
  for (; t <= tEnd; t += 0.04) {
    _rp.copy(d).multiplyScalar(t).add(o);
    if (_rp.y <= hAt(_rp.x, _rp.z)) { let a = prev, b = t; for (let k = 0; k < 8; k++) { const mid = (a + b) / 2; _rp.copy(d).multiplyScalar(mid).add(o); if (_rp.y <= hAt(_rp.x, _rp.z)) b = mid; else a = mid; } _rp.copy(d).multiplyScalar(b).add(o); return { point: _rp.clone(), t: b, water: !isLand(_rp.x, _rp.z) }; }
    prev = t;
  }
  if (tEnd > 0 && tEnd <= maxT) { _rp.copy(d).multiplyScalar(tEnd).add(o); return { point: _rp.clone(), t: tEnd, water: true }; }
  return null;
}
