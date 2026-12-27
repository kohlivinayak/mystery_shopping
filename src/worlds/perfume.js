import * as THREE from 'three';
import { perfume } from '../products.js';
import { art, C, clamp, ease, lerp, near, Puffs, ss, stops } from '../kit.js';

const MOOD = { Fresh: '#cfe6ea', Floral: '#f6cdd8', Warm: '#fbdcae', Woody: '#d3dcb8' }, MIST = { Fresh: '#ffffff', Floral: '#fff0f5', Warm: '#fff3d6', Woody: '#f4f8e2' };
const HERO = C('#cfe6ea'), DUSK = C('#54305f'), GOLD = C('#f7d489');
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, side: THREE.DoubleSide, ...o });

function petal(w, h, curl) { // a leaf or petal, bent so it catches the light
  const g = new THREE.PlaneGeometry(1, 1, 6, 8), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const v = a.getY(i) + 0.5, x = a.getX(i) * w * Math.sin(Math.PI * Math.min(0.999, v ** 0.8)) ; a.setXYZ(i, x, (v - 0.5) * h, curl * ((v - 0.4) ** 2 + x * x * 1.6)); }
  g.computeVertexNormals(); return g;
}
const slice = (rind, flesh) => [std(rind), ...Array(2).fill(new THREE.MeshStandardMaterial({ roughness: 0.4, map: art(256, 256, (x) => {
  x.fillStyle = rind; x.fillRect(0, 0, 256, 256); x.fillStyle = '#fffbe6'; x.beginPath(); x.arc(128, 128, 114, 0, 7); x.fill(); x.fillStyle = flesh;
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; x.beginPath(); x.moveTo(128 + Math.cos(a + 0.35) * 14, 128 + Math.sin(a + 0.35) * 14); x.arc(128, 128, 102, a + 0.05, a + 0.65); x.fill(); }
}) }))];
const ringWood = [std('#6b4423'), ...Array(2).fill(new THREE.MeshStandardMaterial({ roughness: 0.8, map: art(256, 256, (x) => { x.fillStyle = '#d9a566'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#a56a33'; x.lineWidth = 5; for (let r = 12; r < 128; r += 17) { x.beginPath(); x.ellipse(124, 130, r, r * 0.94, 0.3, 0, 7); x.stroke(); } }) }))];

export default function create({ scene, guest, small, last }) {
  const item = perfume(guest), bottle = item.g; scene.add(bottle);
  const disc = new THREE.CylinderGeometry(0.34, 0.34, 0.07, 36);
  const kinds = {
    Fresh: [[disc, slice('#f2b705', '#ffe066')], [disc, slice('#6aa84f', '#c5e384')], [new THREE.SphereGeometry(0.12, 20, 14), new THREE.MeshStandardMaterial({ color: '#8fd3e0', roughness: 0.05, metalness: 0.25 })]],
    Floral: [[petal(0.5, 0.62, 0.5), std('#f07fa5')], [petal(0.42, 0.5, 0.6), std('#ffd9e4')], [petal(0.3, 0.55, 0.3), std('#7fae5a')]],
    Warm: [[new THREE.CylinderGeometry(0.07, 0.07, 0.9, 12), std('#9c5221')], [new THREE.IcosahedronGeometry(0.17, 0), std('#f5a623', { emissive: '#e8760c', emissiveIntensity: 0.7, roughness: 0.2 })], [petal(0.2, 0.42, 0.8), std('#c4472b')]],
    Woody: [[petal(0.4, 0.8, 0.35), std('#5c8a3a')], [disc, ringWood], [petal(0.34, 0.6, 0.5), std('#a8b545')]],
  };
  const N = small ? 34 : 56, M = new THREE.Object3D(), notes = [];
  for (const [mood, list] of Object.entries(kinds)) for (const [geo, mat] of list) {
    const mesh = new THREE.InstancedMesh(geo, mat, N); mesh.frustumCulled = false; mesh.castShadow = true; scene.add(mesh);
    notes.push({ mood, mesh, on: 0, bits: Array.from({ length: N }, () => ({ a: Math.random() * 6.283, r: 1.9 + Math.random() ** 0.8 * 5, y: (Math.random() - 0.5) * 7, s: 0.6 + Math.random() * 0.9, w: 0.08 + Math.random() * 0.2, rx: Math.random() * 6, ry: Math.random() * 6, o: new THREE.Vector3(), v: new THREE.Vector3() })) });
  }
  // rings show how far the scent travels
  const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.018, 8, 96).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true })); m.position.y = -0.4; scene.add(m); return m; });
  const flakes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.2), new THREE.MeshStandardMaterial({ color: '#ffc845', metalness: 0.9, roughness: 0.25, side: THREE.DoubleSide }), 160); flakes.frustumCulled = false; scene.add(flakes);
  const fb = Array.from({ length: 160 }, () => [(Math.random() - 0.5) * 16, Math.random() * 12, (Math.random() - 0.5) * 12, Math.random() * 6]);
  const glowTex = art(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 6, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.75, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const lights = new THREE.Group(); for (let i = 0; i < 46; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: ['#ffb52e', '#ff7aa2', '#ffe2b0', '#8fd3e0'][i % 4], transparent: true, opacity: 0, depthWrite: false })); s.position.set((Math.random() - 0.5) * 34, (Math.random() - 0.5) * 15, -9 - Math.random() * 7); s.scale.setScalar(0.4 + Math.random() * 1.3); lights.add(s); } scene.add(lights);
  const mist = new Puffs(170, 1.15); scene.add(mist.mesh);

  const a = { mood: 'Fresh', strength: 'Up close', when: 'Every day' }, bg = HERO.clone(), want = new THREE.Color(), mistT = new THREE.Color(), d = new THREE.Vector3(), prev = new THREE.Vector3(); let spread = 0.62, dusk = 0, gold = 0, spin = 0, peel = 0, peelT = 0, moodAt = 1;
  const cam = stops([[[0, 0.5, 9.6], [0, 0.15, 0]], [[-2.6, -1.1, 7.4], [0, 0.35, 0]], [[0.6, 4.6, 11.5], [0, 0, 0]], [[3.4, 0.3, 8.2], [0, 0.3, 0]], [[-1, 1.6, 7.2], [0, 0.35, 0]], [[0, 0.1, 5.4], [0, -0.05, 0]]]);
  const burst = (k) => { for (const n of notes) for (const b of n.bits) b.v.add(d.set(Math.cos(b.a), (Math.random() - 0.4) * 0.8, Math.sin(b.a)).multiplyScalar(k * (0.6 + Math.random()))); };
  const puff = () => { for (let i = 0; i < 46; i++) mist.add(-0.3, 1.9, 0.2, -1.5 - Math.random() * 6, (Math.random() - 0.35) * 2.6, (Math.random() - 0.4) * 3.4); };
  return {
    bg, heroLift: -0.035, touch: () => [bottle.children[1], bottle.children[3], item.label],
    set(v, id) { Object.assign(a, v); item.set(v); if (id === 'mood') { moodAt = 0; burst(5); puff(); } if (id === 'strength') { puff(); burst(3); } },
    setName: item.setName, poke() { item.poke(); puff(); burst(6); spin += Math.PI * 2; }, secret(v) { peelT = v ? 1 : 0; },
    leave() { puff(); burst(4); },
    update({ dt, t, p, hand, narrow }) {
      const e = ease(dt, 3), evening = a.when === 'Evenings' ? ss(p, 2.4, 3) : 0, special = a.when === 'Special days' ? ss(p, 2.4, 3) : 0;
      dusk += (evening - dusk) * e; gold += (special - gold) * e; moodAt += (1 - moodAt) * ease(dt, 2);
      spread += (({ 'Up close': 0.5, 'Across a table': 0.85, 'Across a room': 1.3 }[a.strength]) - spread) * ease(dt, 1.8);
      bg.lerp(want.copy(HERO).lerp(C(MOOD[a.mood]), ss(p, 0.1, 0.8)).lerp(GOLD, gold * 0.7).lerp(DUSK, dusk), e); scene.environmentIntensity = lerp(0.75, 0.42, dusk);
      const show = 0.35 + 0.65 * ss(p, 0.2, 1), calm = 1 - near(p, last, 0.8) * 0.75, reach = lerp(0.85, spread, ss(p, 1.2, 2));
      for (const n of notes) {
        n.on += ((n.mood === a.mood ? 1 : 0) - n.on) * ease(dt, 2.6); n.mesh.visible = n.on > 0.01; if (!n.mesh.visible) continue;
        n.bits.forEach((b, i) => {
          b.a += dt * b.w * (1 + (1 - moodAt) * 5); const r = Math.max(1.75, b.r * reach), y = b.y * lerp(0.75, 1, reach) + Math.sin(t * 0.7 + b.rx) * 0.25;
          M.position.set(Math.cos(b.a) * r, y, Math.sin(b.a) * r); d.copy(M.position).add(b.o).sub(hand); const q = d.length(); if (q < 1.7) b.v.addScaledVector(d.normalize(), (1.7 - q) * 26 * dt);
          b.v.addScaledVector(b.o, -5 * dt).multiplyScalar(Math.exp(-dt * 2.2)); b.o.addScaledVector(b.v, dt); M.position.add(b.o);
          M.rotation.set(b.rx + t * b.w * 2 + b.o.x, b.ry + t * b.w * 3 + b.o.y, b.rx); M.scale.setScalar(b.s * n.on * show * calm * clamp((r - 1.2) * 2, 0, 1)); M.updateMatrix(); n.mesh.setMatrixAt(i, M.matrix);
        }); n.mesh.instanceMatrix.needsUpdate = true;
      }
      const ring = near(p, 2, 0.9); rings.forEach((m, i) => { const f = (t * 0.22 + i / 3) % 1; m.scale.setScalar(1.3 + f * spread * 6.2); m.material.opacity = ring * (1 - f) * 0.95; m.visible = ring > 0.01; });
      flakes.visible = gold > 0.01; if (flakes.visible) { fb.forEach((f, i) => { M.position.set(f[0] + Math.sin(t + f[3]) * 0.4, 6 - ((f[1] + t * 0.9) % 12), f[2]); M.rotation.set(t * 2 + f[3], t * 1.4 + f[3], 0); M.scale.setScalar(gold); M.updateMatrix(); flakes.setMatrixAt(i, M.matrix); }); flakes.instanceMatrix.needsUpdate = true; }
      lights.visible = dusk > 0.01; lights.children.forEach((s, i) => { s.material.opacity = dusk * (0.35 + 0.25 * Math.sin(t * 0.9 + i)); });
      // your cursor leaves a trail of mist behind it
      const moved = prev.distanceTo(hand); if (t && moved > 0.09) { if (moved < 3) mist.add(hand.x, hand.y, hand.z, (Math.random() - 0.5) * 0.5, 0.25, 0); prev.copy(hand); }
      mist.u.uColor.value.lerp(mistT.set(MIST[a.mood]), e); mist.update(dt);
      item.update(dt, t); bottle.rotation.y += ((lerp(-0.35, 0, near(p, last, 1)) + spin + Math.sin(t * 0.5) * 0.14 * (1 - near(p, last, 1))) - bottle.rotation.y) * ease(dt, 3.2); bottle.position.y = Math.sin(t * 0.9) * 0.08;
      peel += (peelT - peel) * ease(dt, peelT ? 1.6 : 6); const L = item.label; L.position.set(peel * 1.1, -0.12 - ss(peel, 0.45, 1) * 4.5, 0.482 + peel * 1.1); L.rotation.set(-peel * 1.2, 0, -peel * 0.9); L.visible = peel < 0.985;
    },
    camera({ p, narrow }, pos, look) { cam(p, pos, look); const k = near(p, 2, 1); pos.multiplyScalar(1 + k * (spread - 0.75) * 0.3 + (narrow ? near(p, 0, 1) * 0.45 : 0)); },
  };
}
