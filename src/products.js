import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { art, C, D, fitText } from './kit.js';

// backgrounds stay light: dark headlines sit on them
const MOODS = {
  Fresh: { bg: C('#cfe6ea'), juice: C('#3fa9b5') }, Floral: { bg: C('#f6cdd8'), juice: C('#e0457b') },
  Warm: { bg: C('#fbdcae'), juice: C('#e8892b') }, Woody: { bg: C('#dbe2c6'), juice: C('#6f7d2c') },
};
const STRAPS = { Leather: C('#8a3d22'), Metal: C('#cfd3d8'), Rubber: C('#c81e5b') };
const METALS = { Silver: C('#d5d9de'), Gold: C('#eab04a'), Black: C('#2a2730') };
const WATCH_BG = { Leather: C('#f3d3c0'), Metal: C('#d3d9ec'), Rubber: C('#f8cbd8') };


export function perfume(guest = '') {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new RoundedBoxGeometry(2, 2.5, 0.95, 8, 0.2), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.04, transmission: 1, thickness: 0.35, ior: 1.42 }));
  const juiceMat = new THREE.MeshStandardMaterial({ color: MOODS.Fresh.juice.clone(), roughness: 0.25 });
  const juice = new THREE.Mesh(new RoundedBoxGeometry(1.72, 2.2, 0.66, 6, 0.12).translate(0, 1.1, 0), juiceMat); juice.position.y = -1.1;
  const gold = new THREE.MeshStandardMaterial({ color: '#eab04a', metalness: 0.9, roughness: 0.25 });
  const capMat = new THREE.MeshStandardMaterial({ color: '#3d0b2c', roughness: 0.35 });
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.26, 40), gold); neck.position.y = 1.36;
  const cap = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.72, 0.72, 6, 0.1), capMat); cap.position.y = 1.83;
  const label = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.24), new THREE.MeshStandardMaterial({ roughness: 0.8, map: art(620, 620, (x, w, h) => {
    x.fillStyle = '#fff6f4'; x.fillRect(0, 0, w, h); x.fillStyle = '#3d0b2c'; x.fillRect(70, 90, w - 140, 74); x.fillRect(70, 186, w - 240, 40);
    x.font = `250px ${D}`; x.fillStyle = '#c81e5b'; x.fillText('?', 60, 500);
    x.fillStyle = '#3d0b2c'; let s = 40; do { x.font = `${s}px ${D}`; s -= 2; } while (x.measureText(guest || 'you').width > 260); x.fillText('for', 300, 440); x.fillText(guest || 'you', 300, 494);
  }) }));
  label.position.set(0, -0.12, 0.482);
  const under = new THREE.Mesh(label.geometry, new THREE.MeshStandardMaterial({ roughness: 0.8, map: art(620, 620, (x, w, h) => {
    x.fillStyle = '#ffb52e'; x.fillRect(0, 0, w, h); x.fillStyle = '#3d0b2c'; x.textAlign = 'center'; fitText(x, 'Nice try', 110, 520, w / 2, 290); fitText(x, guest || 'you', 80, 500, w / 2, 400);
  }) })); under.position.copy(label.position); under.position.z -= 0.003;
  g.add(juice, glass, neck, cap, label, under);
  g.traverse((o) => { o.castShadow = o.isMesh && o !== glass; });

  const N = 260, pos = new Float32Array(N * 3).fill(-99), mist = [];
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dot = art(64, 64, (x) => { const r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); });
  const spray = new THREE.Points(pg, new THREE.PointsMaterial({ map: dot, size: 0.5, transparent: true, depthWrite: false, opacity: 0.55 })); spray.frustumCulled = false;
  g.add(spray);
  let level = 0.4, levelT = 0.4, amount = 60, press = 0; const bg = MOODS.Fresh.bg.clone(), juiceT = MOODS.Fresh.juice.clone(), capT = C('#3d0b2c');
  return {
    g, bg, label, setName(n) { guest = n; label.material.map.redraw(); under.material.map.redraw(); },
    set(a) {
      bg.copy(MOODS[a.mood]?.bg ?? MOODS.Fresh.bg); juiceT.copy(MOODS[a.mood]?.juice ?? MOODS.Fresh.juice);
      const i = { 'Up close': 0, 'Across a table': 1, 'Across a room': 2 }[a.strength] ?? 1; levelT = [0.4, 0.68, 0.96][i]; amount = [60, 120, 220][i];
      capT.set({ 'Every day': '#fff6f4', Evenings: '#3d0b2c', 'Special days': '#eab04a' }[a.when] ?? '#3d0b2c');
    },
    poke() { press = 1; mist.length = 0; for (let i = 0; i < amount; i++) { const a = Math.random() * 6.28, s = Math.random() * 0.9; mist.push({ p: new THREE.Vector3(-0.45, 1.85, 0.1), v: new THREE.Vector3(-2.2 - Math.random() * 3.2, Math.cos(a) * s + 0.5, Math.sin(a) * s), life: 1 + Math.random() }); } },
    update(dt) {
      const e = 1 - Math.exp(-dt * 4); level += (levelT - level) * e; juice.scale.y = level; juiceMat.color.lerp(juiceT, e); capMat.color.lerp(capT, e);
      press *= Math.exp(-dt * 6); cap.position.y = 1.83 - press * 0.13;
      pos.fill(-99); mist.forEach((m, i) => { m.life -= dt * 0.8; if (m.life <= 0) return; m.v.multiplyScalar(Math.exp(-dt * 1.6)); m.p.addScaledVector(m.v, dt); m.p.toArray(pos, i * 3); }); pg.attributes.position.needsUpdate = true;
    },
  };
}

