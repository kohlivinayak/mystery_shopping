import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, ease, ss } from './kit.js';

/**
 * Runs one product's world. `p` is where the visitor is in the story: 0 at the hero, 1 at the first
 * question and so on. It rests at each whole number while a question is pinned, then moves on.
 */
export function createJourney({ create, still, guest, stopsAt, onSecret, onReset, onPoke }) {
  const canvas = document.querySelector('#stage'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, 0.05, 120); scene.background = new THREE.Color('#ffffff');
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.75;
  const sun = new THREE.DirectionalLight('#fff0d8', 2); sun.position.set(4, 8, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 30 }); scene.add(sun, sun.target);

  const last = stopsAt.length - 2, small = innerWidth < 820; // index of the "secret" chapter
  const world = create({ scene, sun, guest, still, small, last });
  let told = false; const secret = (v) => { told = v; world.secret(v); };
  let W, H, narrow, tops = [];
  const measure = () => { tops = stopsAt.map((s) => s.getBoundingClientRect().top + scrollY); };
  const resize = () => { W = innerWidth; H = innerHeight; narrow = W < 820; renderer.setPixelRatio(Math.min(devicePixelRatio, narrow ? 1.5 : 1.75)); renderer.setSize(W, H, false); camera.aspect = W / H; measure(); };
  addEventListener('resize', resize); resize(); new ResizeObserver(measure).observe(document.body);
  const where = () => {
    let i = 0; while (i < tops.length - 2 && scrollY >= tops[i + 1]) i++;
    const f = clamp((scrollY - tops[i]) / (tops[i + 1] - tops[i]), 0, 1); return i + (i === last ? 0 : ss(f, i ? 0.25 : 0.05, 0.98));
  };

  const pointer = new THREE.Vector2(), smooth = new THREE.Vector2(), ray = new THREE.Raycaster(), hand = new THREE.Vector3(), plane = new THREE.Plane(), n = new THREE.Vector3();
  const track = (e) => pointer.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2);
  addEventListener('pointermove', track, { passive: true }); addEventListener('pointerdown', track, { passive: true });
  const hit = (e) => { if (scrollY > tops[last + 1] - H * 0.5 || e.target.closest?.('.panel,.hero-side,header,.book')) return false; ray.setFromCamera(new THREE.Vector2((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2), camera); return ray.intersectObjects(world.touch(), true).length > 0; };
  addEventListener('click', (e) => { if (!hit(e)) return; if (p > last - 0.3) onSecret(); else if (!still) { world.poke(); onPoke(); } });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') document.body.classList.toggle('canvas-hot', hit(e)); }, { passive: true });

  let prev = 0, p = where(), first = true; const pos = new THREE.Vector3(), look = new THREE.Vector3(), posT = new THREE.Vector3(), lookT = new THREE.Vector3(), info = { hand };
  renderer.setAnimationLoop((ms) => {
    const t = ms / 1000, dt = Math.min(t - prev, 0.05); prev = t;
    if (scrollY > tops[last + 1] + 40) return; // the order section covers everything
    const was = p; p += (where() - p) * (first ? 1 : ease(dt, 7));
    if (!still) smooth.lerp(pointer, ease(dt, 6));
    if (told && p < last - 0.8 && where() < last - 0.8) { secret(false); onReset(); }
    camera.updateMatrixWorld(); ray.setFromCamera(smooth, camera); camera.getWorldDirection(n); plane.setFromNormalAndCoplanarPoint(n, look); ray.ray.intersectPlane(plane, hand);
    Object.assign(info, { dt, t: still ? 0 : t, p, moved: p - was, pointer: smooth, narrow }); world.update(info);
    world.camera(info, posT, lookT); if (narrow) posT.sub(lookT).multiplyScalar(1.38).add(lookT);
    const k = first ? 1 : ease(dt, 6); pos.lerp(posT, k); look.lerp(lookT, k); first = false;
    camera.position.copy(pos); camera.position.x += smooth.x * 0.35; camera.position.y += smooth.y * 0.22; camera.lookAt(look);
    const inside = clamp(p, 0, 1); camera.setViewOffset(W, H, narrow ? 0 : -W * 0.19, narrow ? H * THREE.MathUtils.lerp(world.heroLift ?? 0.02, 0.22, inside) : 0, W, H);
    scene.background.copy(world.bg); if (scene.fog) scene.fog.color.copy(world.bg);
    renderer.render(scene, camera);
  });
  return { set: world.set, setName: world.setName, secret, leave: (i) => (still ? null : world.leave?.(i)) };
}
