import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MAKE } from './products.js';
import { paperPlane } from './world.js';

const DW = 1.7, DH = 3, FR = 0.17, DEPTH = 2; // door width, height, frame, room depth
const LOOK = {
  trips: { door: '#c81e5b', room: '#ffb52e' }, perfume: { door: '#2b7f86', room: '#ffc9d8' }, watch: { door: '#23407c', room: '#ffd9a0' },
  book: { door: '#d9742b', room: '#cfe6ea' }, game: { door: '#5b2a83', room: '#ffc65c' }, surprise: { door: '#3d0b2c', room: '#a9dcc0' },
};

function questionTexture(color) {
  const c = document.createElement('canvas'); c.width = 340; c.height = 600; const x = c.getContext('2d');
  x.fillStyle = color; x.fillRect(0, 0, 340, 600); x.strokeStyle = 'rgba(255,246,244,.35)'; x.lineWidth = 7; x.strokeRect(34, 34, 272, 532);
  x.fillStyle = '#fff6f4'; x.textAlign = 'center'; x.font = '210px "Dela Gothic One"'; x.fillText('?', 170, 320);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function makeDoor(key, thing) {
  const { door, room } = LOOK[key], g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: '#fff6f4', roughness: 0.8 }), gold = new THREE.MeshStandardMaterial({ color: '#eab04a', metalness: 0.9, roughness: 0.25 });
  const bar = (w, h, x, y) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.36, 3, 0.04), frameMat); m.position.set(x, y, 0); m.castShadow = true; g.add(m); };
  bar(FR, DH + FR, -DW / 2 - FR / 2, (DH + FR) / 2); bar(FR, DH + FR, DW / 2 + FR / 2, (DH + FR) / 2); bar(DW + FR * 2, FR, 0, DH + FR / 2);
  // five plain walls, each a slightly different shade so the room reads as a space
  const shade = (k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(room).multiplyScalar(k), side: THREE.BackSide });
  const none = new THREE.MeshBasicMaterial({ visible: false });
  const box = new THREE.Mesh(new THREE.BoxGeometry(DW, DH, DEPTH), [shade(0.86), shade(0.8), shade(0.95), shade(0.7), none, shade(1)]); box.position.set(0, DH / 2, -DEPTH / 2); g.add(box);
  // background-coloured shell, so the room can only be seen through the doorway
  const hide = new THREE.MeshBasicMaterial({ color: '#f6cdd2' }), shell = new THREE.Mesh(new THREE.BoxGeometry(DW + 0.06, DH + 0.06, DEPTH + 0.04), [hide, hide, hide, hide, none, hide]); shell.position.set(0, DH / 2, -DEPTH / 2 - 0.02); g.add(shell);
  const hinge = new THREE.Group(); hinge.position.set(-DW / 2, 0, 0);
  const side = new THREE.MeshStandardMaterial({ color: door, roughness: 0.7 }), face = new THREE.MeshStandardMaterial({ map: questionTexture(door), roughness: 0.7 });
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(DW - 0.02, DH - 0.02, 0.09), [side, side, side, side, face, side]); leaf.position.set(DW / 2, DH / 2, 0); leaf.castShadow = true;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 16), gold); knob.position.set(DW - 0.2, DH * 0.42, 0.14); hinge.add(leaf, knob); g.add(hinge);
  const holder = new THREE.Group(); holder.position.set(0.1, 1.3, -0.95); holder.add(thing.g); g.add(holder);
  // a patch of floor that only catches this door's shadow
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 5).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#3d0b2c', opacity: 0.22 })); floor.position.z = 1; floor.receiveShadow = true; g.add(floor);
  return { g, hinge, holder, thing, open: 0.12, goal: 0.12 };
}

/** The trip's paper plane, shaped like the other products so every door is handled the same way. */
function planeThing() {
  const g = new THREE.Group(), p = paperPlane(); p.scale.setScalar(0.9); g.add(p);
  return { g, set() {}, update(dt, t) { p.position.y = 0.3 + Math.sin(t * 1.6) * 0.16; p.rotation.set(0.45, 0.8, Math.sin(t * 1.1) * 0.22 - 0.2); } };
}
const SHOW = {
  perfume: { mood: 'Floral', strength: 'Across a table', when: 'Special days' }, watch: { strap: 'Leather', metal: 'Gold', style: 'Dressy', size: 'Medium' },
  book: { mood: 'Funny', length: 'A few weeks' }, game: { type: 'Board game', feel: 'Clever' }, surprise: {},
};

