import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { art, C, clamp, D, ease, fitText, lerp, near, ss, stops } from '../kit.js';

const W = 2.5, L = 3.5, HERO = C('#d9cfe8');
const MOOD = {
  Gripping: { bg: '#2b1b4a', cover: '#5b2a83', sun: 0.55 }, Comforting: { bg: '#f9d6a4', cover: '#d9742b', sun: 1.05 },
  Funny: { bg: '#f8c9d8', cover: '#c81e5b', sun: 1.1 }, Thoughtful: { bg: '#a9cfe0', cover: '#23607c', sun: 1 },
};
/* ---------- paper cut-outs: everything stands on y = 0 ---------- */
const poly = (...p) => { const s = new THREE.Shape(); p.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); return s; };
const box = (x, y, w, h) => poly([x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]);
const disc = (x, y, r, sy = 1) => { const s = new THREE.Shape(); s.absellipse(x, y, r, r * sy, 0, Math.PI * 2); return s; };
const pine = (x, h, w = h * 0.42) => poly([x - w * 0.08, 0], [x + w * 0.08, 0], [x + w * 0.08, h * 0.14], [x + w / 2, h * 0.14], [x + w * 0.2, h * 0.42], [x + w * 0.36, h * 0.42], [x + w * 0.12, h * 0.7], [x + w * 0.22, h * 0.7], [x, h], [x - w * 0.22, h * 0.7], [x - w * 0.12, h * 0.7], [x - w * 0.36, h * 0.42], [x - w * 0.2, h * 0.42], [x - w / 2, h * 0.14], [x - w * 0.08, h * 0.14]);
const land = (fn, w = 4.6) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); for (let i = 0; i <= 48; i++) { const x = -w / 2 + (i / 48) * w; s.lineTo(x, Math.max(0.02, fn(x))); } s.lineTo(w / 2, 0); s.closePath(); return s; };
const hill = (c, w, h) => (x) => h * Math.exp(-(((x - c) / w) ** 2));
const moonS = (x, y, r) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0.9, 5.4, false); s.absarc(x + r * 0.55, y + r * 0.05, r * 0.82, 4.95, 1.32, true); return s; };

