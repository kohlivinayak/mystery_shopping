import * as THREE from 'three';
import { watch } from '../products.js';
import { C, clamp, ease, lerp, mixStops, near, ss, stops } from '../kit.js';

// a day goes by as you scroll: breakfast light to after dark
const DAY = ['#f3d3c0', '#fbe3b4', '#cfe3f2', '#d9d3ee', '#f4c3b0', '#8b5a7d', '#2f1840'].map(C);
const BURST = [0, 0.85, 0.75, 0.6, 0.4, 0.18, 0]; // how far apart the parts are at each chapter

function gearGeometry(teeth, depth) {
  const s = new THREE.Shape(), step = (Math.PI * 2) / teeth, tip = 1, root = 1 - 2.6 / teeth;
  for (let i = 0; i < teeth; i++) for (const [f, r] of [[0, root], [0.22, root], [0.34, tip], [0.66, tip], [0.78, root]]) { const a = (i + f) * step; s[i + f ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const spokes = 5, inR = 0.24, outR = root - 0.15;
  for (let i = 0; i < spokes; i++) { const a = (i / spokes) * Math.PI * 2 + 0.13, b = ((i + 1) / spokes) * Math.PI * 2 - 0.13, h = new THREE.Path(); h.absarc(0, 0, outR, a, b, false); h.absarc(0, 0, inR, b - 0.12, a + 0.12, true); h.closePath(); s.holes.push(h); }
  const hub = new THREE.Path(); hub.absarc(0, 0, 0.07, 0, Math.PI * 2, true); s.holes.push(hub);
  return new THREE.ExtrudeGeometry(s, { depth, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, -depth / 2);
}

export default function create({ scene, guest, small, last }) {
  const item = watch(guest), { rim, notches, crown, dial, hands, pin, head } = item.parts; scene.add(item.g);
  const brass = new THREE.MeshStandardMaterial({ color: '#e0a23c', metalness: 0.95, roughness: 0.28 }), rose = new THREE.MeshStandardMaterial({ color: '#c9596f', metalness: 0.85, roughness: 0.32 }), steel = new THREE.MeshStandardMaterial({ color: '#c7ccd6', metalness: 0.95, roughness: 0.25 });
  const mats = [brass, rose, steel], geos = [gearGeometry(14, 0.12), gearGeometry(22, 0.1), gearGeometry(32, 0.08)];
  // the movement: small meshing gears that live behind the dial
  const movement = new THREE.Group(); head.add(movement);
  const small5 = [[0, 0, 0.44, 1], [0.6, 0.18, 0.21, 0], [-0.44, 0.44, 0.22, 0], [-0.3, -0.56, 0.25, 0], [0.37, -0.5, 0.2, 0]].map(([x, y, r, g], i) => { const m = new THREE.Mesh(geos[g], mats[i % 3]); m.position.set(x, y, (i % 2) * 0.09); m.scale.set(r, r, 0.8); m.castShadow = true; movement.add(m); return { m, k: (i ? -0.44 / r : 1) }; });
  // and the giant ones you walk between
  const big = [[-5.5, 3.1, -3.5, 2.5, 2], [-3, -4.4, -4, 2.1, 1], [6.1, 3.6, -5, 3, 2], [5, -3.6, -2.5, 1.9, 0], [0.8, 5.4, -6, 2.4, 1], [-8.6, -1.4, -6, 3.1, 2], [9.6, -0.6, -7, 3.2, 1], [1.8, -5.6, -7, 2.8, 2], [-4.9, 0.2, 3.6, 1.05, 0], [5.6, 1.1, 3.2, 1.15, 1], [-6.6, 6.5, -8, 3, 0], [3.2, 0.6, -9, 3.6, 2]].slice(0, small ? 9 : 12)
    .map(([x, y, z, r, g], i) => { const m = new THREE.Mesh(geos[g], mats[(i * 2 + 1) % 3]); m.scale.set(r, r, r * 1.3); m.castShadow = m.receiveShadow = true; scene.add(m); return { m, at: new THREE.Vector3(x, y, z), k: (i % 2 ? -1 : 1) * 1.6 / r, tilt: ((i * 7) % 5 - 2) * 0.09 }; });

  const base = { rim: rim.position.z, notches: notches.position.z, dial: dial.position.z, pin: pin.position.z, crown: crown.position.x, hands: hands.map((h) => h.position.z) };
  const bg = DAY[0].clone(), want = new THREE.Color(); let wound = 0, apart = 0, spin = 0, stop = 0, kick = 0;
  const cam = stops([[[0.4, 0.8, 9.4], [0, 0, 0.3]], [[5.2, 1.7, 9.4], [-0.1, 0, 1.7]], [[-6, 1.4, 7.6], [0, 0, 2]], [[2.6, -1.4, 9], [0, 0, 1.6]], [[-3.8, 2.8, 8.4], [0, 0, 1.1]], [[4, 0.4, 8], [0, 0, 0.7]], [[0, 0.1, 6.6], [0, 0, 1]]]);
  return {
    bg, touch: () => [item.g],
    set(v, id) { item.set(v); if (id) kick = 1; }, setName: item.setName,
    poke() { item.poke(); kick = 1.6; spin += Math.PI * 2; }, leave() { item.poke(); kick = 1; },
    secret(v) { stop = v ? 1 : 0; item.setSecret(v); },
    update({ dt, t, p, moved }) {
      kick *= Math.exp(-dt * 1.6); wound += dt * (0.22 + kick * 5) + moved * 5; // scrolling winds it, forwards and back
      const i = clamp(Math.floor(p), 0, 6), goal = lerp(BURST[i], BURST[Math.min(i + 1, 6)], clamp(p - i, 0, 1)); apart += (goal - apart) * ease(dt, 6);
      bg.lerp(mixStops(DAY, p, want), ease(dt, 5)); scene.environmentIntensity = lerp(0.8, 0.5, ss(p, 4.6, 6));
      const x = apart; rim.position.z = base.rim + x * 3.3; notches.position.z = base.notches + x * 3.3; dial.position.z = base.dial + x * 1.75; pin.position.z = base.pin + x * 2.85; crown.position.x = base.crown + x * 0.8;
      hands.forEach((h, k) => { h.position.z = base.hands[k] + x * (2.1 + k * 0.32); }); movement.position.z = 0.02 + x * 0.95; movement.visible = x > 0.02;
      small5.forEach(({ m, k }) => { m.rotation.z = wound * k * 1.4; });
      const came = ss(p, 0.05, 0.95); big.forEach(({ m, at, k, tilt }) => { m.position.copy(at).multiplyScalar(1 + (1 - came) * (at.x < 1 ? 1.5 : 0.45)); m.position.y += Math.sin(t * 0.4 + at.x) * 0.1; m.rotation.set(tilt, tilt * 1.4, wound * k); });
      item.update(dt, t, stop); if (stop) hands.forEach((h) => { h.rotation.z += (Math.round(h.rotation.z / (Math.PI * 2)) * Math.PI * 2 - h.rotation.z) * ease(dt, 5); });
      const still = near(p, last, 1); item.g.rotation.y += ((lerp(-0.3, 0, still) + spin + Math.sin(t * 0.45) * 0.1 * (1 - still)) - item.g.rotation.y) * ease(dt, 3); item.g.position.y = Math.sin(t * 0.8) * 0.05;
    },
    camera({ p }, pos, look) { cam(p, pos, look); },
  };
}