export function createHome({ still, links }) {
  const canvas = document.querySelector('#stage'), slots = links.map((a) => a.querySelector('.slot'));
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.05, 80); scene.background = new THREE.Color('#f6cdd2');
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.75;
  const sun = new THREE.DirectionalLight('#fff0d8', 1.9); sun.position.set(-5, 8, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 34 }); scene.add(sun);

  const doors = links.map((a) => {
    const key = a.dataset.door, thing = key === 'trips' ? planeThing() : MAKE[key]('');
    if (SHOW[key]) thing.set(SHOW[key]); thing.g.scale.setScalar(0.58);
    const d = makeDoor(key, thing); scene.add(d.g); return d;
  });

  const D = 14; let W = 0, H = 0, px = 1;
  function resize() {
    W = innerWidth; H = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, W < 960 ? 1.5 : 1.75)); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix(); px = (2 * D * Math.tan(THREE.MathUtils.degToRad(16))) / H; // world units per screen pixel at the doors
  }
  addEventListener('resize', resize); resize();
  // stand each door in the space its link leaves for it, so scrolling and any layout just work
  const place = () => doors.forEach((d, i) => {
    const r = slots[i].getBoundingClientRect(), s = Math.min((r.height * px) / (DH + FR), (r.width * 0.86 * px) / (DW + FR * 2));
    d.g.visible = r.bottom > -80 && r.top < H + 80; d.g.scale.setScalar(s); d.g.position.set((r.left + r.width / 2 - W / 2) * px, (H / 2 - r.bottom) * px, 0);
  });

  const pointer = new THREE.Vector2(), smooth = new THREE.Vector2(); let hovered = -1, touched = false, going = -1, go = 0;
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') pointer.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2); }, { passive: true });

  const from = new THREE.Vector3(), to = new THREE.Vector3(), aim = new THREE.Vector3(); let prev = 0;
  renderer.setAnimationLoop((ms) => {
    const t = ms / 1000, dt = Math.min(t - prev, 0.05); prev = t;
    if (going < 0) { place(); if (!doors.some((d) => d.g.visible)) return; } // scrolled past the doors
    smooth.lerp(pointer, 1 - Math.exp(-dt * 4));
    // until someone points at a door, they take turns opening by themselves
    const seen = doors.map((d, i) => i).filter((i) => doors[i].g.visible), idle = touched || still ? -1 : seen[Math.floor(t / 2.2) % Math.max(seen.length, 1)];
    doors.forEach((d, i) => {
      const open = going === i || (going < 0 && (hovered === i || (hovered < 0 && idle === i)));
      d.goal = open ? 1.5 : still ? 0.55 : 0.14 + Math.sin(t * 1.3 + i * 2) * 0.05;
      d.open += (d.goal - d.open) * (1 - Math.exp(-dt * 4.5)); d.hinge.rotation.y = d.open;
      d.holder.visible = d.open > 0.24; // a nearly closed door would clip the bigger objects
      d.holder.position.z = -1.2 + THREE.MathUtils.smoothstep(d.open, 0.4, 1.4) * 0.45; d.thing.update(still ? 0.05 : dt, still ? 0 : t); d.thing.g.rotation.y = -0.3 + (still ? 0 : Math.sin(t * 0.8 + i) * 0.35);
    });
    from.set(smooth.x * (still ? 0 : 0.5), smooth.y * (still ? 0 : 0.25), D); aim.set(0, 0, 0);
    if (going >= 0) {
      go = Math.min(go + dt / 0.95, 1); const k = go * go * (3 - 2 * go), d = doors[going], s = d.g.scale.x;
      to.set(d.g.position.x, d.g.position.y + 1.45 * s, 1.2 * s); from.lerp(to, k); aim.lerp(to.setZ(-3), Math.min(k * 1.6, 1));
    }
    camera.position.copy(from); camera.lookAt(aim); renderer.render(scene, camera);
  });
  return { hover(i) { hovered = i; if (i >= 0) touched = true; }, enter(i) { going = i; go = 0; }, reset() { going = -1; go = 0; hovered = -1; } };
}