// each scene: layers from back to front, [z, [shapes, colour, glows?], ...]
const SCENES = {
  Gripping: [
    [-1.45, [[disc(1.05, 2.45, 0.52)], '#ffe9b8', 0.9], [[box(1.05, 0, 0.03, 2)], '#3b2a63']],
    [-1.05, [[land((x) => 0.7 + 0.28 * Math.sin(x * 2.2) + 0.2 * Math.sin(x * 5))], '#43307a']],
    [-0.5, [[pine(-1.95, 2.1), pine(-1.25, 1.6), pine(1.9, 2.2), pine(1.25, 1.5)], '#2f5d62']],
    [0, [[box(0, 0, 1, 1), poly([-0.65, 0.95], [0.65, 0.95], [0, 1.65]), box(0.33, 1.2, 0.16, 0.5)], '#1d1233'], [[box(-0.22, 0.45, 0.2, 0.28), box(0.24, 0.45, 0.2, 0.28)], '#ffb52e', 1.6]],
    [0.75, [[pine(-1.7, 1.25), pine(-2.1, 0.9), pine(1.55, 1.05), pine(2.05, 1.4)], '#23474f']],
  ],
  Comforting: [
    [-1.45, [[disc(-1.1, 1.85, 0.6)], '#ffb52e', 0.5], [[box(-1.1, 0, 0.03, 1.4)], '#f2c98a']],
    [-1.05, [[land((x) => 0.35 + hill(-1, 1.3, 0.95)(x) + hill(1.5, 1, 1.25)(x))], '#8fb573']],
    [-0.4, [[box(-1.6, 0, 0.14, 0.8), disc(-1.6, 1.15, 0.55), disc(-1.95, 0.9, 0.35), disc(-1.25, 0.92, 0.36)], '#d9742b'], [[box(1.75, 0, 0.12, 0.6), disc(1.75, 0.95, 0.46)], '#e8a13c']],
    [0.05, [[box(0.1, 0, 1.5, 0.95), box(0.55, 1.1, 0.22, 0.85)], '#fff0dc'], [[poly([-0.85, 0.92], [1.05, 0.92], [0.72, 1.55], [-0.52, 1.55])], '#c0452f'], [[box(-0.3, 0.38, 0.3, 0.32), box(0.55, 0.38, 0.3, 0.32)], '#ffc65c', 1], [[box(0.12, 0, 0.26, 0.6)], '#7a3a22']],
    [0.85, [[land((x) => 0.16 + 0.05 * Math.sin(x * 9)), ...[-1.9, -1.5, -1.1, 1.2, 1.6, 2].map((x) => box(x, 0, 0.07, 0.42))], '#6f9a58']],
  ],
  Funny: [
    [-1.45, [[disc(-1.6, 1.9, 0.34, 0.75), disc(-1.25, 2, 0.4, 0.8), disc(-0.9, 1.88, 0.3, 0.75), box(-1.25, 0, 0.03, 1.8)], '#ffffff']],
    [-0.95, [[box(-1.7, 0, 0.02, 1.5), disc(-1.7, 1.75, 0.3, 1.2)], '#2b7f86'], [[box(1.35, 0, 0.02, 1.9), disc(1.35, 2.15, 0.32, 1.2)], '#ffb52e'], [[box(1.95, 0, 0.02, 1.3), disc(1.95, 1.55, 0.27, 1.2)], '#c81e5b']],
    [-0.2, [[box(0, 0, 2, 0.95), poly([-1.2, 0.93], [1.2, 0.93], [0, 2]), box(0, 1.95, 0.04, 0.42)], '#fff6f4'], [[box(-0.8, 0, 0.4, 0.95), box(0.8, 0, 0.4, 0.95), poly([-1.2, 0.95], [-0.72, 0.95], [0, 1.98]), poly([1.2, 0.95], [0.72, 0.95], [0, 1.98]), poly([-0.24, 0.95], [0.24, 0.95], [0, 1.98]), poly([0, 2.2], [0.4, 2.29], [0, 2.38])], '#e0457b'], [[poly([-0.34, 0], [0.34, 0], [0, 0.8])], '#5b2a83']],
    [0.75, [[-1.9, -1.45, 1.45, 1.9].map((x, i) => poly([x - 0.2, 0], [x + 0.2, 0], [x, 0.62 + (i % 2) * 0.16])).flat(), '#ffb52e'], [[-1.9, -1.45, 1.45, 1.9].map((x, i) => disc(x, 0.64 + (i % 2) * 0.16, 0.07)).flat(), '#c81e5b']],
  ],
  Thoughtful: [
    [-1.45, [[moonS(-1.3, 2.05, 0.44)], '#fff6d8', 0.7], [[box(-1.55, 0, 0.03, 1.72)], '#8fbacb']],
    [-1, [[land((x) => 0.52 + 0.07 * Math.sin(x * 6))], '#5fa3b8']],
    [-0.55, [[poly([0.95, 0.2], [1.75, 0.2], [1.55, 1.75], [1.15, 1.75]), box(1.35, 1.72, 0.62, 0.08), poly([1.08, 2.12], [1.62, 2.12], [1.35, 2.42])], '#fff6f4'], [[poly([1.01, 0.55], [1.69, 0.55], [1.64, 0.92], [1.06, 0.92]), poly([1.09, 1.28], [1.61, 1.28], [1.58, 1.55], [1.12, 1.55])], '#c81e5b'], [[box(1.35, 1.8, 0.36, 0.32)], '#ffd257', 2], [[land(hill(1.4, 0.75, 0.42))], '#3d5a68']],
    [0, [[land((x) => 0.36 + 0.07 * Math.sin(x * 7 + 1))], '#3a86a0']],
    [0.35, [[poly([-1.25, 0.32], [-0.15, 0.32], [-0.38, 0.05], [-1.02, 0.05])], '#7a3a22'], [[poly([-0.68, 0.38], [-0.68, 1.3], [-0.12, 0.44]), poly([-0.76, 0.38], [-0.76, 1.12], [-1.15, 0.44])], '#fff6f4']],
    [0.8, [[land((x) => 0.2 + 0.06 * Math.sin(x * 8 + 2))], '#24677f']],
  ],
};

