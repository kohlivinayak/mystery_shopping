import * as THREE from 'three';

export const D = '"Dela Gothic One"';
export const ss = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;
export const C = (h) => new THREE.Color(h);
/** Frame-rate independent easing factor. */
export const ease = (dt, k) => 1 - Math.exp(-dt * k);
/** 1 when p is exactly at chapter k, falling to 0 a distance w away. */
export const near = (p, k, w = 1) => clamp(1 - Math.abs(p - k) / w, 0, 1);

/** Canvas texture that can be drawn again later, e.g. when the visitor types a name. */
export function art(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.redraw = () => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.textAlign = 'left'; draw(x, w, h); t.needsUpdate = true; };
  t.redraw(); return t;
}
export function fitText(x, text, px, max, cx, y) { do { x.font = `${px}px ${D}`; px -= 2; } while (x.measureText(text).width > max && px > 12); x.fillText(text, cx, y); }

/** Camera stops, one per chapter: [position, look-at]. */
export function stops(list) {
  const v = list.map(([a, b]) => [new THREE.Vector3(...a), new THREE.Vector3(...b)]);
  return (p, pos, look) => { const i = clamp(Math.floor(p), 0, v.length - 1), j = Math.min(i + 1, v.length - 1), f = clamp(p - i, 0, 1); pos.lerpVectors(v[i][0], v[j][0], f); look.lerpVectors(v[i][1], v[j][1], f); };
}
export function mixStops(colors, p, out) { const i = clamp(Math.floor(p), 0, colors.length - 1), j = Math.min(i + 1, colors.length - 1); return out.copy(colors[i]).lerp(colors[j], clamp(p - i, 0, 1)); }

/** Soft puffs of mist, reused round-robin. */
export class Puffs {
  constructor(n, size) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.a = new Float32Array(n); this.v = Array.from({ length: n }, () => new THREE.Vector3());
    const g = new THREE.BufferGeometry(); g.setAttribute('position', this.pa = new THREE.BufferAttribute(this.p, 3)); g.setAttribute('aLife', this.la = new THREE.BufferAttribute(this.a, 1));
    this.u = { uColor: { value: C('#ffffff') }, uSize: { value: size }, uH: { value: innerHeight } };
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: 'attribute float aLife; uniform float uSize,uH; varying float vL; void main(){ vL=aLife; vec4 m=modelViewMatrix*vec4(position,1.); gl_PointSize=min(uSize*(1.7-aLife)*uH/max(-m.z,.5),400.); gl_Position=projectionMatrix*m; }',
      fragmentShader: 'uniform vec3 uColor; varying float vL; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,0.,d)*smoothstep(0.,.5,vL)*.42; if(a<.004) discard; gl_FragColor=vec4(uColor,a);\n#include <colorspace_fragment>\n}',
    })); this.mesh.frustumCulled = false;
  }
  add(x, y, z, vx = 0, vy = 0, vz = 0) { const i = this.i = (this.i + 1) % this.n; this.p.set([x, y, z], i * 3); this.v[i].set(vx, vy, vz); this.a[i] = 1; }
  update(dt, fade = 0.7) {
    this.u.uH.value = innerHeight * Math.min(devicePixelRatio, 1.75);
    for (let i = 0; i < this.n; i++) if (this.a[i] > 0) { this.a[i] = Math.max(0, this.a[i] - dt * fade); const v = this.v[i]; v.multiplyScalar(Math.exp(-dt * 1.5)); this.p[i * 3] += v.x * dt; this.p[i * 3 + 1] += v.y * dt; this.p[i * 3 + 2] += v.z * dt; }
    this.pa.needsUpdate = this.la.needsUpdate = true;
  }
}
