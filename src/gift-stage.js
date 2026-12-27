import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { surprise } from './products.js';
import { ease, Puffs } from './kit.js';

const PAPER = ['#c81e5b', '#ffb52e', '#2b7f86', '#fff6f4', '#5b2a83'];
export function createGift({ still, name, onTap }) {
  const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#stage'), antialias: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60); scene.background = new THREE.Color('#cdebd8');
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.7;
  const sun = new THREE.DirectionalLight('#fff0d8', 1.8); sun.position.set(4, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#17402c', opacity: 0.2 })); floor.position.y = -0.79; floor.receiveShadow = true; scene.add(floor);
  const box = surprise(name); box.setWords(['It’s time', name || 'you']); scene.add(box.g);
  const dust = new Puffs(60, 0.7); scene.add(dust.mesh);
  const N = 130, bits = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.2), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 }), N), M = new THREE.Object3D(); bits.frustumCulled = false; bits.visible = false; scene.add(bits);
  const fly = Array.from({ length: N }, (_, i) => { bits.setColorAt(i, new THREE.Color(PAPER[i % 5])); return { p: new THREE.Vector3(), v: new THREE.Vector3(), r: Math.random() * 6 }; });
  let W, H, hop = 0, opened = false, spin = 0, prev = 0; const resize = () => { W = innerWidth; H = innerHeight; const n = W < 820; renderer.setPixelRatio(Math.min(devicePixelRatio, n ? 1.5 : 1.75)); renderer.setSize(W, H, false); camera.aspect = W / H; camera.setViewOffset(W, H, n ? 0 : -W * 0.19, n ? H * 0.1 : -H * 0.03, W, H); }; addEventListener('resize', resize); resize();
  const pt = new THREE.Vector2(), sm = new THREE.Vector2(), ray = new THREE.Raycaster(), hit = (e) => { if (e.target.closest?.('.hero-side,header')) return false; ray.setFromCamera(new THREE.Vector2((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2), camera); return ray.intersectObject(box.g, true).length > 0; };
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; pt.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2); document.body.classList.toggle('canvas-hot', !opened && hit(e)); }, { passive: true });
  addEventListener('click', (e) => { if (hit(e)) onTap(); });
  renderer.setAnimationLoop((ms) => {
    const t = ms / 1000, dt = Math.min(t - prev, 0.05); prev = t; if (!still) sm.lerp(pt, ease(dt, 5)); hop = Math.max(0, hop - dt * 1.7);
    box.update(dt, still ? 0 : t); box.g.position.y = Math.abs(Math.sin(hop * Math.PI * 2)) * 0.45 * hop; spin += ((opened ? 0 : -0.45) + sm.x * 0.5 - spin) * ease(dt, 4); box.g.rotation.y = spin; dust.update(dt, 1);
    if (bits.visible) { fly.forEach((b, i) => { b.v.y -= 3.4 * dt; b.v.multiplyScalar(Math.exp(-dt * 0.9)); if (b.p.y > -0.76) b.p.addScaledVector(b.v, dt); else b.p.y = -0.77; M.position.copy(b.p); const land = b.p.y <= -0.76; M.rotation.set(land ? Math.PI / 2 : t * 4 + b.r, land ? 0 : t * 3 + b.r, b.r); M.updateMatrix(); bits.setMatrixAt(i, M.matrix); }); bits.instanceMatrix.needsUpdate = true; }
    const far = W < 820 ? 15 : 8.6; camera.position.set(sm.x * 0.5, 2.1 + sm.y * 0.3, far + (opened ? (W < 820 ? 5 : 1.2) : 0)); camera.lookAt(0, opened ? 0.9 : 0.35, 0); renderer.render(scene, camera);
  });
  const puff = () => { for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283; dust.add(Math.cos(a) * 1.2, -0.65, Math.sin(a) * 1.2, Math.cos(a) * 2, 0.4, Math.sin(a) * 2); } };
  return {
    shake() { if (still) return; box.poke(); hop = 1; puff(); },
    open() { opened = true; box.setOut(true); if (still) return; bits.visible = true; fly.forEach((b) => { const a = Math.random() * 6.283, s = Math.random() * 2.6; b.p.set(Math.cos(a) * 0.5, 0.6, Math.sin(a) * 0.5); b.v.set(Math.cos(a) * s, 4.5 + Math.random() * 4, Math.sin(a) * s); }); },
  };
}
