/* Every sound is made in the browser, so there are no audio files. Off until the visitor asks for it. */
const KEY = 'ud-sound';
let ctx, out, hiss, on = false, bed = null, room = '';

const noise = (t, { dur = 0.2, type = 'bandpass', from = 1000, to = from, q = 1, vol = 0.3, attack = 0.01 }) => {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = hiss; s.loop = true;
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 2); s.stop(t + dur + 0.05);
};
const tone = (t, { from = 440, to = from, dur = 0.2, vol = 0.15, type = 'sine' }) => {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
};
const click = (t, f, vol) => { noise(t, { dur: 0.035, from: f, q: 5, vol, attack: 0.001 }); };

const SOUNDS = {
  spray: (t) => { click(t, 1800, 0.5); noise(t + 0.04, { dur: 0.55, type: 'highpass', from: 5200, to: 3000, vol: 0.22, attack: 0.03 }); },
  ratchet: (t) => { for (let i = 0; i < 9; i++) click(t + i * 0.055 + i * i * 0.002, 2600 + (i % 2) * 500, 0.7); },
  page: (t) => { noise(t, { dur: 0.32, from: 900, to: 3800, q: 0.7, vol: 0.35, attack: 0.09 }); noise(t + 0.27, { dur: 0.09, from: 700, q: 0.8, vol: 0.4 }); },
  dice: (t) => { for (let i = 0; i < 7; i++) { const k = t + 0.12 * i + 0.02 * i * i * 0.6; click(k, 900 + Math.random() * 900, 1.1 - i * 0.12); tone(k, { from: 240 + Math.random() * 90, to: 140, dur: 0.06, vol: 0.2 - i * 0.02 }); } },
  coin: (t) => { tone(t, { from: 988, dur: 0.09, vol: 0.09, type: 'square' }); tone(t + 0.08, { from: 1319, dur: 0.35, vol: 0.09, type: 'square' }); },
  thump: (t) => { for (const d of [0, 0.15, 0.27]) { tone(t + d, { from: 150, to: 62, dur: 0.16, vol: 0.5 }); noise(t + d, { dur: 0.07, from: 420, q: 0.8, vol: 0.4 }); } },
  flap: (t) => { for (let i = 0; i < 9; i++) click(t + i * 0.05, 1500 + Math.random() * 500, 0.6); },
  door: (t) => { tone(t, { from: 95, to: 190, dur: 0.5, vol: 0.05, type: 'sawtooth' }); noise(t + 0.15, { dur: 0.75, from: 280, to: 1700, q: 0.7, vol: 0.4, attack: 0.3 }); },
  // the sound of not being told
  nicetry: (t) => { [392, 370, 349, 294].forEach((f, i) => tone(t + i * 0.21, { from: f, to: i === 3 ? f * 0.86 : f, dur: i === 3 ? 0.75 : 0.24, vol: 0.13, type: 'triangle' })); },
  tada: (t) => { [523, 659, 784, 1047].forEach((f, i) => tone(t + i * 0.1, { from: f, dur: i === 3 ? 0.9 : 0.25, vol: 0.13, type: 'triangle' })); },
};

/** Quiet background for each page. Returns a function that stops it. */
function ambience(kind) {
  if (kind === 'watch') { let k = 0; const id = setInterval(() => { if (!document.hidden) click(ctx.currentTime + 0.02, k++ % 2 ? 2300 : 3100, 0.45); }, 500); return () => clearInterval(id); }
  const [type, freq, q, vol, sway] = { trips: ['bandpass', 420, 0.6, 0.5, 230], perfume: ['bandpass', 1500, 0.4, 0.05, 600], book: ['lowpass', 260, 0.5, 0.25, 60], game: ['lowpass', 180, 0.5, 0.2, 40] }[kind] ?? ['lowpass', 220, 0.5, 0.22, 60];
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), amt = ctx.createGain(), soft = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = soft.getChannelData(0);
  let b = 0; for (let i = 0; i < d.length; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.5; }
  s.buffer = soft; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; lfo.frequency.value = 0.09; amt.gain.value = sway; lfo.connect(amt).connect(f.frequency);
  g.gain.value = 0; g.gain.setTargetAtTime(vol, ctx.currentTime, 0.6); s.connect(f).connect(g).connect(out); s.start(); lfo.start();
  return () => { s.stop(); lfo.stop(); };
}

function apply() {
  if (on && !ctx) {
    ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0.7; out.connect(ctx.destination);
    hiss = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (!ctx) return;
  if (on) { ctx.resume(); bed ??= ambience(room); } else { bed?.(); bed = null; ctx.suspend(); }
}
export function play(name) { if (on && ctx?.state === 'running' && !document.hidden) SOUNDS[name]?.(ctx.currentTime + 0.01); }

/** Wires up a sound button. The choice is remembered from page to page. */
export function soundButton(button, kind) {
  room = kind; try { on = localStorage.getItem(KEY) === '1'; } catch { /* private mode */ }
  const show = () => { button.textContent = `Sound: ${on ? 'on' : 'off'}`; button.setAttribute('aria-pressed', on); };
  button.addEventListener('click', () => { on = !on; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* private mode */ } show(); apply(); });
  // browsers only allow sound after the first tap or key press
  if (on) for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, (e) => { if (!button.contains(e.target)) apply(); }, { once: true });
  document.addEventListener('visibilitychange', () => { if (ctx && on) document.hidden ? ctx.suspend() : ctx.resume(); });
  show();
}