export default function create({ scene, sun, guest, small, last }) {
  const root = new THREE.Group(); scene.add(root);
  const cloth = new THREE.MeshStandardMaterial({ color: '#5b2a83', roughness: 0.75 }), paper = new THREE.MeshStandardMaterial({ color: '#fff3e2', roughness: 0.95 });
  let ending = false;
  const lines = (x, y, n, w, h) => { x.fillStyle = '#c9b7a6'; for (let i = 0; i < n; i++) x.fillRect(90, y + i * 44, w - 180 - (i % 5 === 4 ? 260 : (i * 53) % 60), 12); };
  const wrap = (x, text, px, y, w, lh) => { x.font = `${px}px ${D}`; let line = ''; for (const word of text.split(' ')) { if (x.measureText(line + word).width > w) { x.fillText(line, 90, y); y += lh; line = ''; } line += `${word} `; } x.fillText(line, 90, y); return y; };
  const rightTex = art(1000, 1400, (x, w, h) => {
    x.fillStyle = '#fff3e2'; x.fillRect(0, 0, w, h); x.fillStyle = '#3d0b2c';
    if (ending) { x.textAlign = 'center'; fitText(x, 'The end', 110, 800, w / 2, 330); x.fillStyle = '#c81e5b'; fitText(x, `Nice try${guest ? `, ${guest}` : ''}.`, 100, 830, w / 2, 660); x.fillStyle = '#3d0b2c'; fitText(x, 'Start at page one', 54, 800, w / 2, 800); fitText(x, 'like everybody else.', 54, 800, w / 2, 875); return; }
    const y = wrap(x, `It was late when ${guest || 'someone'} opened the book, not knowing its name.`, 74, 200, w - 160, 96); lines(x, y + 90, Math.floor((h - y - 170) / 44), w, h);
  });
  const leftTex = art(1000, 1400, (x, w, h) => { x.fillStyle = '#fff3e2'; x.fillRect(0, 0, w, h); x.fillStyle = '#3d0b2c'; x.fillRect(90, 120, 640, 76); x.fillRect(90, 226, 400, 40); lines(x, 380, 21, w, h); });
  const coverTex = art(800, 1120, (x, w, h) => { x.fillStyle = '#fff6f4'; x.textAlign = 'center'; x.font = `520px ${D}`; x.fillText('?', w / 2, 720); x.fillRect(90, 110, 620, 86); x.fillRect(90, 224, 400, 44); fitText(x, guest ? `a story for ${guest}` : 'a story for you', 54, 620, w / 2, 960); });
  const pageMat = (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.95 });
  const half = (side) => { // pages and cover for one side, hinged on the spine
    const g = new THREE.Group(), block = new THREE.Mesh(new THREE.BoxGeometry(W, 1, L).translate((side * W) / 2, -0.5, 0), paper), top = new THREE.Mesh(new THREE.PlaneGeometry(W, L).rotateX(-Math.PI / 2).translate((side * W) / 2, 0.003, 0), pageMat(side > 0 ? rightTex : leftTex)), board = new THREE.Mesh(new RoundedBoxGeometry(W + 0.14, 0.08, L + 0.24, 3, 0.03).translate((side * (W + 0.1)) / 2, 0, 0), cloth);
    for (const m of [block, top, board]) { m.castShadow = m.receiveShadow = true; g.add(m); } root.add(g); return { g, block, board };
  };
  const R = half(1), Lf = half(-1);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.96, L).rotateZ(Math.PI).rotateX(Math.PI / 2).translate(-(W + 0.1) / 2, -0.044, 0), new THREE.MeshStandardMaterial({ map: coverTex, transparent: true, roughness: 0.75 })); Lf.board.add(face);
  // loose pages for flicking through
  const sheets = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, L * 0.99, 10, 1).rotateX(-Math.PI / 2).translate(W / 2, 0, 0), new THREE.MeshStandardMaterial({ color: '#fff3e2', roughness: 0.95, side: THREE.DoubleSide })); m.castShadow = true; m.visible = false; root.add(m); return m; });

  const pops = {}; for (const [mood, layers] of Object.entries(SCENES)) {
    const g = new THREE.Group(); root.add(g);
    pops[mood] = { g, up: 0, layers: layers.map(([z, ...parts]) => { const h = new THREE.Group(); h.position.z = z; parts.forEach(([shapes, color, glow], k) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shapes, { depth: 0.035, bevelEnabled: false, curveSegments: 20 }), new THREE.MeshStandardMaterial({ color, roughness: 0.9, emissive: glow ? color : '#000000', emissiveIntensity: glow ? glow * 0.55 : 0 })); m.position.z = k * 0.03; m.castShadow = m.receiveShadow = true; h.add(m); }); g.add(h); return h; }) };
  }
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.75, 4.5, 24, 1, true).translate(0, -2.25, 0).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })); beam.position.set(1.35, 1.95, -0.5); pops.Thoughtful.g.add(beam);

  // made-up stories fly, true ones come with photographs
  const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.24, 0, 0, 0.16, 0.5, 0, 0.12], 3)); wing.computeVertexNormals();
  const white = new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, flatShading: true, emissive: '#c9a7b7', emissiveIntensity: 0.3 });
  const birds = Array.from({ length: 13 }, (_, i) => { const g = new THREE.Group(), a = new THREE.Mesh(wing, white), b = new THREE.Mesh(wing, white); b.scale.x = -1; g.add(a, b); root.add(g); return { g, a, b, k: i * 1.7, r: 1.7 + (i % 4) * 0.6, y: 1.9 + (i % 5) * 0.42 }; });
  const photo = (i) => art(300, 360, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 300, 360); const [s, a, b] = [['#f6cdd2', '#9c4a78', '#ffb52e'], ['#cfe6ea', '#2f8f83', '#fff'], ['#fbdcae', '#d9742b', '#c81e5b'], ['#c9d3f0', '#23407c', '#ffe9b8']][i % 4]; x.fillStyle = s; x.fillRect(22, 22, 256, 256); x.fillStyle = b; x.beginPath(); x.arc(200, 90, 28, 0, 7); x.fill(); x.fillStyle = a; x.beginPath(); x.moveTo(22, 278); x.lineTo(22, 210); x.lineTo(100, 130); x.lineTo(165, 210); x.lineTo(215, 165); x.lineTo(278, 230); x.lineTo(278, 278); x.fill(); x.fillStyle = '#3d0b2c'; x.fillRect(60, 302, 180, 20); });
  const photos = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.74), new THREE.MeshStandardMaterial({ map: photo(i), side: THREE.DoubleSide, roughness: 0.6 })); m.castShadow = true; root.add(m); return { m, k: i * 0.7, r: 2 + (i % 3) * 0.5, y: 1.9 + (i % 4) * 0.5 }; });
  // letters lift off the page in the language you pick
  const glyph = (ch) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, map: art(128, 128, (x) => { x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = `92px ${D}, "Kohinoor Devanagari", "Noto Sans Devanagari", "Nirmala UI", sans-serif`; x.fillText(ch, 64, 96); }) });
  const sets = { English: [...'ABGKMQRSW&?e'].map(glyph), Hindi: ['अ', 'आ', 'क', 'ख', 'ग', 'म', 'श', 'ह', 'न', 'ज्ञ', 'त्र', 'ई'].map(glyph) }, LN = small ? 34 : 60;
  const letters = Array.from({ length: LN }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), sets.English[i % 12]); root.add(m); return { m, i, x: (Math.random() - 0.5) * 4.6, z: (Math.random() - 0.5) * 3, s: 0.5 + Math.random() * 0.9, f: Math.random(), w: 0.09 + Math.random() * 0.1 }; });

  const lamp = new THREE.PointLight('#ffcf7a', 0, 9, 1.6); scene.add(lamp);
  const bg = HERO.clone(), want = new THREE.Color(), tint = new THREE.Color(), a = { mood: 'Gripping', kind: 'Fiction', length: 'One weekend', language: 'English' };
  let thick = 0.28, flip = 2, fold = 1, flying = 0, pinned = 0, talk = 0;
  const cam = stops([[[0.7, 7.4, 7.6], [0.9, 0.5, -0.5]], [[0, 3.1, 9.8], [0.1, 1.05, -0.2]], [[-3.4, 2.9, 9.6], [0.1, 1.5, -0.2]], [[4, 4, 8.8], [0.1, 0.8, 0]], [[0, 2.6, 9.8], [0.1, 1.6, 0]], [[-2.6, 4.6, 8.8], [0.1, 0.8, 0]], [[1.25, 7.4, 3.8], [0.95, 0, 0.1]]]);
  const riffle = () => { flip = 0; };
  return {
    bg, touch: () => [R.g, Lf.g],
    set(v, id) { Object.assign(a, v); tint.set(MOOD[a.mood].cover); if (id === 'mood' || id === 'length') riffle(); if (id === 'language' || !id) letters.forEach((l) => { const s = a.language === 'Either' ? (l.i % 2 ? 'Hindi' : 'English') : a.language; l.m.material = sets[s][l.i % 12]; }); },
    setName(n) { guest = n; rightTex.redraw(); coverTex.redraw(); }, poke: riffle,
    secret(v) { if (v !== ending) { ending = v; if (v) riffle(); setTimeout(() => rightTex.redraw(), v ? 450 : 0); } },
    update({ dt, t, p, hand }) {
      const open = ss(p, 0.05, 0.6), e = ease(dt, 3); bg.lerp(want.copy(HERO).lerp(tint.set(MOOD[a.mood].bg), ss(p, 0.35, 0.9)), e); cloth.color.lerp(tint.set(MOOD[a.mood].cover), e);
      const dark = a.mood === 'Gripping' ? ss(p, 0.35, 0.9) : 0; sun.intensity += (lerp(1.2, MOOD[a.mood].sun, ss(p, 0.35, 0.9)) - sun.intensity) * e; scene.environmentIntensity += (lerp(0.5, 0.24, dark) - scene.environmentIntensity) * e;
      lamp.position.copy(hand).add({ x: 0, y: 0.35, z: 1.1 }); lamp.intensity += ((dark ? 11 : 1.5) * open - lamp.intensity) * e;
      thick += ({ 'One weekend': 0.28, 'A few weeks': 0.55, 'A big one': 1.05 }[a.length] - thick) * ease(dt, 3);
      // the spine sits level with the top page, so a thicker book simply stands taller
      const y = thick + 0.09; for (const h of [R, Lf]) { h.g.position.y = y; h.block.scale.y = thick; h.board.position.y = -thick - 0.04; } Lf.g.rotation.z = -Math.PI * (1 - open); root.position.y = -0.4 - thick * 0.4;
      flip = Math.min(flip + dt * 0.95, 2); sheets.forEach((s, i) => { const f = ss(flip, i * 0.07, i * 0.07 + 0.55); s.visible = f > 0.001 && f < 0.999 && open > 0.98; s.position.y = y + 0.012; s.rotation.z = f * Math.PI; });
      const busy = flip < 1.05 ? 1 : 0; fold += ((busy ? 0 : 1) - fold) * ease(dt, busy ? 14 : 4.5); const stage = ss(p, 0.55, 0.95) * (1 - ss(p, last - 0.65, last - 0.15));
      for (const [m, s] of Object.entries(pops)) { s.up += ((m === a.mood ? 1 : 0) - s.up) * ease(dt, m === a.mood ? 5 : 16); const u = s.up * stage * fold; s.g.visible = u > 0.01; s.g.position.y = y + 0.01; s.layers.forEach((l, i) => { const f = ss(u, 0.05 + i * 0.07, 0.62 + i * 0.07); l.rotation.x = -(1 - f) * 1.52 + Math.sin(t * 0.9 + i) * 0.012; l.scale.y = 0.2 + 0.8 * f; }); }
      beam.rotation.y = Math.sin(t * 0.5) * 1.1 + Math.PI; beam.visible = pops.Thoughtful.up * stage * fold > 0.9;
      const tale = near(p, 2, 1.05) * 1.6 + near(p, 3, 1) * 0.5, fly = a.kind !== 'True stories' ? 1 : 0, pic = a.kind !== 'Fiction' ? 1 : 0; flying += (clamp(tale, 0, 1) * fly - flying) * e; pinned += (clamp(tale, 0, 1) * pic - pinned) * e;
      birds.forEach((b) => { const q = t * 0.42 + b.k; b.g.visible = flying > 0.01; b.g.position.set(Math.cos(q) * b.r, y + b.y * flying + Math.sin(q * 2) * 0.2, Math.sin(q) * b.r * 0.7 - 0.2); b.g.rotation.y = -q - Math.PI; b.g.scale.setScalar(flying); const f = Math.sin(t * 7 + b.k) * 0.6; b.a.rotation.z = f; b.b.rotation.z = -f; });
      photos.forEach((o) => { const q = o.k - t * 0.16; o.m.visible = pinned > 0.01; o.m.position.set(Math.cos(q) * o.r, y + o.y * pinned + Math.sin(t + o.k) * 0.1, Math.sin(q) * o.r * 0.6 - 0.1); o.m.rotation.set(0, Math.sin(t * 0.5 + o.k) * 0.4, Math.sin(o.k * 5) * 0.2); o.m.scale.setScalar(pinned); });
      talk += (near(p, 4, 0.95) - talk) * e; letters.forEach((l) => { const f = (l.f + t * l.w) % 1; l.m.visible = talk > 0.01; l.m.position.set(l.x * (1 + f * 0.5) + Math.sin(t + l.i) * 0.15, y + 0.1 + f * 4, l.z + 0.5); l.m.rotation.set(0, Math.sin(t * 0.7 + l.i) * 0.6, Math.sin(t * 0.5 + l.i) * 0.3); l.m.scale.setScalar(l.s * talk * ss(f, 0, 0.12) * (1 - ss(f, 0.8, 1))); });
    },
    camera({ p, narrow }, pos, look) { cam(p, pos, look); if (narrow && p > last - 1) look.z += 0.1; },
  };
}
