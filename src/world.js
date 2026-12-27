import * as THREE from 'three';

const KINDS = ['peaks', 'coast', 'hills', 'dunes'];
const C = (h) => new THREE.Color(h);

// fog must stay light in every daytime palette: dark text sits on top of it
const PALETTES = {
  peaks: { low: C('#9c4a78'), high: C('#5b2a63'), cap: C('#fff1f0'), fog: C('#f6cdd2'), sky: C('#9fb6e6'), sun: C('#ffb84a') },
  coast: { low: C('#f7dca6'), high: C('#2f8f83'), cap: C('#e9f7c9'), fog: C('#cdeae6'), sky: C('#6fb7df'), sun: C('#fff0b8') },
  hills: { low: C('#7fae5a'), high: C('#2d6a54'), cap: C('#c7d98a'), fog: C('#e3ead0'), sky: C('#a5c4cc'), sun: C('#fff3c4') },
  dunes: { low: C('#e8914a'), high: C('#f4b765'), cap: C('#ffe0a3'), fog: C('#fddcb4'), sky: C('#e8a79c'), sun: C('#fff2cf') },
};
const NIGHT = { low: C('#3a1450'), high: C('#1f0a33'), cap: C('#b58ac9'), fog: C('#40164f'), sky: C('#0f0520'), sun: C('#ffe9c9') };
// fall speed, sideways drift, stretch (1 = round flake, 0 = rain streak), size, opacity
const WEATHER = {
  peaks: [2, 1.2, 1, 0.12, 0.85],
  coast: [-0.4, 0.8, 1, 0.09, 0.5],
  hills: [26, 1.5, 0, 0.8, 0.45],
  dunes: [0.3, 9, 1, 0.1, 0.8],
};

const NOISE = /* glsl */ `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vnoise(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
float ridge(vec2 p){ float a=.55,s=0.; for(int i=0;i<4;i++){ float n=1.-abs(vnoise(p)*2.-1.); s+=a*n*n; p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.48; } return s; }
`;

const TERRAIN_VERT = /* glsl */ `
uniform float uSnap; uniform vec4 uW; varying vec3 vPos; varying float vH;
${NOISE}
void main(){
  vec2 q = position.xz + vec2(0., uSnap);
  float ax = abs(q.x - sin(q.y*.022)*7.);
  float valley = smoothstep(4., 46., ax);
  float h = 0.;
  if(uW.x>.002) h += uW.x*( .5 + ridge(q*.027)*(5.+30.*valley) );
  if(uW.y>.002) h += uW.y*( (fbm(q*.032+7.)-.53+valley*.06)*46. );
  if(uW.z>.002) h += uW.z*( 1. + fbm(q*.03+20.)*(7.+17.*valley) );
  if(uW.w>.002){ float n=fbm(q*.018+3.); float s=fract(q.y*.030+q.x*.012+n*2.2);
    float d = s<.72 ? smoothstep(0.,.72,s) : 1.-smoothstep(.72,1.,s);
    h += uW.w*( d*(4.+9.*valley) + n*7. ); }
  vH = h; h = max(h, 0.);
  vec4 w = modelMatrix * vec4(position.x, h, position.z, 1.);
  vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FOG = /* glsl */ `
