import * as THREE from 'three';
import { book, game, perfume, surprise, watch } from '../products.js';
import { art, C, D, ease, lerp, near, Puffs, ss, stops } from '../kit.js';

const HERO = C('#cdebd8'), WHO = { 'Under 12': '#ffdf9e', '12 to 17': '#cfd8f5', '18 or over': '#f3bfd0' };
const LOOKS = [[perfume, { mood: 'Floral', strength: 'Across a table', when: 'Special days' }], [watch, { strap: 'Leather', metal: 'Gold', style: 'Dressy', size: 'Medium' }], [book, { mood: 'Gripping', length: 'A few weeks' }], [game, { type: 'Board game', feel: 'Clever' }]];

/** Everything we sell circles the box, dives in, and the lid shuts. */
export default function create({ scene, guest, small, last }) {
  const box = surprise(guest); scene.add(box.g);
  const things = LOOKS.map(([make, look], i) => { const o = make(''); o.set(look); const h = new THREE.Group(); h.add(o.g); scene.add(h); return { o, h, a: (i / 4) * Math.PI * 2 + 0.5, i }; });
  const N = small ? 40 : 80, M = new THREE.Object3D(), cards = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.34, 0.44), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8, map: art(170, 220, (x, w, h) => { x.fillStyle = '#fff6f4'; x.fillRect(0, 0, w, h); x.fillStyle = '#c81e5b'; x.textAlign = 'center'; x.font = `150px ${D}`; x.fillText('?', w / 2, 165); }) }), N); cards.frustumCulled = false; cards.castShadow = true; scene.add(cards);
  const bits = Array.from({ length: N }, () => ({ a: Math.random() * 6.283, r: 2.6 + Math.random() * 4.5, y: (Math.random() - 0.5) * 7, w: 0.15 + Math.random() * 0.3, k: Math.random() }));
  const dust = new Puffs(110, 0.9); scene.add(dust.mesh);
  const a = { budget: '', who: 'Under 12' }, bg = HERO.clone(), want = new THREE.Color(), v = new THREE.Vector3(), over = new THREE.Vector3(); let size = 0.85, turn = 0, rush = 0, out = false, hop = 0;
  const cam = stops([[[0, 2, 12.5], [0, 1, 0]], [[-3.4, 2.4, 10.6], [0, 0.1, 0]], [[3.2, 4.4, 10.2], [0, 0.2, 0]], [[0, 1.5, 8.6], [0, 0.55, 0]]]);
  const puff = () => { for (let i = 0; i < 26; i++) { const q = Math.random() * 6.283; dust.add(Math.cos(q) * 1.1, 0.5, Math.sin(q) * 1.1, Math.cos(q) * 3, 1 + Math.random() * 2, Math.sin(q) * 3); } };
  return {
    bg, heroLift: small ? 0.07 : 0.02, touch: () => [box.g], setName: box.setName,
    set(n, id) { Object.assign(a, n); if (id) { rush = 1; hop = 1; puff(); } }, poke() { box.poke(); hop = 1; puff(); }, leave() { rush = 1.5; box.poke(); puff(); }, secret(n) { out = n; box.setOut(n); if (n) puff(); },
    update({ dt, t, p, moved }) {
      const goal = a.budget.startsWith('Up') ? 0.85 : a.budget.startsWith('Above') ? 1.3 : 1.08; size += (lerp(0.95, goal, ss(p, 0.4, 1)) - size) * ease(dt, 4); hop = Math.max(0, hop - dt * 1.8); rush *= Math.exp(-dt * 1.3);
      bg.lerp(want.copy(HERO).lerp(C(WHO[a.who]), ss(p, 1.3, 2)), ease(dt, 3)); turn += dt * (0.28 + rush * 2.4) + moved * 1.2;
      const s = lerp(size, 1.12, near(p, last, 0.8)); box.g.scale.setScalar(s); box.g.position.y = -0.4 + Math.abs(Math.sin(hop * Math.PI * 2)) * 0.4 * hop; box.g.rotation.y = lerp(-0.45, 0, near(p, last, 0.8)) + Math.sin(t * 0.6) * 0.08; box.setGap(ss(p, last - 0.95, last - 0.8) * (1 - ss(p, last - 0.2, last - 0.05))); box.update(dt, t);
      for (const { o, h, a: q, i } of things) {
        const go = ss(p, last - 0.85 + i * 0.1, last - 0.45 + i * 0.1), ang = turn + q; v.set(Math.cos(ang) * 3.5, Math.sin(t * 0.9 + i * 2) * 0.35 + 0.1, Math.sin(ang) * 2.8); over.set(0, 2.6, 0);
        if (go < 0.6) v.lerp(over, ss(go, 0, 0.6)); else v.copy(over).lerp(over.clone().setY(-0.3), (go - 0.6) / 0.4);
        h.visible = go < 0.995; h.position.copy(v); h.rotation.set(0, Math.sin(t * 0.7 + i) * 0.5 + rush * 3 + go * 5, Math.sin(t + i) * 0.12); h.scale.setScalar(lerp(0.44, 0.16, go)); o.update(dt, t);
      }
      const swirl = 0.35 + near(p, 2, 1) * 0.65; bits.forEach((b, i) => { const go = ss(p, last - 0.9 + b.k * 0.35, last - 0.5 + b.k * 0.35), ang = b.a + turn * (1 + b.w * 2); M.position.set(Math.cos(ang) * b.r, b.y + Math.sin(t + b.a) * 0.3, Math.sin(ang) * b.r - 0.5).lerp(over.set(0, 0.2, 0), go); M.rotation.set(t * b.w * 3 + b.a, t * b.w * 4, b.a); M.scale.setScalar(Math.max(0.0001, (i / N < swirl ? 1 : 0) * (1 - go))); M.updateMatrix(); cards.setMatrixAt(i, M.matrix); }); cards.instanceMatrix.needsUpdate = true; dust.update(dt, 0.9);
    },
    camera({ p }, pos, look) { cam(p, pos, look); if (out) { pos.z += 1.3; look.y += 0.45; } },
  };
}
