import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const INK = '#4a0f35', ROSE = '#c81e5b', SUN = '#ffb52e', PAPER = '#fff6f4', BLUE = '#2b5fa8';
const D = '"Dela Gothic One"', B = '"Hanken Grotesk Variable"', H = '"Reenie Beanie"';

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  tex.redraw = (name) => { const x = c.getContext('2d'); x.clearRect(0, 0, w, h); draw(x, w, h, name); tex.needsUpdate = true; };
  tex.redraw('');
  return tex;
}
function fit(x, text, font, size, max) { do { x.font = `${size}px ${font}`; size -= 2; } while (x.measureText(text).width > max && size > 14); }
function airmail(x, w, h, t = 22) {
  x.save(); x.beginPath(); x.rect(0, 0, w, h); x.rect(t, t, w - 2 * t, h - 2 * t); x.clip('evenodd');
  for (let i = -h, k = 0; i < w + h; i += 34, k++) {
    x.fillStyle = [ROSE, PAPER, BLUE, PAPER][k % 4];
    x.beginPath(); x.moveTo(i, h); x.lineTo(i + 34, h); x.lineTo(i + 34 + h, 0); x.lineTo(i + h, 0); x.fill();
  }
  x.restore();
}
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...o });

/** Slab with artwork on its front face. */
function slab(w, h, d, tex, edge, r = 0.05) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, d / 2)), mat(edge));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.985, h * 0.985), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, transparent: true }));
  face.position.z = d / 2 + 0.004;
  g.add(body, face);
  return g;
}