export function watch(guest = '') {
  let secret = false;
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: METALS.Silver.clone(), metalness: 0.95, roughness: 0.24 });
  const strapMat = new THREE.MeshStandardMaterial({ color: STRAPS.Leather.clone(), roughness: 0.7 });
  const RY = 1.55, RZ = 1.25;
  // a band around an invisible wrist: ellipse in the YZ plane, extruded across X
  const ring = new THREE.Shape(); ring.absellipse(0, 0, RZ, RY, 0, Math.PI * 2);
  const hole = new THREE.Path(); hole.absellipse(0, 0, RZ - 0.13, RY - 0.13, 0, Math.PI * 2); ring.holes.push(hole);
  const band = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: 0.86, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 64 }).translate(0, 0, -0.43).rotateY(-Math.PI / 2), strapMat);
  const n = 30, links = new THREE.InstancedMesh(new RoundedBoxGeometry(0.94, 0.27, 0.17, 3, 0.05), metal, n), m = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; m.position.set(0, Math.sin(a) * (RY - 0.05), Math.cos(a) * (RZ - 0.05)); m.rotation.x = -Math.atan2(Math.sin(a) * RZ, Math.cos(a) * RY); m.updateMatrix(); links.setMatrixAt(i, m.matrix); }

  const head = new THREE.Group(); head.position.z = RZ + 0.1;
  const cyl = (r, h, mat, z, seg = 72) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); c.rotation.x = Math.PI / 2; c.position.z = z; head.add(c); return c; };
  cyl(0.98, 0.3, metal, 0);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.07, 16, 72), metal); rim.position.z = 0.16; head.add(rim);
  const notches = new THREE.Group(); for (let i = 0; i < 36; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.17), metal), a = (i / 36) * Math.PI * 2; b.position.set(Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0.12); b.rotation.z = a; notches.add(b); } head.add(notches);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 20), metal); crown.rotation.z = Math.PI / 2; crown.position.x = 1.1; head.add(crown);
  for (const sx of [-0.4, 0.4]) for (const sy of [-1, 1]) { const l = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.46, 0.2, 3, 0.05), metal); l.position.set(sx, sy * 0.98, -0.09); l.rotation.x = sy * -0.42; head.add(l); }
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.88, 72), new THREE.MeshStandardMaterial({ roughness: 0.6, map: art(720, 720, (x, w) => {
    x.fillStyle = '#fff6f4'; x.fillRect(0, 0, w, w); x.translate(w / 2, w / 2); x.fillStyle = '#3d0b2c'; x.textAlign = 'center'; x.font = `64px ${D}`;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; x.fillText('?', Math.sin(a) * 285, -Math.cos(a) * 285 + 23); }
    if (secret) fitText(x, 'Nice try', 64, 330, 0, 130); else x.fillRect(-105, 92, 210, 40);
    x.fillStyle = '#a3134a'; fitText(x, guest ? `for ${guest}` : 'for you', 36, 260, 0, 182);
  }) })); dial.position.z = 0.155; head.add(dial);
  const hand = (w, l, color, z) => { const h = new THREE.Mesh(new THREE.BoxGeometry(w, l, 0.02).translate(0, l * 0.42, 0), new THREE.MeshStandardMaterial({ color, roughness: 0.5 })); h.position.z = z; head.add(h); return h; };
  const hh = hand(0.075, 0.44, '#3d0b2c', 0.18), mh = hand(0.05, 0.66, '#3d0b2c', 0.2), sh = hand(0.022, 0.78, '#c81e5b', 0.22); const pin = cyl(0.055, 0.05, metal, 0.225, 24);
  g.add(band, links, head); g.traverse((o) => { o.castShadow = o.isMesh; });

  let spin = 0, size = 1; const bg = WATCH_BG.Leather.clone(), metalT = METALS.Silver.clone(), strapT = STRAPS.Leather.clone(), goal = [0.8, 2.2, 4]; let next = 0;
  return {
    g, bg, metal, parts: { rim, notches, crown, dial, hands: [hh, mh, sh], pin, head },
    setName(n) { guest = n; dial.material.map.redraw(); }, setSecret(v) { if (v !== secret) { secret = v; dial.material.map.redraw(); } },
    set(a) {
      band.visible = a.strap !== 'Metal'; links.visible = !band.visible; strapT.copy(STRAPS[a.strap] ?? STRAPS.Leather); strapMat.roughness = a.strap === 'Rubber' ? 0.45 : 0.75; metalT.copy(METALS[a.metal] ?? METALS.Silver); bg.copy(WATCH_BG[a.strap] ?? WATCH_BG.Leather);
      notches.visible = a.style === 'Sporty'; rim.scale.set(1, 1, a.style === 'Dressy' ? 0.5 : 1.3); crown.scale.setScalar(a.style === 'Dressy' ? 0.75 : 1.15); size = { Slim: 0.88, Medium: 1, Broad: 1.1 }[a.size] ?? 1;
    },
    poke() { spin = 1; },
    update(dt, t, hold = 0) {
      const e = 1 - Math.exp(-dt * 4); metal.color.lerp(metalT, e); strapMat.color.lerp(strapT, e); head.scale.lerp(new THREE.Vector3(size, size, 1), e);
      spin *= Math.exp(-dt * 0.9);
      // the hands keep changing their mind, so it never shows a real time
      if (t > next) { next = t + 0.9; goal.forEach((_, i) => { goal[i] += (Math.random() - 0.5) * 5; }); }
      if (hold) goal.forEach((v, i) => { goal[i] = Math.round(v / (Math.PI * 2)) * Math.PI * 2; });
      [hh, mh, sh].forEach((h, i) => { goal[i] -= spin * dt * (14 + i * 9); h.rotation.z += (goal[i] - h.rotation.z) * (1 - Math.exp(-dt * 5)); });
    },
  };
}

