import * as THREE from 'three';
import { createWorld } from './world.js';
import { createBox } from './box.js';

/** Owns the renderer and decides, from scroll position, which scene you are in. */
export function createStage({ still, onBoxOpen, onPick }) {
  const canvas = document.querySelector('#stage'), veil = document.querySelector('#veil');
  const small = Math.min(innerWidth, innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 900);
  const hemi = new THREE.HemisphereLight('#fff3f2', '#a85a80', 2.1);
  const sun = new THREE.DirectionalLight('#fff0d8', 2.6);
  sun.position.set(4, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 6, bottom: -3, near: 1, far: 24 });
  scene.add(hemi, sun);

  const world = createWorld(scene, { small, still });
  const box = createBox(scene);
  const S = Object.fromEntries(['top', 'trips', 'how', 'box', 'pass', 'after'].map((id) => [id, document.getElementById(id)]));
  const pointer = new THREE.Vector2(), smooth = new THREE.Vector2();
  let W = 0, H = 0, narrow = false, mode = '';

  function resize() {
    W = innerWidth; H = innerHeight; narrow = W < 820;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75)); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix(); world.resize(H * renderer.getPixelRatio());
  }
  addEventListener('resize', resize); resize();
  addEventListener('pointermove', (e) => pointer.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2), { passive: true });

  // picking objects straight out of the box
  const ray = new THREE.Raycaster();
  const hit = (e) => {
    if (mode !== 'box' || e.target.closest?.('button,a,input,#box-note')) return null;
    ray.setFromCamera(new THREE.Vector2((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2), camera);
    const h = ray.intersectObjects(box.items.map((i) => i.g), true)[0]; if (!h) return null;
    let o = h.object; while (o && !o.userData.id) o = o.parent; return o?.userData.id;
  };
  const opened = () => document.querySelector('#box').classList.contains('open');
  addEventListener('click', (e) => { if (opened()) { const id = hit(e); if (id) onPick(id); } });
  addEventListener('pointermove', (e) => { document.body.classList.toggle('canvas-hot', opened() && !!hit(e)); }, { passive: true });

  const cam = new THREE.Vector3(0, 13.5, 11), look = new THREE.Vector3(0, 12, -14), camT = cam.clone(), lookT = look.clone();
  const shift = new THREE.Vector2(), shiftT = new THREE.Vector2();
  const ss = THREE.MathUtils.smoothstep, clamp = THREE.MathUtils.clamp;

  function frame(dt, t) {
    const mid = H / 2, boxR = S.box.getBoundingClientRect(), passR = S.pass.getBoundingClientRect(), tripR = S.trips.getBoundingClientRect(), howR = S.how.getBoundingClientRect();
    const next = boxR.top < mid && boxR.bottom > mid ? 'box' : passR.top < mid && passR.bottom > mid ? 'night' : 'day';
    const swapped = next !== mode; mode = next;

    // the fog closes in around every scene change, so you never see the swap
    const near = Math.min(...[boxR.top, boxR.bottom, passR.bottom].map((y) => Math.abs(y - mid))) / H;
    // mist also stays behind the closing quote so it reads over the mountains
    const mist = passR.bottom < mid ? 0.68 : 0;
    veil.style.opacity = Math.max(1 - ss(near, 0.04, 0.36), mist).toFixed(3);
    veil.style.background = `#${world.fogColor.getHexString()}`;
    document.body.classList.toggle('dark', mode === 'night');

    smooth.lerp(pointer, 1 - Math.exp(-dt * 5));
    world.setNight(mode === 'night' ? 1 : 0);
    world.update(dt, t, still ? { x: 0.3, y: 0 } : smooth);
    world.ground.visible = mode !== 'box'; box.root.visible = mode === 'box';
    hemi.intensity = mode === 'night' ? 1.1 : 2.1;

    if (mode === 'box') {
      const p = clamp(-boxR.top / (boxR.height - H), 0, 1);
      onBoxOpen(p > 0.6);
      box.update(dt, t, clamp(p / 0.72, 0, 1), still ? { x: 0, y: 0 } : smooth, narrow);
      const rise = ss(p, 0.12, 0.6), dist = narrow ? Math.max(9.5, 6.6 / camera.aspect) : 9.4;
      camT.set(0, 3.4 + rise * 0.6, dist + rise * 1.1); lookT.set(0, 0.9 + rise * 1.7, 0);
      shiftT.set(narrow ? 0 : 0.17, narrow ? 0.06 : 0);
    } else {
      const trips = 1 - ss(Math.abs(tripR.top) / H, 0.1, 1), how = ss(H - howR.top, 0, H) * (1 - ss(-howR.top, howR.height * 0.7, howR.height));
      camT.set(-3.2 * trips + how * 4 + smooth.x * 0.8, 13.6 + how * 5 + smooth.y * 0.5, 9.5 + how * 3);
      lookT.set(smooth.x * 1.2, 11.6 - how * 4.5 + (mode === 'night' ? 3 : 0), -14);
      shiftT.set(narrow ? 0.1 : 0.2 + how * 0.1, narrow ? -0.02 : 0.1);
    }
    const k = swapped ? 1 : 1 - Math.exp(-dt * 3.2);
    cam.lerp(camT, k); look.lerp(lookT, k); shift.lerp(shiftT, k);
    camera.position.copy(cam); camera.lookAt(look);
    camera.setViewOffset(W, H, -shift.x * W, -shift.y * H, W, H);
    renderer.render(scene, camera);
  }
  let prev = 0;
  renderer.setAnimationLoop((ms) => { const t = ms / 1000, dt = Math.min(t - prev, 0.05); prev = t; frame(dt, t); });

  return {
    setName: box.setName, setKind: world.setKind, pick: box.select, shake: box.shake,
    takeOff() { if (!still) world.boost(); },
  };
}
