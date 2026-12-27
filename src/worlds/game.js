import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { art, C, clamp, D, ease, fitText, lerp, near, ss } from '../kit.js';

const STOPS = [0, 3, 8, 10, 14, 20, 24]; // the tile you are on at each chapter; the gaps are what the dice shows
const TILES = 25, HERO = C('#fbdcae'), NEON = C('#1a0b38');
const FEEL = { 'Quick and silly': '#fbdcae', Clever: '#cfe3c4', 'Team effort': '#d9cfe8' }, PLAY = { Story: '#22105a', Action: '#3a0a2e', Sports: '#0a2f38', Racing: '#38160a' };
const BOARD = ['#c81e5b', '#ffb52e', '#2b7f86', '#fff6f4'].map(C), GLOW = ['#ff3d8b', '#ffd23d', '#35e0ff', '#a96bff'].map(C);
const spot = (i, out = new THREE.Vector3()) => out.set(Math.sin(i * 0.5) * 2.3, 0, -i * 1.32);
const FACES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], VALUES = [1, 6, 2, 5, 3, 4];

const pips = (n) => new THREE.MeshStandardMaterial({ roughness: 0.4, map: art(256, 256, (x) => { x.fillStyle = '#fff6f4'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#c81e5b'; const at = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[n]; for (const [a, b] of at) { x.beginPath(); x.arc(60 + a * 68, 60 + b * 68, 25, 0, 7); x.fill(); } }) });
const pawnGeo = new THREE.LatheGeometry([[0, 0], [0.36, 0], [0.38, 0.07], [0.33, 0.15], [0.2, 0.24], [0.13, 0.46], [0.12, 0.62], [0.21, 0.67], [0.2, 0.72], [0.11, 0.75], [0.2, 0.86], [0.23, 0.98], [0.18, 1.12], [0.08, 1.19], [0, 1.2]].map(([x, y]) => new THREE.Vector2(x, y)).reduce((a, q, i, l) => (i ? [...a, ...new THREE.SplineCurve([l[Math.max(i - 2, 0)], l[i - 1], q, l[Math.min(i + 1, l.length - 1)]]).getPoints(12).slice(5, 9).map((s) => s.setX(Math.max(s.x, 0)))] : [q]), []), 48);

export default function create({ scene, sun, guest, small, last }) {
  scene.fog = new THREE.Fog('#fff', 12, 34); const M = new THREE.Object3D(), v = new THREE.Vector3();
  /* path */
  const tiles = new THREE.InstancedMesh(new RoundedBoxGeometry(1.12, 0.24, 1.12, 3, 0.08), new THREE.MeshStandardMaterial({ roughness: 0.55 }), TILES); tiles.receiveShadow = tiles.castShadow = true; tiles.frustumCulled = false; scene.add(tiles);
  const rim = new THREE.InstancedMesh(new THREE.TorusGeometry(0.76, 0.028, 6, 4).rotateZ(Math.PI / 4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial(), TILES); rim.frustumCulled = false; scene.add(rim);
  const q = new THREE.MeshBasicMaterial({ transparent: true, map: art(200, 200, (x) => { x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = `170px ${D}`; x.fillText('?', 100, 162); }) });
  const marks = STOPS.slice(1, -1).map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75).rotateX(-Math.PI / 2), q); spot(i, m.position); m.position.y = 0.13; scene.add(m); return m; });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#5a1a3a', opacity: 0.22 })); floor.position.y = -0.14; floor.receiveShadow = true; scene.add(floor);
  const grid = new THREE.GridHelper(120, 80, '#ff3d8b', '#7a3dff'); grid.position.y = -0.12; grid.material.transparent = true; scene.add(grid);

  /* scenery: a toy village for the board, a neon city for the console */
  const toys = [], neon = [], std = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }), wood = std('#8a5a33'), leaf = [std('#2f7d5b'), std('#5fa35a')], wall = ['#fff6f4', '#ffb52e', '#c81e5b', '#2b7f86'].map(std);
  const cone = new THREE.ConeGeometry(0.5, 1.1, 24), trunk = new THREE.CylinderGeometry(0.09, 0.11, 0.3, 12), cube = new RoundedBoxGeometry(1, 0.85, 0.9, 3, 0.05), roof = new THREE.CylinderGeometry(0.62, 0.62, 1.12, 3).rotateX(-Math.PI / 2);
  const mesh = (geo, m, x, y, z, s = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.setScalar(s); o.castShadow = o.receiveShadow = true; return o; };
  const cage = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)), pyr = new THREE.EdgesGeometry(new THREE.ConeGeometry(0.9, 1.5, 4).translate(0, 0.75, 0));
  const glassBox = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), glassPyr = new THREE.ConeGeometry(0.9, 1.5, 4).translate(0, 0.75, 0);
  const dieMats = VALUES.map(pips), dieGeo = new RoundedBoxGeometry(0.72, 0.72, 0.72, 5, 0.12);
  for (let i = -3; i < 30; i++) for (const side of [-1, 1]) {
    const c = spot(i, v), r = Math.abs(Math.sin(i * 12.9 + side * 4.1)), x = c.x + side * (2 + r * 3.4), z = c.z + r * 0.8, g = new THREE.Group(); g.position.set(x, -0.14, z); const kind = (i * 3 + (side > 0 ? 1 : 0) + 9) % 7;
    if (kind < 3) { g.add(mesh(trunk, wood, 0, 0.15, 0), mesh(cone, leaf[kind % 2], 0, 0.8, 0), mesh(cone, leaf[kind % 2], 0, 1.25, 0, 0.72)); }
    else if (kind < 5) { const h = mesh(cube, wall[(i + 9) % 4], 0, 0.42, 0), t = mesh(roof, wall[(i + 11) % 4], 0, 1.14, 0); t.scale.set(1, 0.75, 1); g.add(h, t); g.rotation.y = r * 1.5 - 0.7; }
    else if (kind === 5) { const d = mesh(dieGeo, dieMats, 0, 0.5, 0, 1.35); d.rotation.set(0, r * 3, 0); g.add(d); }
    else for (let k = 0; k < 6; k++) { const card = mesh(new RoundedBoxGeometry(0.8, 0.05, 1.1, 2, 0.02), wall[k % 4], 0, 0.04 + k * 0.07, 0); card.rotation.y = k * 0.12; g.add(card); }
    if (side < 0 && i < 10) g.userData.shy = true; // keeps the headline clear
    scene.add(g); toys.push({ g, s: 0.8 + r * 0.5 });
    const l = new THREE.LineSegments(i % 3 ? cage : pyr, new THREE.LineBasicMaterial({ color: GLOW[(i + (side > 0 ? 2 : 0) + 8) % 4] })), h = 1 + r * 4; l.add(new THREE.Mesh(i % 3 ? glassBox : glassPyr, new THREE.MeshBasicMaterial({ color: l.material.color, transparent: true, opacity: 0.2, depthWrite: false }))); l.position.set(x + side * 0.8, -0.12, z); scene.add(l); neon.push({ l, h: i % 3 ? h : 1.3, w: i % 3 ? 1.1 : 1.3 });
  }
  const coinGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.05, 28).rotateX(Math.PI / 2), coinMat = new THREE.MeshStandardMaterial({ color: '#ffd23d', metalness: 0.7, roughness: 0.25, emissive: '#ff9d00', emissiveIntensity: 0.5 });
  const coins = Array.from({ length: TILES - 1 }, (_, i) => i + 1).filter((i) => !STOPS.includes(i)).map((i) => { const m = new THREE.Mesh(coinGeo, coinMat); spot(i, m.position); scene.add(m); return { m, i, s: 0 }; });

  /* you, and whoever you're playing with */
  const flagTex = art(420, 160, (x, w) => { x.fillStyle = '#fff6f4'; x.fillRect(0, 0, w, 160); x.fillStyle = '#c81e5b'; x.textAlign = 'center'; fitText(x, guest || 'You', 84, 370, w / 2, 108); });
  const you = new THREE.Group(), body = new THREE.Mesh(pawnGeo, new THREE.MeshStandardMaterial({ color: '#c81e5b', roughness: 0.3, emissive: '#ff2f7e', emissiveIntensity: 0 })); body.castShadow = true;
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.4), new THREE.MeshBasicMaterial({ map: flagTex, side: THREE.DoubleSide, fog: false })), pole = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.75, 8), std('#eab04a'), 0, 1.45, 0); tag.position.set(0.54, 1.62, 0); you.add(body, tag, pole); scene.add(you);
  const pals = ['#2b7f86', '#ffb52e', '#5b2a83', '#2f8f5a', '#23407c'].map((c) => { const m = new THREE.Mesh(pawnGeo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.3 })); m.castShadow = true; scene.add(m); return { m, s: 0 }; });
  const die = new THREE.Mesh(dieGeo, dieMats); die.castShadow = true; scene.add(die);

  /* the prize: a box in a box in a box */
  const prize = new THREE.Group(); spot(26.3, prize.position); prize.position.x = spot(24, v).x; scene.add(prize);
  const nest = [1.9, 1.35, 0.95, 0.64].map((s, i) => { const g = new THREE.Group(), c = wall[[2, 1, 3, 0][i]], side = (w, h, d, x, y, z) => g.add(mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z)); side(s, 0.05, s, 0, 0.03, 0); side(s, s * 0.8, 0.05, 0, s * 0.4, s / 2); side(s, s * 0.8, 0.05, 0, s * 0.4, -s / 2); side(0.05, s * 0.8, s, s / 2, s * 0.4, 0); side(0.05, s * 0.8, s, -s / 2, s * 0.4, 0);
    const lid = new THREE.Group(), ribbon = wall[[1, 2, 1, 2][i]]; lid.add(mesh(new RoundedBoxGeometry(s * 1.08, s * 0.16, s * 1.08, 3, 0.03), c, 0, 0, 0), mesh(new THREE.BoxGeometry(s * 0.16, s * 0.175, s * 1.1), ribbon, 0, 0.003, 0), mesh(new THREE.BoxGeometry(s * 1.1, s * 0.175, s * 0.16), ribbon, 0, 0.003, 0)); lid.position.y = s * 0.86; g.add(lid); prize.add(g); return { g, lid, s }; });
  const note = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.85), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false, map: art(800, 400, (x, w, h) => { x.fillStyle = '#fff6f4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c81e5b'; x.lineWidth = 22; x.strokeRect(11, 11, w - 22, h - 22); x.fillStyle = '#c81e5b'; x.textAlign = 'center'; fitText(x, 'Nice try', 130, 680, w / 2, 195); x.fillStyle = '#3d0b2c'; fitText(x, guest || 'player one', 84, 640, w / 2, 310); }) })); prize.add(note);

  const a = { type: 'Board game', players: '2', feel: 'Quick and silly', play: 'Story', age: 'Under 12' }, bg = HERO.clone(), want = new THREE.Color(), at = new THREE.Vector3(), nextAt = new THREE.Vector3(), quat = new THREE.Quaternion(), toward = new THREE.Vector3(0, 0.75, 0.66).normalize(), col = new THREE.Color();
  let lit = 0, tile = 0, size = 1, roll = 0, value = 3, open = 0, openT = 0, hop = 0;
  const face = (n) => quat.setFromUnitVectors(v.set(...FACES[VALUES.indexOf(n)]), toward); die.quaternion.copy(face(3));
  const throwDie = (n) => { value = n; roll = 1; };
  return {
    bg, heroLift: 0.13, touch: () => (openT || tile > 23 ? [prize] : [die, you]),
    set(n) { Object.assign(a, n); }, setName(n) { guest = n; flagTex.redraw(); note.material.map.redraw(); },
    poke() { throwDie(1 + Math.floor(Math.random() * 6)); hop = 1; },
    leave(i) { if (i >= STOPS.length - 1) return null; throwDie(STOPS[i + 1] - STOPS[i]); return new Promise((r) => setTimeout(r, 1050)); },
    secret(n) { openT = n ? 1 : 0; },
    update({ dt, t, p, narrow }) {
      const e = ease(dt, 3), ps = a.type === 'PS game'; lit += ((ps ? ss(p, 0.4, 0.9) : 0) - lit) * ease(dt, 2.6);
      bg.lerp(want.copy(HERO).lerp(C(ps ? PLAY[a.play] : FEEL[a.feel]), ss(p, ps ? 0.4 : 2.3, ps ? 0.9 : 3)), e); sun.intensity = lerp(1.35, 1, lit); scene.environmentIntensity = lerp(0.5, 0.4, lit); body.material.emissiveIntensity = lit * 0.55;
      grid.visible = lit > 0.01; grid.material.opacity = lit * 0.75;
      const i = clamp(Math.floor(p), 0, last), f = clamp(p - i, 0, 1), was = tile; tile = lerp(STOPS[i], STOPS[Math.min(i + 1, last)], f);
      const lo = Math.floor(tile), u = tile - lo; spot(lo, at); at.lerp(spot(lo + 1, nextAt), ss(u, 0, 1)); hop = Math.max(0, hop - dt * 1.6); you.position.copy(at); you.position.y = 0.12 + Math.sin(Math.PI * u) * 0.85 + Math.sin(Math.PI * hop) * 0.9;
      size += (({ 'Under 12': 0.78, '12 to 17': 1, '18 or over': 1.25 }[a.age] * ss(p, 3.2, 4) + (1 - ss(p, 3.2, 4))) - size) * e; const squash = 1 + (u > 0.02 && u < 0.98 ? 0.07 : 0); you.scale.set(size / Math.sqrt(squash), size * squash, size / Math.sqrt(squash)); you.rotation.y = Math.sin(t * 0.8) * 0.12; you.rotation.z = (tile - was) * -0.4;
      const count = ps ? 0 : { 2: 1, '3 to 4': 3, '5 or more': 5 }[a.players], come = ss(p, 1.3, 2); pals.forEach((o, k) => { o.s += ((k < count ? 1 : 0) * come - o.s) * ease(dt, 5); o.m.visible = o.s > 0.01; const b = Math.max(0, tile - 0.75 - k * 0.72), bl = Math.floor(b), bu = b - bl; spot(bl, o.m.position).lerp(spot(bl + 1, nextAt), ss(bu, 0, 1)); o.m.position.x += (k % 2 ? -1 : 1) * 0.95; o.m.position.y = -0.1 + (bu > 0.02 ? Math.sin(Math.PI * bu) * 0.7 : 0) + Math.abs(Math.sin(t * 2.2 + k)) * 0.07; o.m.scale.setScalar(o.s * 0.82); });
      for (let k = 0; k < TILES; k++) { spot(k, M.position); const on = Math.max(0, 1 - Math.abs(tile - k)), stop = STOPS.includes(k); M.position.y = -on * 0.05 + (lit > 0.01 ? Math.sin(t * 1.6 - k * 0.6) * 0.07 * lit : 0); M.rotation.set(0, 0, 0); M.scale.set(stop ? 1.14 : 1, 1, stop ? 1.14 : 1); M.updateMatrix(); tiles.setMatrixAt(k, M.matrix); tiles.setColorAt(k, col.copy(BOARD[k % 4]).lerp(want.set('#2a1458'), lit * 0.92)); M.position.y += 0.13; M.scale.multiplyScalar(Math.max(0.001, lit)); M.updateMatrix(); rim.setMatrixAt(k, M.matrix); rim.setColorAt(k, col.copy(GLOW[k % 4])); }
      tiles.instanceMatrix.needsUpdate = rim.instanceMatrix.needsUpdate = true; tiles.instanceColor.needsUpdate = rim.instanceColor.needsUpdate = true; rim.visible = lit > 0.01; q.color.set(lit > 0.5 ? '#ffffff' : '#2c0720');
      const clear = (z) => 1 - ss(z - at.z, 0.6, 2.4); // scenery folds away before it blocks the camera
      toys.forEach(({ g, s }) => { g.visible = lit < 0.99; g.scale.setScalar(Math.max(0.001, s * (1 - lit) * (g.userData.shy ? ss(p, 0.15, 0.8) : 1) * clear(g.position.z))); }); neon.forEach(({ l, h, w }, k) => { l.visible = lit > 0.01; l.scale.set(w, Math.max(0.001, h * lit * clear(l.position.z) * (1 + Math.sin(t * 2 + k) * 0.06)), w); });
      coins.forEach((c) => { c.s += ((c.i > tile + 0.25 ? lit : 0) - c.s) * ease(dt, 10); c.m.visible = c.s > 0.01; c.m.position.y = 0.62 + (1 - c.s) * 0.7 * lit + Math.sin(t * 2 + c.i) * 0.05; c.m.rotation.y = t * 2.6 + c.i; c.m.scale.setScalar(Math.max(0.001, c.s)); });
      // the die hovers beside you, tumbles, then lands on exactly the number of hops to the next stop
      roll = Math.max(0, roll - dt * 1.05); const away = 1 - ss(p, last - 0.7, last - 0.2); die.visible = away > 0.01; die.scale.setScalar(Math.max(0.001, away)); die.position.copy(at).add(v.set(narrow ? 0.95 : 1.25, 0.95 + Math.sin(t * 1.4) * 0.06 + Math.sin(Math.PI * clamp(roll, 0, 1)) * 1.3, 0.35));
      if (roll > 0.28) { die.rotateX(dt * 15); die.rotateY(dt * 11); } else die.quaternion.slerp(face(value), ease(dt, 12));
      open += (openT ? dt * 0.62 : -open * ease(dt, 8)); open = clamp(open, 0, 1.35); nest.forEach((b, k) => { const o = ss(open, k * 0.22, k * 0.22 + 0.4); b.lid.position.set((k % 2 ? -1 : 1) * o * 2.1, b.s * 0.86 + Math.sin(o * Math.PI * 0.72) * 2.7 - o * 0.6, -o * 0.5); b.lid.rotation.set(o * 2.4, 0, (k % 2 ? 1 : -1) * o * 2.6); b.g.position.y = 0.04 + k * 0.05 + ss(open, k * 0.22 - 0.05, k * 0.22 + 0.35) * k * 0.42; b.g.visible = k === 0 || open > (k - 1) * 0.22; });
      const up = ss(open, 0.95, 1.3); note.visible = up > 0.01; note.position.set(0, 1.5 + up * 1.05, 0.25); note.scale.setScalar(Math.max(0.001, up)); note.rotation.y = Math.sin(t) * 0.12;
      sun.position.set(at.x + 4, 8, at.z + 6); sun.target.position.copy(at);
    },
    camera({ p }, pos, look) {
      const sway = Math.sin(p * 2.1) * 1.9, end = ss(p, last - 0.9, last); pos.set(at.x * 0.8 + sway * (1 - end) + 0.4, lerp(2.3, 2.7, ss(p, 0, 1)) + end * 0.9, at.z + 5.6 + end * 0.6); look.set(at.x * 0.9 + 0.2, lerp(1.75, 0.75, ss(p, 0, 1)) + end * 0.45, at.z - 0.9 - end * 1.4);
    },
  };
}