const cover = (x, w, h, bg, line, title) => {
  x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = '#fff6f4'; x.font = `${w * 0.62}px ${D}`; x.textAlign = 'center'; x.fillText('?', w / 2, h * 0.6);
  x.fillStyle = '#2c0720'; x.fillRect(w * 0.12, h * 0.1, w * 0.76, h * 0.075); x.fillRect(w * 0.12, h * 0.2, w * 0.5, h * 0.04);
  x.fillStyle = '#fff6f4'; x.font = `${w * 0.066}px ${D}`; x.fillText(title, w / 2, h * 0.84); x.fillRect(w * 0.12, h * 0.89, w * 0.76, line);
};

const BOOKS = {
  Gripping: { bg: C('#d9cfe8'), c: C('#5b2a83') }, Comforting: { bg: C('#fbdcae'), c: C('#d9742b') },
  Funny: { bg: C('#f6cdd8'), c: C('#c81e5b') }, Thoughtful: { bg: C('#cfe6ea'), c: C('#23607c') },
};
export function book() {
  const g = new THREE.Group(), W = 1.85, H = 2.6, bg = BOOKS.Gripping.bg.clone(), tint = BOOKS.Gripping.c.clone();
  // white artwork multiplied by the cloth colour, so one drawing serves every mood
  const cloth = new THREE.MeshStandardMaterial({ color: tint.clone(), roughness: 0.75 });
  const paper = new THREE.MeshStandardMaterial({ color: '#fff3e2', roughness: 0.95 });
  const front = new THREE.MeshStandardMaterial({ roughness: 0.75, transparent: true, map: art(555, 780, (x, w, h) => { cover(x, w, h, '#000', 8, 'A good one'); x.globalCompositeOperation = 'source-over'; const d = x.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) if (d.data[i] + d.data[i + 1] + d.data[i + 2] < 24) d.data[i + 3] = 0; x.putImageData(d, 0, 0); }) });
  const inside = new THREE.MeshStandardMaterial({ roughness: 0.95, map: art(520, 760, (x, w, h) => { x.fillStyle = '#fff3e2'; x.fillRect(0, 0, w, h); x.fillStyle = '#3d0b2c'; x.textAlign = 'center'; x.font = `54px ${D}`; x.fillText('Chapter one', w / 2, 150); for (let i = 0; i < 13; i++) x.fillRect(70, 220 + i * 36, w - 140 - (i % 4 === 3 ? 150 : 0), 13); }) });
  const block = new THREE.Group(), pages = new THREE.Mesh(new THREE.BoxGeometry(W - 0.12, H - 0.14, 1), paper); block.add(pages);
  const first = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.14, H - 0.16), inside); g.add(block, first);
  const slab = () => new THREE.Mesh(new RoundedBoxGeometry(W, H, 0.07, 3, 0.03), cloth);
  const back = slab(), spine = new THREE.Mesh(new THREE.BoxGeometry(0.07, H, 1), cloth); spine.position.x = -W / 2 + 0.035;
  const hinge = new THREE.Group(), lid = slab(), face = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.97, H * 0.97), front); lid.position.x = W / 2; face.position.set(W / 2, 0, 0.04); hinge.position.x = -W / 2; hinge.add(lid, face);
  g.add(back, spine, hinge); g.traverse((o) => { o.castShadow = o.isMesh; });
  let thick = 0.3, thickT = 0.3, open = 0;
  return {
    g, bg,
    set(a) { const m = BOOKS[a.mood] ?? BOOKS.Gripping; bg.copy(m.bg); tint.copy(m.c); thickT = { 'One weekend': 0.3, 'A few weeks': 0.55, 'A big one': 0.95 }[a.length] ?? 0.4; },
    poke() { open = 1; },
    update(dt) {
      const e = 1 - Math.exp(-dt * 4); cloth.color.lerp(tint, e); thick += (thickT - thick) * e;
      pages.scale.z = thick; spine.scale.z = thick + 0.1; back.position.z = -thick / 2 - 0.03; hinge.position.z = thick / 2 + 0.03; first.position.z = thick / 2 + 0.004;
      open *= Math.exp(-dt * 0.55); hinge.rotation.y = -THREE.MathUtils.smoothstep(open, 0.25, 0.8) * 2.2;
    },
  };
}