uniform vec3 uFog, uSun, uSunDir;
vec3 hazeColor(vec3 dir){ float s=max(dot(dir,uSunDir),0.); return mix(uFog,uSun,pow(s,10.)*.45); }
`;

const TERRAIN_FRAG = /* glsl */ `
uniform vec3 uLow,uHigh,uCap; uniform float uTime,uSea; varying vec3 vPos; varying float vH;
${FOG}
void main(){
  vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos))); if(n.y<0.) n=-n;
  float l = clamp(dot(n, normalize(uSunDir+vec3(.5,.5,.2)))*.5+.5,0.,1.);
  vec3 col = mix(uLow,uHigh,smoothstep(1.,11.,vH));
  col = mix(col,uCap,smoothstep(14.,20.,vH)*smoothstep(.35,.75,n.y));
  col *= mix(.55,1.28,l);
  float d = length(vPos-cameraPosition);
  float c = vH*.5+.5;
  float line = 1.-smoothstep(.6,1.5,abs(fract(c-.5)-.5)/max(fwidth(c),1e-4));
  col = mix(col, uCap, line*.34*(1.-smoothstep(20.,70.,d)));
  if(vH<0.){
    float depth = smoothstep(0.,-7.,vH);
    vec3 sea = mix(vec3(.30,.78,.74), vec3(.03,.27,.42), depth);
    float foam = smoothstep(.35,0.,abs(vH+.55+.3*sin(uTime*.9+vPos.x*.2)));
    sea = mix(sea, vec3(1.), foam*.7);
    col = mix(col, sea*mix(1.,.35,1.-uSea), .95);
  }
  float f = 1.-exp(-pow(d*.0148,2.2));
  f = max(f, smoothstep(4.,-1.,vPos.y)*smoothstep(18.,70.,d)*.7);
  gl_FragColor = vec4(mix(col, hazeColor(normalize(vPos-cameraPosition)), clamp(f,0.,1.)),1.);
  #include <colorspace_fragment>
}`;

export function paperPlane() {
  const g = new THREE.BufferGeometry();
  const nose = [0, 0, -1.5], tailL = [-1.05, 0.2, 1], tailR = [1.05, 0.2, 1];
  const inL = [-0.13, 0.12, 1], inR = [0.13, 0.12, 1], keel = [0, -0.42, 0.9];
  g.setAttribute('position', new THREE.Float32BufferAttribute(
    [nose, tailL, inL, nose, inR, tailR, nose, inL, keel, nose, keel, inR].flat(), 3));
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({
    color: '#ffffff', side: THREE.DoubleSide, flatShading: true, roughness: 0.85, emissive: '#7a3557', emissiveIntensity: 0.22,
  }));
}

function cloudTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * 6.28, r = Math.random() * 62;
    const px = 128 + Math.cos(a) * r * 1.2, py = 134 + Math.sin(a) * r * 0.5, s = 24 + Math.random() * 34;
    const g = x.createRadialGradient(px, py, 0, px, py, s);
    g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(c);
}

export function createWorld(scene, { small, still }) {
  const sunDir = new THREE.Vector3(0.42, 0.2, -1).normalize();
  const cur = {}; for (const k in PALETTES.peaks) cur[k] = PALETTES.peaks[k].clone();
  const w = new THREE.Vector4(1, 0, 0, 0);
  const u = {
    uSnap: { value: 0 }, uW: { value: w }, uTime: { value: 0 }, uSea: { value: 1 }, uNight: { value: 0 },
    uLow: { value: cur.low }, uHigh: { value: cur.high }, uCap: { value: cur.cap },
    uFog: { value: cur.fog }, uSky: { value: cur.sky }, uSun: { value: cur.sun }, uSunDir: { value: sunDir },
  };

  const SIZE = 260, SEG = small ? 130 : 190, CELL = SIZE / SEG;
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG).rotateX(-Math.PI / 2).translate(0, 0, -90);
  const terrain = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: TERRAIN_VERT, fragmentShader: TERRAIN_FRAG }));
  terrain.frustumCulled = false;

  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthWrite: false,
    vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vD; uniform vec3 uSky; uniform float uNight,uTime; ${FOG} ${NOISE}
    void main(){ vec3 d=normalize(vD); vec3 c=mix(hazeColor(d),uSky,smoothstep(.02,.62,d.y));
      float s=dot(d,uSunDir); c=mix(c,uSun,smoothstep(.9945,.9952,s)); c+=uSun*pow(max(s,0.),60.)*.16;
      vec2 g=vec2(atan(d.x,-d.z),asin(d.y))*70.; vec2 i=floor(g); float r=hash(i);
      float star=step(.955,r)*smoothstep(.16,.0,length(fract(g)-.5))*(.6+.4*sin(uTime*2.+r*90.));
      c+=star*uNight*smoothstep(.02,.2,d.y);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  }));
  sky.renderOrder = -1;

  const ground = new THREE.Group();
  ground.add(terrain);

  const plane = paperPlane();
  const DASH = 26;
  const dashes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.05, 0.5), new THREE.MeshBasicMaterial({ color: '#c81e5b' }), DASH);
  dashes.frustumCulled = false;
  const trail = Array.from({ length: DASH }, (_, i) => new THREE.Vector3(0, 11, 1.4 + i));
  ground.add(plane, dashes);

  const cloudMat = new THREE.SpriteMaterial({ map: cloudTexture(), transparent: true, depthWrite: false, opacity: 0.8 });
  const clouds = new THREE.Group();
  const resetCloud = (s, z) => {
    const side = Math.random() < 0.5 ? -1 : 1;
    s.position.set(side * (9 + Math.random() * 48), 6 + Math.random() * 20, z);
    const k = 12 + Math.random() * 20; s.scale.set(k, k * 0.62, 1);
  };
  for (let i = 0; i < (small ? 16 : 28); i++) { const s = new THREE.Sprite(cloudMat); resetCloud(s, -120 + Math.random() * 120); clouds.add(s); }

  const N = small ? 700 : 1600, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = Math.random() * 40; pos[i * 3 + 1] = Math.random() * 24; pos[i * 3 + 2] = Math.random() * 40; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pu = { uMove: { value: new THREE.Vector3() }, uSize: { value: 0.2 }, uRound: { value: 1 }, uAlpha: { value: 0.9 }, uScale: { value: 800 } };
  const flakes = new THREE.Points(pg, new THREE.ShaderMaterial({
    uniforms: pu, transparent: true, depthWrite: false,
    vertexShader: `uniform vec3 uMove; uniform float uSize,uScale; varying float vA;
      void main(){ vec3 p=mod(position+uMove,vec3(40.,24.,40.))+vec3(-20.,1.,-28.);
      vec4 m=modelViewMatrix*vec4(p,1.); vA=smoothstep(4.,10.,-m.z)*smoothstep(38.,20.,-m.z);
      gl_PointSize=uSize*uScale/max(-m.z,1.); gl_Position=projectionMatrix*m; }`,
    fragmentShader: `uniform float uRound,uAlpha; varying float vA;
      void main(){ vec2 p=gl_PointCoord-.5; p.x*=mix(16.,1.,uRound); float a=smoothstep(.5,.3,length(p));
      if(a<.02) discard; gl_FragColor=vec4(1.,1.,1.,a*uAlpha*vA); }`,
  }));
  flakes.frustumCulled = false;
  ground.add(flakes);
  scene.add(sky, ground, clouds);

  let kind = 'peaks', nightTarget = 0, dist = 0, boost = 0, roll = 0;
  const wx = [...WEATHER.peaks], target = new THREE.Vector4(1, 0, 0, 0);
  const tmp = new THREE.Color(), m4 = new THREE.Matrix4(), look = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  const vel = new THREE.Vector2();
  plane.position.set(0, 11, 0);

  return {
    ground, plane, uniforms: u,
    fogColor: cur.fog,
    setKind(k) { kind = k; const i = KINDS.indexOf(k); target.set(+(i === 0), +(i === 1), +(i === 2), +(i === 3)); },
    setNight(v) { nightTarget = v; },
    boost() { boost = 1; roll = Math.PI * 2; },
    resize(h) { pu.uScale.value = h; },
    update(dt, t, pointer) {
      const ease = 1 - Math.exp(-dt * 2.2);
      w.lerp(target, ease);
      u.uNight.value += (nightTarget - u.uNight.value) * (1 - Math.exp(-dt * 4));
      const n = u.uNight.value;
      for (const key in cur) { tmp.copy(PALETTES[kind][key]).lerp(NIGHT[key], n); cur[key].lerp(tmp, 1 - Math.exp(-dt * 3.4)); }
      u.uSea.value = 1 - n; u.uTime.value = t;
      cloudMat.color.copy(cur.fog).lerp(tmp.set('#ffffff'), 0.6 * (1 - n)); cloudMat.opacity = 0.8 - n * 0.55;

      boost *= Math.exp(-dt * 0.9);
      const speed = (still ? 1.5 : 7) + boost * 34;
      dist += speed * dt;
      const snap = Math.floor(dist / CELL) * CELL;
      u.uSnap.value = -snap; terrain.position.z = dist - snap;
      for (const c of clouds.children) { c.position.z += speed * 1.1 * dt; if (c.position.z > 14) resetCloud(c, -120); }

      WEATHER[kind].forEach((v, i) => { wx[i] += (v - wx[i]) * ease; });
      const mv = pu.uMove.value; mv.x += wx[1] * dt; mv.y -= wx[0] * dt; mv.z += speed * dt;
      pu.uRound.value = wx[2]; pu.uSize.value = wx[3]; pu.uAlpha.value = wx[4] * (1 - n * 0.75);

      // spring towards the pointer, bank into the turn
      const tx = pointer.x * 4.6, ty = 11.2 + pointer.y * 2.4 + (still ? 0 : Math.sin(t * 1.1) * 0.22);
      vel.x += ((tx - plane.position.x) * 9 - vel.x * 4.6) * dt;
      vel.y += ((ty - plane.position.y) * 9 - vel.y * 4.6) * dt;
      plane.position.x += vel.x * dt; plane.position.y += vel.y * dt;
      roll *= Math.exp(-dt * 2.4);
      plane.rotation.set(THREE.MathUtils.clamp(vel.y * 0.09, -0.6, 0.6) + 0.06, -vel.x * 0.06, THREE.MathUtils.clamp(-vel.x * 0.16, -1.1, 1.1) + roll);

      for (const p of trail) p.z += speed * dt * 0.55;
      while (trail[0].z > 2.4) { const p = trail.pop(); p.set(plane.position.x, plane.position.y, trail[0].z - 1); trail.unshift(p); }
      trail.forEach((p, i) => {
        look.copy(trail[Math.max(i - 1, 0)]); if (i === 0) look.copy(plane.position);
        q.setFromRotationMatrix(m4.lookAt(p, look, up));
        one.setScalar(Math.max(0.001, 1 - i / DASH));
        dashes.setMatrixAt(i, m4.compose(p, q, one));
      });
      dashes.instanceMatrix.needsUpdate = true;
    },
  };
}
