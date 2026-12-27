import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MAKE } from './products.js';
import { D } from './kit.js';

const LOOK = {
  perfume: ['#f6cdd8', 'I’m getting a perfume.', 'I don’t know which one.'], watch: ['#f3d3c0', 'I’m getting a watch.', 'I don’t know which one.'],
  book: ['#d9cfe8', 'I’m getting a book.', 'I don’t know the title.'], game: ['#fbdcae', 'I’m getting a game.', 'I don’t know which one.'],
  surprise: ['#cdebd8', 'I’m getting something.', 'I don’t know what.'],
};

/** A picture of the visitor's own object, drawn with the choices they made. */
function portrait(kind, answers, guest, bg, w, h) {
  const canvas = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); r.setSize(w, h, false);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, w / h, 0.1, 50); scene.background = new THREE.Color(bg);
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.75;
  const sun = new THREE.DirectionalLight('#fff0d8', 1.7); sun.position.set(4, 8, 7); scene.add(sun);
  const item = MAKE[kind](guest); item.set(answers); for (let i = 0; i < 90; i++) item.update(1 / 30, i / 30); item.g.rotation.set(0.06, -0.38, 0.07); scene.add(item.g);
  const box = new THREE.Box3(); item.g.traverseVisible((o) => { if (o.isMesh && !o.isPoints) box.expandByObject(o); }); const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  cam.position.set(c.x, c.y, c.z + s.z / 2 + Math.max(s.y, (s.x * h) / w) * 2.15); cam.lookAt(c); r.render(scene, cam);
  const copy = document.createElement('canvas'); copy.width = w; copy.height = h; copy.getContext('2d').drawImage(canvas, 0, 0); pm.dispose(); r.dispose(); r.forceContextLoss(); return copy;
}

/** Instagram-size picture (1080 x 1350) as a PNG blob. */
export function drawCard({ kind, answers, guest, facts, gift }) {
  const [bg, mine, dunno] = LOOK[kind], one = gift ? mine.replace('getting', 'giving') : mine, two = gift ? dunno.replace('know', 'even know') : dunno, c = document.createElement('canvas'), B = '"Hanken Grotesk Variable"'; c.width = 1080; c.height = 1350; const x = c.getContext('2d');
  const fit = (s, px, max, X, Y) => { do { x.font = `${px}px ${D}`; px -= 2; } while (x.measureText(s).width > max && px > 20); x.fillText(s, X, Y); };
  x.fillStyle = bg; x.fillRect(0, 0, 1080, 1350);
  try { x.drawImage(portrait(kind, answers, guest, bg, 1080, 690), 0, 330); } catch { x.fillStyle = '#c81e5b'; x.textAlign = 'center'; fit('?', 560, 900, 540, 880); x.textAlign = 'left'; }
  x.fillStyle = '#3d0b2c'; fit(one, 92, 930, 75, 185); x.fillStyle = '#a3134a'; fit(two, 92, 930, 75, 290);
  x.fillStyle = '#fff6f4'; x.beginPath(); x.roundRect(75, 1045, 930, 235, 16); x.fill();
  x.fillStyle = '#3d0b2c'; fit(guest ? `For ${guest}` : 'For me', 46, 500, 115, 1120); x.fillRect(640, 1080, 325, 48);
  x.font = `600 32px ${B}`; let line = '', y = 1180; for (const f of facts) { const next = line ? `${line}, ${f.toLowerCase()}` : f; if (x.measureText(next).width > 830) { x.fillText(`${line},`, 115, y); y += 44; line = f.toLowerCase(); } else line = next; } x.fillText(line, 115, y);
  x.fillStyle = '#a3134a'; x.textAlign = 'right'; x.font = `28px ${D}`; x.fillText('The Unknown', 965, 1250);
  return new Promise((ok) => { c.toBlob(ok, 'image/png'); });
}