const GAMES = { 'Quick and silly': ['#fbdcae', '#e0457b'], Clever: ['#dbe2c6', '#2f7d5b'], 'Team effort': ['#d9cfe8', '#6b3fa0'], Story: ['#d3d9ec', '#2b4fa8'], Action: ['#f8cbd8', '#c81e5b'], Sports: ['#d3ead6', '#2f8f5a'], Racing: ['#fbdcae', '#d9742b'] };
export function game() {
  const g = new THREE.Group(), bg = C('#fbdcae'), tint = C('#e0457b'), cloth = new THREE.MeshStandardMaterial({ color: tint.clone(), roughness: 0.7 });
  const print = (w, h, title) => new THREE.MeshStandardMaterial({ roughness: 0.7, transparent: true, map: art(w, h, (x) => {
    x.fillStyle = '#fff6f4'; x.textAlign = 'center'; x.font = `${h * 0.42}px ${D}`; x.fillText('?', w / 2, h * 0.66);
    x.fillStyle = '#2c0720'; x.fillRect(w * 0.1, h * 0.09, w * 0.8, h * 0.1); x.fillRect(w * 0.1, h * 0.215, w * 0.45, h * 0.04); x.fillStyle = '#fff6f4'; x.font = `${w * 0.07}px ${D}`; x.fillText(title, w / 2, h * 0.86); }) });
  /* board game: a boxed set with two dice that only roll question marks */
  const board = new THREE.Group(), box = new THREE.Mesh(new RoundedBoxGeometry(2.4, 2.4, 0.46, 4, 0.05), cloth), tray = new THREE.Mesh(new RoundedBoxGeometry(2.3, 2.3, 0.3, 4, 0.05), new THREE.MeshStandardMaterial({ color: '#fff6f4', roughness: 0.8 }));
  const bf = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), print(690, 690, 'Somebody will sulk')); box.position.z = 0.1; tray.position.z = -0.22; bf.position.z = 0.335; board.add(box, tray, bf);
  const pip = new THREE.MeshStandardMaterial({ roughness: 0.45, map: art(200, 200, (x) => { x.fillStyle = '#ffb52e'; x.fillRect(0, 0, 200, 200); x.fillStyle = '#3d0b2c'; x.textAlign = 'center'; x.font = `140px ${D}`; x.fillText('?', 100, 150); }) });
  const dice = [[-0.75, 0.95], [0.1, 1.15]].map(([x, z], i) => { const d = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.46, 0.46, 4, 0.07), pip); d.position.set(x, -0.97, z); d.rotation.y = 0.4 + i; board.add(d); return d; });
  /* console game: a plain case with the disc sliding out */
  const disc = new THREE.Group(), kase = new THREE.Group(), shell = new THREE.Mesh(new RoundedBoxGeometry(1.8, 2.4, 0.24, 4, 0.06), cloth), kf = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.28), print(510, 684, 'Press start'));
  kf.position.z = 0.125; const plate = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.86, 72), new THREE.MeshPhysicalMaterial({ color: '#dfe4f2', metalness: 0.85, roughness: 0.18, iridescence: 1, iridescenceIOR: 1.8, side: THREE.DoubleSide }));
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshStandardMaterial({ transparent: true, map: art(120, 120, (x) => { x.fillStyle = '#3d0b2c'; x.textAlign = 'center'; x.font = `100px ${D}`; x.fillText('?', 60, 96); }) })); mark.position.set(0, 0.52, 0.01);
  disc.add(plate, mark); disc.position.set(0.72, 0.1, -0.16); kase.position.x = -0.2; kase.add(shell, kf, disc); g.add(board, kase); g.traverse((o) => { o.castShadow = o.isMesh; });
  let hop = 0, type = 'Board game', slide = 0;
  return {
    g, bg,
    set(a) { type = a.type; board.visible = type !== 'PS game'; kase.visible = !board.visible; const [b, c] = GAMES[board.visible ? a.feel : a.play] ?? GAMES.Clever; bg.set(b); tint.set(c); },
    poke() { hop = 1; },
    update(dt, t) {
      cloth.color.lerp(tint, 1 - Math.exp(-dt * 4)); hop = Math.max(0, hop - dt * 0.8);
      dice.forEach((d, i) => { const h = Math.sin(hop * Math.PI); d.position.y = -0.97 + h * (1.1 + i * 0.4); d.rotation.x = hop * Math.PI * 4; d.rotation.z = hop * Math.PI * (i ? -4 : 2); });
      slide += ((hop > 0 ? 0.55 : 0) - slide) * (1 - Math.exp(-dt * 5)); disc.position.x = 0.72 + slide; disc.rotation.z -= dt * (0.4 + hop * 16);
    },
  };
}

