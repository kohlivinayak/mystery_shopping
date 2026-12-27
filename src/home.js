import '@fontsource/dela-gothic-one/latin-400.css';
import '@fontsource-variable/hanken-grotesk/index.css';
import './style.css';
import './home.css';
import { play, soundButton } from './sound.js';
import { rules, wall } from './more.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const links = [...document.querySelectorAll('[data-door]')], through = document.querySelector('#through');
// first colour of the page behind each door
const ROOMS = { trips: '#f6cdd2', perfume: '#cfe6ea', watch: '#f3d3c0', book: '#d9cfe8', game: '#fbdcae', surprise: '#cdebd8' };
let stage = null, timer = 0;

soundButton(document.querySelector('#sound'), 'home');
const faq = rules('home'); document.querySelector('main').after(...[wall(), faq].filter(Boolean)); document.querySelector('#hate').hidden = !faq;

function enter(i) {
  if (timer) return;
  play('door'); stage?.enter(i); through.style.background = ROOMS[links[i].dataset.door]; document.body.classList.add('leaving');
  timer = setTimeout(() => { location.href = links[i].href; }, 950);
}
links.forEach((a, i) => {
  for (const ev of ['pointerenter', 'focus']) a.addEventListener(ev, () => stage?.hover(i));
  for (const ev of ['pointerleave', 'blur']) a.addEventListener(ev, () => stage?.hover(-1));
  a.addEventListener('click', (e) => { if (still || !stage || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); enter(i); });
});
// coming back with the browser's Back button: close up and start again
addEventListener('pageshow', (e) => { if (e.persisted) { clearTimeout(timer); timer = 0; document.body.classList.remove('leaving'); stage?.reset(); } });

document.fonts.load('20px "Dela Gothic One"').catch(() => {})
  .then(() => import('./home-stage.js'))
  .then(({ createHome }) => { stage = createHome({ still, links }); })
  .catch((e) => { console.warn('3D view unavailable, showing the flat page.', e); document.body.classList.add('flat'); });
