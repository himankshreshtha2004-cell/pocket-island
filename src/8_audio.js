/* ================= AUDIO (all synthesized) ================= */
const AUD = { ctx: null, muted: false, music: true, sfx: true, musicV: 0.45, sfxV: 0.7, nodes: {} };
try { const p = JSON.parse(LS.get('pocketIsland.audio') || 'null'); if (p) Object.assign(AUD, { muted: !!p.muted, music: p.music !== false, sfx: p.sfx !== false, musicV: p.musicV ?? 0.45, sfxV: p.sfxV ?? 0.7 }); } catch (e) { }
const saveAudioPrefs = () => LS.set('pocketIsland.audio', JSON.stringify({ muted: AUD.muted, music: AUD.music, sfx: AUD.sfx, musicV: AUD.musicV, sfxV: AUD.sfxV }));
function noiseBuf(ctx, sec, brown) { const n = ctx.sampleRate * sec, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; } return b; }
function audioWake() {
  if (AUD.ctx) { if (AUD.ctx.state === 'suspended') AUD.ctx.resume().catch(() => { }); return; }
  let ctx; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  AUD.ctx = ctx; const N = AUD.nodes;
  N.master = ctx.createGain(); N.master.connect(ctx.destination);
  N.music = ctx.createGain(); N.music.connect(N.master); N.fx = ctx.createGain(); N.fx.connect(N.master); N.amb = ctx.createGain(); N.amb.connect(N.fx);
  N.verb = ctx.createConvolver(); { const len = ctx.sampleRate * 2.2, b = ctx.createBuffer(2, len, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); } N.verb.buffer = b; }
  N.verbG = ctx.createGain(); N.verbG.gain.value = 0.32; N.verb.connect(N.verbG); N.verbG.connect(N.music);
  // ocean: brown noise swelling
  const brown = noiseBuf(ctx, 6, true), white = noiseBuf(ctx, 3, false);
  const loop = (buf, f, q, type = 'lowpass') => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(); s.connect(fl); fl.connect(g); g.connect(N.amb); s.start(); return { g, fl }; };
  N.ocean = loop(brown, 520, 0.4); N.wind = loop(white, 700, 0.6, 'bandpass'); N.rain = loop(white, 2600, 0.3, 'highpass'); N.fall = loop(white, 1400, 0.4, 'bandpass');
  N.ocean.g.gain.value = 0.0; N.wind.g.gain.value = 0; N.rain.g.gain.value = 0; N.fall.g.gain.value = 0;
  applyAudio(); scheduleMusic();
}
function applyAudio() { if (!AUD.ctx) return; const N = AUD.nodes, t = AUD.ctx.currentTime; N.master.gain.setTargetAtTime(AUD.muted ? 0 : 0.9, t, 0.1); N.music.gain.setTargetAtTime(AUD.music ? AUD.musicV * 0.5 : 0, t, 0.2); N.fx.gain.setTargetAtTime(AUD.sfx ? AUD.sfxV : 0, t, 0.1); $('#soundBtn use').setAttribute('href', AUD.muted ? '#i-mute' : '#i-sound'); $('#soundBtn').classList.toggle('on', AUD.muted); }
function setMuted(m) { AUD.muted = m; applyAudio(); saveAudioPrefs(); toast(m ? 'Sound off' : 'Sound on'); }
let ambT = 0, birdT = 2;
function stepAudio(dt, t) {
  if (!AUD.ctx || AUD.ctx.state !== 'running') return; const N = AUD.nodes, c = AUD.ctx.currentTime;
  const swell = 0.5 + 0.5 * Math.sin(t * 0.45) * Math.sin(t * 0.17 + 1);
  N.ocean.g.gain.setTargetAtTime(0.11 + swell * 0.16, c, 0.3); N.ocean.fl.frequency.setTargetAtTime(380 + swell * 420, c, 0.3);
  N.wind.g.gain.setTargetAtTime((0.012 + Math.max(0, Math.sin(t * 0.11)) * 0.025) * (1 + ENV.rainAmt * 1.5 + (ENV.weather === 'cloudy' ? 0.6 : 0)), c, 0.5);
  N.rain.g.gain.setTargetAtTime(ENV.rainAmt * 0.07, c, 0.5);
  let fallNear = 0; for (const o of OBJ.values()) if (o.def.id === 'waterfall') fallNear = Math.max(fallNear, 1 - clamp(Math.hypot(o.rec.x - camCtl.target.x, o.rec.z - camCtl.target.z) / 14, 0, 1));
  N.fall.g.gain.setTargetAtTime(fallNear * 0.05 * (1 - Math.min(1, camCtl.dist / 60)), c, 0.4);
  birdT -= dt; if (birdT < 0) { birdT = rand(2.5, 7); if (ENV.nightAmt < 0.5 && ENV.rainAmt < 0.5) chirp(); else if (ENV.nightAmt > 0.7) cricket(); }
  ambT -= dt; if (ambT < 0) { ambT = rand(12, 25); const an = [...OBJ.values()].filter(o => o.def.kind === 'animal' && o.def.sp.snd !== 'none'); if (an.length && ENV.nightAmt < 0.7) { const o = pick(an); const d = Math.hypot(o.ai.pos.x - camCtl.target.x, o.ai.pos.z - camCtl.target.z); if (d < 12) animalCall(o.def.id, 0.35 * (1 - d / 12)); } }
}
function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function tone(type, f0, f1, dur, vol, dest, t = 0, q) { const ctx = AUD.ctx; if (!ctx) return; const s = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, s); if (f1) o.frequency.exponentialRampToValueAtTime(f1, s + dur); env(g, s, 0.008, vol, dur); let out = g; if (q) { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = q[0]; f.Q.value = q[1]; g.connect(f); out = f; } o.connect(g); out.connect(dest || AUD.nodes.fx); o.start(s); o.stop(s + dur + 0.05); }
function noiseHit(dur, vol, f, type = 'bandpass', t = 0) { const ctx = AUD.ctx; if (!ctx) return; const s = ctx.currentTime + t, src = ctx.createBufferSource(); src.buffer = AUD.nb || (AUD.nb = noiseBuf(ctx, 1, false)); const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = 0.8; const g = ctx.createGain(); env(g, s, 0.01, vol, dur); src.connect(fl); fl.connect(g); g.connect(AUD.nodes.fx); src.start(s); src.stop(s + dur + 0.05); }
function chirp() { const b = rand(2200, 3400), n = 2 + Math.floor(rand(0, 3)); for (let i = 0; i < n; i++) tone('sine', b, b * rand(1.15, 1.4), 0.07, 0.035, AUD.nodes.amb, i * 0.11); }
function cricket() { for (let i = 0; i < 6; i++) tone('sine', 4200, 4300, 0.025, 0.012, AUD.nodes.amb, i * 0.05); }
function animalCall(id, v = 0.5) {
  const s = SPECIES[id]; if (!s) return; const p = s.pitch || 1;
  switch (s.snd) {
    case 'bark': tone('square', 420 * p, 260 * p, 0.12, 0.06 * v, null, 0, [900, 1.2]); tone('square', 400 * p, 250 * p, 0.12, 0.05 * v, null, 0.18, [900, 1.2]); break;
    case 'meow': tone('sawtooth', 520, 760, 0.22, 0.05 * v, null, 0, [1300, 2]); tone('sawtooth', 760, 480, 0.28, 0.05 * v, null, 0.2, [1100, 2]); break;
    case 'oink': tone('sawtooth', 180 * p, 140 * p, 0.12, 0.08 * v, null, 0, [700, 3]); tone('sawtooth', 200 * p, 150 * p, 0.1, 0.07 * v, null, 0.16, [700, 3]); break;
    case 'moo': tone('sawtooth', 160, 120, 0.9, 0.06 * v, null, 0, [500, 3]); break;
    case 'baa': for (let i = 0; i < 4; i++) tone('sawtooth', 330 * p, 300 * p, 0.09, 0.05 * v, null, i * 0.08, [1200, 3]); break;
    case 'neigh': for (let i = 0; i < 6; i++) tone('sawtooth', 700 - i * 60, 600 - i * 60, 0.08, 0.04 * v, null, i * 0.07, [1500, 3]); break;
    case 'quack': tone('sawtooth', 300, 240, 0.13, 0.08 * v, null, 0, [1100, 4]); tone('sawtooth', 290, 230, 0.13, 0.07 * v, null, 0.18, [1100, 4]); break;
    case 'cluck': for (let i = 0; i < 3; i++) tone('square', 520 + i * 40, 380, 0.05, 0.05 * v, null, i * 0.1, [1200, 3]); break;
    case 'peep': case 'tweet': for (let i = 0; i < 3; i++) tone('sine', 2600 * (s.snd === 'peep' ? 1.2 : 1), 3300, 0.06, 0.05 * v, null, i * 0.12); break;
    case 'squawk': tone('sawtooth', 900, 600, 0.2, 0.06 * v, null, 0, [1800, 3]); break;
    case 'ribbit': tone('square', 140, 110, 0.07, 0.07 * v, null, 0, [600, 4]); tone('square', 160, 120, 0.09, 0.07 * v, null, 0.12, [600, 4]); break;
    case 'howl': tone('sine', 420, 620, 0.5, 0.06 * v, null, 0); tone('sine', 620, 480, 0.6, 0.05 * v, null, 0.45); break;
    case 'honk': tone('sawtooth', 380, 320, 0.18, 0.06 * v, null, 0, [900, 3]); tone('sawtooth', 380, 330, 0.18, 0.05 * v, null, 0.25, [900, 3]); break;
    case 'coo': for (let i = 0; i < 3; i++) tone('sine', 300, 260, 0.18, 0.06 * v, null, i * 0.22); break;
    case 'caw': tone('sawtooth', 700, 520, 0.22, 0.06 * v, null, 0, [1400, 2]); tone('sawtooth', 700, 520, 0.22, 0.05 * v, null, 0.3, [1400, 2]); break;
    case 'hoot': tone('sine', 380, 360, 0.3, 0.07 * v, null, 0); tone('sine', 360, 340, 0.4, 0.07 * v, null, 0.45); break;
    case 'blub': for (let i = 0; i < 3; i++) tone('sine', 500 + i * 140, 900 + i * 200, 0.06, 0.05 * v, null, i * 0.09); break;
    default: tone('sine', 900 * p, 1400 * p, 0.1, 0.05 * v);
  }
}
function sfx(kind) {
  if (!AUD.ctx || AUD.muted || !AUD.sfx) return;
  if (kind.startsWith('animal:')) return animalCall(kind.slice(7), 1);
  switch (kind) {
    case 'place': tone('sine', 520, 260, 0.16, 0.16); noiseHit(0.06, 0.05, 900); break;
    case 'pick': tone('sine', 420, 720, 0.1, 0.09); break;
    case 'tick': tone('triangle', 1300, 1100, 0.04, 0.05); break;
    case 'paint': noiseHit(0.22, 0.06, 2400, 'bandpass'); tone('sine', 880, 1320, 0.18, 0.05, null, 0.05); break;
    case 'delete': tone('sine', 500, 160, 0.22, 0.12); noiseHit(0.12, 0.04, 600); break;
    case 'dig': noiseHit(0.1, 0.07, 500, 'lowpass'); break;
    case 'splash': noiseHit(0.25, 0.08, 1500); tone('sine', 300, 900, 0.12, 0.04); break;
    case 'nope': tone('square', 220, 180, 0.12, 0.04, null, 0, [800, 2]); break;
    case 'hello': tone('sine', 660, 880, 0.12, 0.06); tone('sine', 880, 1100, 0.14, 0.05, null, 0.12); break;
    case 'pull': noiseHit(0.15, 0.08, 1800); tone('sine', 300, 700, 0.12, 0.06); break;
    case 'clink': tone('triangle', 1800, 1500, 0.08, 0.06); noiseHit(0.06, 0.06, 3000); break;
    case 'chop': noiseHit(0.08, 0.12, 700, 'lowpass'); tone('square', 180, 120, 0.08, 0.05, null, 0, [600, 2]); break;
    case 'pop': tone('sine', 600, 1200, 0.1, 0.08); break;
    case 'door': tone('triangle', 520, 440, 0.12, 0.06); tone('triangle', 660, 560, 0.14, 0.05, null, 0.12); break;
    case 'build': noiseHit(0.2, 0.08, 500, 'lowpass'); tone('sine', 330, 660, 0.25, 0.07, null, 0.05); tone('sine', 495, 990, 0.25, 0.05, null, 0.15); break;
    case 'shutter': noiseHit(0.05, 0.1, 3000, 'highpass'); noiseHit(0.05, 0.08, 2000, 'highpass', 0.08); break;
  }
}
// generative music: soft pentatonic plucks over gentle pads
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
const CHORDS = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]];
let musicNext = 0, musicStep = 0;
function scheduleMusic() {
  const ctx = AUD.ctx; if (!ctx) return;
  const tick = () => {
    const now = ctx.currentTime; if (musicNext < now) musicNext = now + 0.1;
    while (musicNext < now + 0.6) {
      const beat = 60 / 76 / 2, step = musicStep++, bar = Math.floor(step / 16) % 4, root = 220 * (ENV.nightAmt > 0.6 ? 0.89 : 1);
      if (step % 16 === 0) for (const n of CHORDS[bar]) pad(root * Math.pow(2, (n - 12) / 12), musicNext, beat * 16);
      if (Math.random() < (step % 4 === 0 ? 0.75 : 0.3)) { const deg = SCALE[Math.floor(Math.random() * 7)] + CHORDS[bar][0]; pluck(root * Math.pow(2, deg / 12), musicNext, Math.random() * 0.4 + 0.6); }
      musicNext += beat;
    }
    setTimeout(tick, 200);
  };
  tick();
}
function pluck(f, t, v) { const ctx = AUD.ctx, o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter(); o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 2; fl.type = 'lowpass'; fl.frequency.setValueAtTime(2400, t); fl.frequency.exponentialRampToValueAtTime(600, t + 0.8); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09 * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4); o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(AUD.nodes.music); g.connect(AUD.nodes.verb); o.start(t); o2.start(t); o.stop(t + 1.5); o2.stop(t + 1.5); }
function pad(f, t, d) { const ctx = AUD.ctx; for (const det of [-4, 4]) { const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter(); o.type = 'sine'; o.frequency.value = f; o.detune.value = det; fl.type = 'lowpass'; fl.frequency.value = 900; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.025, t + d * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + d * 1.02); o.connect(fl); fl.connect(g); g.connect(AUD.nodes.music); g.connect(AUD.nodes.verb); o.start(t); o.stop(t + d * 1.05); } }