/** The sealed box: the sixth door, the gift page and "Surprise me" all use it. */
export function surprise(guest = '') {
  const g = new THREE.Group(), top = new THREE.Group(), bg = C('#cdebd8'), S = 2.1, H = 1.55, std = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: 0.65, ...o });
  const card = std('#c81e5b'), dark = std('#8f1140'), ribbon = std('#ffb52e', { roughness: 0.4 }), add = (to, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; to.add(m); return m; };
  const wall = (w, d, x, z) => add(g, new RoundedBoxGeometry(w, H, d, 2, 0.02), card, x, 0, z);
  add(g, new THREE.BoxGeometry(S, 0.06, S), dark, 0, -H / 2 + 0.03, 0); wall(S, 0.08, 0, S / 2 - 0.04); wall(S, 0.08, 0, -S / 2 + 0.04); wall(0.08, S, S / 2 - 0.04, 0); wall(0.08, S, -S / 2 + 0.04, 0);
  for (const s of [-1, 1]) { add(g, new THREE.BoxGeometry(0.3, H, 0.02), ribbon, 0, 0, s * (S / 2 + 0.006)); add(g, new THREE.BoxGeometry(0.02, H, 0.3), ribbon, s * (S / 2 + 0.006), 0, 0); }
  // the lid is hinged along the back edge
  const LS = S + 0.14; top.position.set(0, H / 2, -LS / 2); add(top, new RoundedBoxGeometry(LS, 0.36, LS, 3, 0.04), card, 0, 0.1, LS / 2);
  add(top, new THREE.BoxGeometry(0.3, 0.375, LS + 0.02), ribbon, 0, 0.1, LS / 2); add(top, new THREE.BoxGeometry(LS + 0.02, 0.375, 0.3), ribbon, 0, 0.1, LS / 2);
  for (const s of [-1, 1]) { const loop = add(top, new THREE.TorusGeometry(0.27, 0.085, 14, 40), ribbon, s * 0.3, 0.5, LS / 2); loop.scale.set(1.25, 0.8, 1.6); loop.rotation.z = s * 0.45; } add(top, new THREE.SphereGeometry(0.15, 24, 16), ribbon, 0, 0.4, LS / 2); g.add(top);
  const tag = add(g, new THREE.PlaneGeometry(1.05, 0.66), new THREE.MeshStandardMaterial({ roughness: 0.8, map: art(630, 396, (x, w, h) => { x.fillStyle = '#fff6f4'; x.fillRect(0, 0, w, h); x.fillStyle = '#c81e5b'; x.textAlign = 'center'; fitText(x, guest ? `For ${guest}` : 'For you', 92, 540, w / 2, 170); x.fillStyle = '#3d0b2c'; x.fillRect(75, 235, 480, 66); }) }), 0, -0.05, S / 2 + 0.03); tag.rotation.z = -0.05;
  // jack-in-the-box
  let words = null; const jack = new THREE.Group(), pts = Array.from({ length: 121 }, (_, i) => new THREE.Vector3(Math.cos(i * 0.42) * 0.24, i / 120, Math.sin(i * 0.42) * 0.24));
  const spring = add(jack, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.03, 8), std('#cfd3d8', { metalness: 0.9, roughness: 0.25 }), 0, 0, 0);
  const sign = add(jack, new THREE.PlaneGeometry(1.9, 0.95), new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide, map: art(800, 400, (x, w, h) => { const [a, b] = words ?? ['Nice try', guest || 'you']; x.fillStyle = '#fff6f4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffb52e'; x.lineWidth = 24; x.strokeRect(12, 12, w - 24, h - 24); x.textAlign = 'center'; x.fillStyle = '#c81e5b'; fitText(x, a, 130, 690, w / 2, 195); x.fillStyle = '#3d0b2c'; fitText(x, b, 88, 660, w / 2, 315); }) }), 0, 1, 0); jack.position.y = -H / 2 + 0.05; g.add(jack);
  let open = 0, gap = 0, out = false, shake = 0, pop = 0, vel = 0;
  return {
    g, bg, set() {}, poke() { shake = 1; }, setName(n) { guest = n; tag.material.map.redraw(); sign.material.map.redraw(); }, setWords(w) { words = w; sign.material.map.redraw(); },
    /** lid only, 0 to 1 */ setGap(v) { gap = v; }, setOut(v) { out = v; },
    update(dt, t) {
      open += ((out ? 1 : gap) - open) * (1 - Math.exp(-dt * (out ? 9 : 6))); shake *= Math.exp(-dt * 2.2); const j = shake * Math.sin(t * 38), rattle = open < 0.05 ? Math.max(0, Math.sin(t * 1.3) - 0.93) * 1.6 * Math.sin(t * 46) : 0;
      top.rotation.x = -open * 1.95 - Math.abs(j) * 0.08 - Math.abs(rattle) * 0.5; g.rotation.z = j * 0.1 + rattle * 0.3;
      vel += ((out ? 1 : 0) - pop) * 90 * dt; vel *= Math.exp(-dt * 4.5); pop = Math.max(0, pop + vel * dt); jack.visible = pop > 0.02;
      spring.scale.y = 0.15 + pop * 1.75; sign.position.y = 0.3 + pop * 1.95; sign.scale.setScalar(Math.min(1, 0.3 + pop * 0.75)); jack.rotation.z = out ? Math.sin(t * 3.2) * 0.05 + vel * 0.012 : 0;
    },
  };
}

export const MAKE = { perfume, watch, book, game, surprise };