export function createBox(scene) {
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  const named = [];
  const tex = (w, h, draw) => { const t = canvasTex(w, h, draw); named.push(t); return t; };

  /* ---------- carton ---------- */
  const W = 3.2, HT = 1.7, DP = 2.2, T = 0.07;
  const outer = mat('#b3194f'), inner = mat('#ffb52e');
  const front = tex(960, 510, (x, w, h, name) => {
    x.fillStyle = '#b3194f'; x.fillRect(0, 0, w, h);
    x.fillStyle = PAPER; x.fillRect(60, 60, 560, 300); airmail2(x, 60, 60, 560, 300);
    x.fillStyle = INK; x.font = `24px ${B}`; x.fillText('For', 104, 132);
    fit(x, name || 'You, whoever you are', D, 54, 470); x.fillText(name || 'You, whoever you are', 104, 192);
    x.font = `24px ${B}`; x.fillText('Going to', 104, 256);
    x.fillStyle = INK; x.fillRect(104, 276, 380, 42);
    x.save(); x.translate(780, 190); x.rotate(-0.2); x.strokeStyle = SUN; x.fillStyle = SUN; x.lineWidth = 8;
    x.beginPath(); x.arc(0, 0, 104, 0, 7); x.stroke(); x.font = `130px ${D}`; x.textAlign = 'center'; x.fillText('?', 0, 48); x.restore();
    x.fillStyle = PAPER; x.font = `40px ${D}`; x.fillText('No guessing. No shaking.', 60, 446);
  });
  function airmail2(x, px, py, w, h) { x.save(); x.translate(px, py); airmail(x, w, h, 16); x.restore(); }

  const wall = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), outer); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; root.add(m); return m; };
  wall(W, T, DP, 0, T / 2, 0);
  wall(W, HT, T, 0, HT / 2, -DP / 2 + T / 2); wall(W, HT, T, 0, HT / 2, DP / 2 - T / 2);
  wall(T, HT, DP, -W / 2 + T / 2, HT / 2, 0); wall(T, HT, DP, W / 2 - T / 2, HT / 2, 0);
  const lining = new THREE.Mesh(new THREE.BoxGeometry(W - T * 2.1, HT, DP - T * 2.1), mat('#ffb52e', { side: THREE.BackSide }));
  lining.position.y = HT / 2 + T; root.add(lining);
  const fp = new THREE.Mesh(new THREE.PlaneGeometry(W, HT), new THREE.MeshStandardMaterial({ map: front, roughness: 0.8 }));
  fp.position.set(0, HT / 2, DP / 2 + 0.004); root.add(fp);

  const flaps = [];
  const flap = (w, d, px, pz, axis, sign, delay) => {
    const hinge = new THREE.Group(); hinge.position.set(px, HT + (delay ? 0.02 : 0), pz);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), [outer, outer, outer, inner, outer, outer]);
    if (axis === 'x') m.position.z = -Math.sign(pz) * d / 2; else m.position.x = -Math.sign(px) * w / 2;
    m.castShadow = m.receiveShadow = true;
    hinge.add(m); root.add(hinge); flaps.push({ hinge, axis, sign, delay });
  };
  flap(W, DP / 2, 0, DP / 2, 'x', 1, 0.0); flap(W, DP / 2, 0, -DP / 2, 'x', -1, 0.0);
  flap(W * 0.36, DP * 0.98, W / 2, 0, 'z', -1, 0.12); flap(W * 0.36, DP * 0.98, -W / 2, 0, 'z', 1, 0.12);
  // the long flaps close on top of the short ones
  flaps[0].hinge.position.y = flaps[1].hinge.position.y = HT + 0.07;

  /* ---------- contents ---------- */
  const build = {
    passport() {
      return slab(0.95, 1.3, 0.08, tex(475, 650, (x, w, h, name) => {
        x.fillStyle = '#23407c'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.fillStyle = SUN; x.strokeStyle = SUN;
        x.font = `42px ${D}`; x.fillText('Passport', w / 2, 92);
        x.lineWidth = 6; x.beginPath(); x.arc(w / 2, 250, 92, 0, 7); x.stroke(); x.beginPath(); x.ellipse(w / 2, 250, 42, 92, 0, 0, 7); x.stroke();
        x.beginPath(); x.moveTo(w / 2 - 92, 250); x.lineTo(w / 2 + 92, 250); x.stroke();
        fit(x, name || 'Your name', D, 46, 400); x.fillText(name || 'Your name', w / 2, 440);
        x.font = `28px ${B}`; x.fillText('Destination', w / 2, 516); x.setLineDash([14, 10]); x.lineWidth = 4; x.strokeRect(80, 540, w - 160, 54);
      }), '#1b3264');
    },
    tag() {
      const s = new THREE.Shape(); const w = 0.42, h = 0.68;
      s.moveTo(-w, -h); s.lineTo(w, -h); s.lineTo(w, h * 0.62); s.lineTo(w * 0.5, h); s.lineTo(-w * 0.5, h); s.lineTo(-w, h * 0.62); s.closePath();
      const hole = new THREE.Path(); hole.absarc(0, h * 0.72, 0.08, 0, 7); s.holes.push(hole);
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), mat(SUN));
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.98), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.8, map: tex(390, 490, (x, W2, H2, name) => {
        x.fillStyle = INK; x.font = `26px ${B}`; x.fillText('Belongs to', 24, 60);
        fit(x, name || 'Your name', D, 56, 340); x.fillText(name || 'Your name', 24, 124);
        x.font = `26px ${B}`; x.fillText('Send to', 24, 214); x.font = `210px ${D}`; x.fillText('?', 110, 424);
      }) }));
      face.position.set(0, -0.17, 0.08);
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 8, 28), mat(ROSE)); strap.position.set(0, h * 0.72 + 0.17, 0.03); strap.rotation.y = 0.9;
      g.add(body, face, strap); return g;
    },
    mask() {
      const s = new THREE.Shape();
      s.moveTo(0, 0.3); s.bezierCurveTo(0.3, 0.44, 0.78, 0.42, 0.8, 0.06); s.bezierCurveTo(0.8, -0.38, 0.26, -0.44, 0.13, -0.16);
      s.quadraticCurveTo(0, -0.02, -0.13, -0.16); s.bezierCurveTo(-0.26, -0.44, -0.8, -0.38, -0.8, 0.06); s.bezierCurveTo(-0.78, 0.42, -0.3, 0.44, 0, 0.3);
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 24 }), mat(INK, { roughness: 0.55 })));
      const lashes = new THREE.MeshStandardMaterial({ color: '#ff9ab8' });
      for (const sx of [-0.42, 0.42]) {
        const lid = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 24, Math.PI), lashes); lid.rotation.z = Math.PI; lid.position.set(sx, 0.08, 0.13); g.add(lid);
        for (let i = -1; i <= 1; i++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.08, 4, 8), lashes); l.position.set(sx + i * 0.12, -0.14 + Math.abs(i) * 0.05, 0.13); l.rotation.z = i * 0.5; g.add(l); }
      }
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.025, 8, 40, Math.PI), mat(ROSE)); strap.rotation.x = -Math.PI / 2; strap.scale.y = 0.55; strap.position.y = 0.05; g.add(strap);
      return g;
    },
    pouch() {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new RoundedBoxGeometry(1.25, 0.8, 0.36, 6, 0.16), mat('#2f8f83'));
      const zip = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.035, 0.02), mat(SUN, { metalness: 0.4, roughness: 0.4 })); zip.position.set(0, 0.2, 0.18);
      const pull = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.2, 0.03, 2, 0.015), mat(SUN, { metalness: 0.4, roughness: 0.4 })); pull.position.set(0.42, 0.1, 0.2);
      const label = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.3), new THREE.MeshStandardMaterial({ transparent: true, map: tex(420, 150, (x, w) => {
        x.fillStyle = PAPER; x.textAlign = 'center'; x.font = `44px ${D}`; x.fillText('Just in case', w / 2, 88); }) })); label.position.set(-0.05, -0.12, 0.184);
      g.add(body, zip, pull, label); return g;
    },
    diary() {
      const g = slab(0.95, 1.25, 0.18, tex(475, 625, (x, w, h, name) => {
        x.fillStyle = ROSE; x.fillRect(0, 0, w, h); x.fillStyle = PAPER; x.font = `52px ${D}`;
        ['I went', 'somewhere.'].forEach((l, i) => x.fillText(l, 40, 130 + i * 66));
        x.font = `56px ${H}`; x.fillText(name ? `${name}’s diary` : 'a travel diary', 44, 540, 330);
      }), ROSE);
      const pages = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.17, 0.12), mat(PAPER)); pages.position.x = 0.46; g.add(pages);
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.27, 0.2), mat(INK)); band.position.x = 0.36; g.add(band);
      return g;
    },
    postcard() {
      return slab(1.35, 0.92, 0.03, tex(810, 552, (x, w, h) => {
        x.fillStyle = '#f6cdd2'; x.fillRect(0, 0, w, h); airmail(x, w, h, 24);
        x.fillStyle = SUN; x.beginPath(); x.arc(560, 190, 62, 0, 7); x.fill();
        const layer = (c, base, a, s) => { x.fillStyle = c; x.beginPath(); x.moveTo(24, h - 24); for (let i = 24; i <= w - 24; i += 6) x.lineTo(i, base - Math.abs(Math.sin(i * s) * a) - Math.sin(i * s * 2.7) * a * 0.22); x.lineTo(w - 24, h - 24); x.fill(); };
        layer('#d58aa6', 380, 120, 0.011); layer('#9c4a78', 440, 90, 0.017);
        x.fillStyle = INK; x.fillRect(24, 430, w - 48, h - 454); x.fillStyle = PAPER; x.font = `62px ${H}`; x.fillText('pack for two seasons.', 60, 498);
      }), PAPER);
    },
    pin() {
      const g = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 48), mat(SUN, { metalness: 0.65, roughness: 0.3 })); rim.rotation.x = Math.PI / 2;
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.09, 48), mat(BLUE, { roughness: 0.35 })); disc.rotation.x = Math.PI / 2;
      const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 0.08 : 0.3, a = (i * Math.PI) / 4; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
      const star = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), mat(PAPER)); star.position.z = 0.045;
      g.add(rim, disc, star); return g;
    },
    card() {
      const g = slab(1.3, 0.88, 0.04, tex(780, 528, (x, w, h) => {
        x.fillStyle = PAPER; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9a9b6'; x.lineWidth = 5;
        x.beginPath(); x.moveTo(0, 0); x.lineTo(w / 2, h * 0.56); x.lineTo(w, 0); x.stroke();
        x.fillStyle = INK; x.textAlign = 'center'; x.font = `56px ${H}`; x.fillText('not yet.', w / 2, h - 50);
      }), PAPER);
      const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.06, 20), mat(ROSE, { roughness: 0.35 })); seal.rotation.x = Math.PI / 2; seal.position.set(0, -0.05, 0.05); g.add(seal);
      return g;
    },
  };

  const order = ['passport', 'tag', 'mask', 'pouch', 'diary', 'postcard', 'pin', 'card'];
  const rest = [[-2.3, 4.3], [-0.78, 4.5], [0.82, 4.5], [2.4, 4.3], [-2.3, 2.75], [-0.75, 2.85], [0.75, 2.85], [2.3, 2.75]];
  const items = order.map((id, i) => {
    const g = build[id](); g.userData.id = id; g.traverse((o) => { o.castShadow = true; });
    root.add(g);
    return { id, g, home: new THREE.Vector3(rest[i][0], rest[i][1], 0.2), tilt: ((i * 37) % 7 - 3) * 0.035, phase: i * 1.3, sel: 0, shake: 0 };
  });

  const glow = new THREE.PointLight('#ffcf70', 0, 7); glow.position.set(0, 1.4, 0); root.add(glow);
  const ss = THREE.MathUtils.smoothstep, start = new THREE.Vector3(), front3 = new THREE.Vector3();
  let selected = null, open = 0;

  return {
    root, items,
    setName(n) { named.forEach((t) => t.redraw(n)); },
    select(id) { selected = id; },
    shake(id) { const it = items.find((i) => i.id === id); if (it) it.shake = 1; },
    update(dt, t, progress, pointer, narrow) {
      open += (progress - open) * (1 - Math.exp(-dt * 7));
      for (const f of flaps) {
        const o = ss(open, 0.08 + f.delay, 0.36 + f.delay) * (f.axis === 'x' ? 2.75 : 2.3);
        f.hinge.rotation[f.axis] = o * f.sign;
      }
      const jitter = ss(open, 0.0, 0.05) * (1 - ss(open, 0.05, 0.12));
      root.rotation.set(0, pointer.x * 0.16 + (1 - ss(open, 0, 0.3)) * -0.45 + Math.sin(t * 42) * 0.02 * jitter, 0);
      glow.intensity = ss(open, 0.12, 0.4) * 22;
      items.forEach((it, i) => {
        const p = ss(open, 0.3 + i * 0.035, 0.6 + i * 0.035);
        const on = selected === it.id && p > 0.9 ? 1 : 0;
        it.sel += (on - it.sel) * (1 - Math.exp(-dt * 6)); it.shake *= Math.exp(-dt * 2.5);
        start.set(it.home.x * 0.2, 0.75, 0);
        it.g.position.lerpVectors(start, it.home, p);
        it.g.position.y += Math.sin(p * Math.PI) * 0.5 + Math.sin(t * 0.9 + it.phase) * 0.06 * p;
        front3.set(0, narrow ? 3.1 : 2.9, 3.4);
        it.g.position.lerp(front3, it.sel);
        it.g.position.x += Math.sin(t * 46) * 0.07 * it.shake;
        it.g.scale.setScalar(Math.max(0.001, p * (0.35 + 0.65 * p)) * (1 + it.sel * 0.35));
        it.g.rotation.set(-pointer.y * 0.18, (1 - p) * 3 + Math.sin(t * 0.6 + it.phase) * 0.16 + it.sel * Math.sin(t * 0.9) * 0.45, it.tilt * (1 - it.sel) + Math.sin(t * 40) * 0.08 * it.shake);
      });
    },
  };
}
