import '@fontsource/dela-gothic-one/latin-400.css';
import '@fontsource-variable/hanken-grotesk/index.css';
import '@fontsource/reenie-beanie/latin-400.css';
import './style.css';
import { TRIPS, BOX_ITEMS, BOOKING } from './trips.js';
import { play, soundButton } from './sound.js';
import { rules } from './more.js';

const $ = (s) => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
const state = { name: store.get('ud-name'), from: store.get('ud-from'), trip: TRIPS[0], stage: null };

/* ---------------- shared state -> page ---------------- */
const field = (k, v) => document.querySelectorAll(`[data-f="${k}"]`).forEach((e) => { e.textContent = v; });
function paint() {
  const { name, trip } = state;
  field('name', name || 'Mystery guest'); field('comma', name ? `, ${name}` : '');
  field('code', trip.code); field('month', trip.month); field('days', `${trip.days} days`);
  $('#book-line').textContent = `${name ? `${name}, you’re` : 'You’re'} looking at flight ${trip.code}: ${trip.days} days in ${trip.month}, ${trip.weather}. Flights and stay included. Destination on a need-to-know basis.`;
  const msg = `Hi! I'm ${name || '...'}${state.from ? ` from ${state.from}` : ''}. I'd like to know more about flight ${trip.code} (${trip.days} days, ${trip.month}). Don't tell me where it goes.`;
  if (BOOKING.googleFormUrl) $('#register').href = BOOKING.googleFormUrl;
  if (BOOKING.whatsappNumber) $('#whatsapp').href = `https://wa.me/${BOOKING.whatsappNumber}?text=${encodeURIComponent(msg)}`;
}
for (const [id, on] of [['#register', BOOKING.googleFormUrl], ['#whatsapp', BOOKING.whatsappNumber]]) {
  if (on) { $(id).target = '_blank'; $(id).rel = 'noopener'; } else $(id).addEventListener('click', (e) => { e.preventDefault(); $('#book-msg').textContent = 'Bookings aren’t open yet. Save your boarding pass above and hold on to it.'; });
}

let nameTimer;
function setName(n) {
  state.name = n.trim(); store.set('ud-name', state.name); paint();
  clearTimeout(nameTimer); nameTimer = setTimeout(() => state.stage?.setName(state.name), 250);
}
$('#name').value = state.name; $('#from').value = state.from;
$('#name').addEventListener('input', (e) => setName(e.target.value));
$('#from').addEventListener('input', (e) => { state.from = e.target.value.trim(); store.set('ud-from', state.from); paint(); });
$('#boarding').addEventListener('submit', (e) => {
  e.preventDefault(); setName($('#name').value); document.activeElement?.blur(); state.stage?.takeOff();
  setTimeout(() => $('#trips').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }), still ? 0 : 1100);
});

/* ---------------- departures board ---------------- */
const LETTERS = 'ABCDEFGHIJKLMNOPRSTUVWXYZ?';
const rnd = () => LETTERS[(Math.random() * LETTERS.length) | 0];
$('#rows').innerHTML = TRIPS.map((t, i) => `<button class="trip" role="radio" data-i="${i}"><span>${t.code}</span><span>${t.month}</span><span>${t.days} days</span><span>${t.type}</span><span class="flaps" role="img" aria-label="Destination classified">${Array.from({ length: 9 }, () => `<i aria-hidden="true">${rnd()}</i>`).join('')}</span></button>`).join('');
const rows = [...document.querySelectorAll('.trip')];
const held = new Map();
function selectTrip(i, focus) {
  const t = (state.trip = TRIPS[i]);
  rows.forEach((r, k) => { r.setAttribute('aria-checked', k === i); r.tabIndex = k === i ? 0 : -1; });
  if (focus) rows[i].focus();
  $('#detail').innerHTML = `<div><dt>Weather</dt><dd>${t.weather}</dd></div><div><dt>Where you sleep</dt><dd>${t.stay}</dd></div><div><dt>Flights</dt><dd>Included, booked by us</dd></div><div><dt>Nights</dt><dd>${t.nights}</dd></div><div><dt>Pace</dt><dd>${t.pace}</dd></div><div><dt>Good to know</dt><dd>${t.mustKnow}</dd></div><p class="clue">Clue: ${t.clue}</p><a class="btn" href="#how">I’m in. What happens next?</a>`;
  state.stage?.setKind(t.world); paint();
}
function tease(i) {
  const cells = [...rows[i].querySelectorAll('.flaps i')], text = ['NICE TRY ', 'NOT YET  ', 'ASK LATER', 'NO CHANCE'][i % 4];
  cells.forEach((c, k) => { c.textContent = text[k]; }); held.set(i, performance.now() + 1500); play('flap');
}
rows.forEach((r, i) => {
  r.addEventListener('click', () => { selectTrip(i); tease(i); });
  r.addEventListener('keydown', (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); selectTrip((i + d + TRIPS.length) % TRIPS.length, true); }
  });
});
let boardSeen = false;
new IntersectionObserver(([e]) => { boardSeen = e.isIntersecting; }).observe($('.board'));
if (!still) setInterval(() => {
  if (!boardSeen || document.hidden) return;
  rows.forEach((r, i) => {
    if (held.get(i) > performance.now()) return;
    const cells = r.querySelectorAll('.flaps i');
    for (let k = 0; k < 2; k++) { const c = cells[(Math.random() * cells.length) | 0]; c.textContent = rnd(); c.classList.remove('f'); void c.offsetWidth; c.classList.add('f'); }
  });
}, 150);

/* ---------------- mystery box list ---------------- */
$('#box-items').innerHTML = BOX_ITEMS.map((b) => `<li><button type="button" data-id="${b.id}" aria-pressed="false">${b.name}</button></li>`).join('');
let pickedId = null;
function pick(id) {
  const b = BOX_ITEMS.find((x) => x.id === id), next = b && id !== pickedId ? id : null;
  pickedId = next; if (next) play('thump');
  document.querySelectorAll('#box-items button').forEach((x) => { const on = x.dataset.id === next; x.setAttribute('aria-pressed', on); if (on) { const l = $('#box-items'); l.scrollTo({ left: x.parentElement.offsetLeft - 40, behavior: 'smooth' }); } });
  $('#box').classList.toggle('picked', !!next);
  const note = $('#box-note'); note.hidden = !next;
  if (next) { note.innerHTML = `<h3>${b.name}</h3><p>${b.text}</p>`; if (b.locked) state.stage?.shake(id); }
  state.stage?.pick(next);
}
$('#box-items').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pick(b.dataset.id); });
function boxOpened(open) {
  if ($('#box').classList.contains('open') === open) return;
  $('#box').classList.toggle('open', open);
  $('#box-intro').textContent = open ? 'Tap anything to pick it up.' : 'One week before you fly, this turns up at your door. Keep scrolling to lift the lid.';
  if (!open && pickedId) pick(pickedId);
}

/* ---------------- scratch panel ---------------- */
const foil = $('#foil'), fx = foil.getContext('2d', { willReadFrequently: true });
let foilDone = false, last = null, strokes = 0;
function layFoil() {
  if (foilDone) return;
  const r = foil.getBoundingClientRect(), w = foil.offsetWidth, h = foil.offsetHeight; if (!r.width) return;
  foil.width = w; foil.height = h;
  fx.globalCompositeOperation = 'source-over'; fx.fillStyle = '#4a0f35'; fx.fillRect(0, 0, w, h);
  fx.save(); fx.translate(w / 2, h / 2); fx.rotate(-0.12); fx.fillStyle = '#6b2350'; fx.font = '22px "Dela Gothic One"';
  for (let y = -h; y < h; y += 36) for (let x = -w; x < w; x += 170) fx.fillText('Classified', x + (y / 36 % 2) * 60, y);
  fx.restore(); fx.fillStyle = '#ffb52e'; fx.textAlign = 'center'; fx.font = `${Math.min(40, w / 12)}px "Dela Gothic One"`; fx.fillText('Scratch here', w / 2, h / 2 + 12);
  fx.globalCompositeOperation = 'destination-out'; fx.lineWidth = 46; fx.lineCap = fx.lineJoin = 'round';
}
function rub(x, y) {
  if (foilDone) return;
  fx.beginPath(); fx.moveTo(last?.x ?? x, last?.y ?? y); fx.lineTo(x + 0.1, y); fx.stroke(); last = { x, y };
  if (++strokes % 12) return;
  const d = fx.getImageData(0, 0, foil.width, foil.height).data; let clear = 0, n = 0;
  for (let i = 3; i < d.length; i += 160) { n++; if (d[i] < 40) clear++; }
  if (clear / n > 0.5) finishFoil();
}
function finishFoil() { play('nicetry'); foilDone = true; foil.classList.add('gone'); $('#scratch-btn').disabled = true; $('#scratch-btn').hidden = true; }
const at = (e) => { const r = foil.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * foil.width, (e.clientY - r.top) / r.height * foil.height]; };
foil.addEventListener('pointerdown', (e) => { foil.setPointerCapture(e.pointerId); last = null; rub(...at(e)); });
foil.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'mouse') rub(...at(e)); });
foil.addEventListener('pointerleave', () => { last = null; }); foil.addEventListener('pointerup', () => { last = null; });
$('#scratch-btn').addEventListener('click', () => {
  if (still) return finishFoil();
  let k = 0; last = null; const w = foil.width, h = foil.height;
  const step = () => { k += 0.022; rub(w * (0.5 - 0.48 * Math.cos(k * 22)), h * Math.min(k * 1.15, 1)); if (!foilDone && k < 1) requestAnimationFrame(step); else finishFoil(); };
  step();
});
$('.ticket-wrap').addEventListener('pointermove', (e) => {
  if (still || e.pointerType !== 'mouse') return; const r = $('.ticket').getBoundingClientRect();
  $('.ticket').style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 7}deg`); $('.ticket').style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - 0.5) * 7}deg`);
});
$('.ticket-wrap').addEventListener('pointerleave', () => { $('.ticket').style.removeProperty('--rx'); $('.ticket').style.removeProperty('--ry'); });

/* ---------------- shareable pass (portrait, sized for Instagram) ---------------- */
$('#save').addEventListener('click', () => {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d'), D = '"Dela Gothic One"', B = '"Hanken Grotesk Variable"';
  const t = state.trip, fitText = (s, X, Y, size, max) => { do { x.font = `${size}px ${D}`; size -= 2; } while (x.measureText(s).width > max && size > 18); x.fillText(s, X, Y); };
  const lab = (s, X, Y) => { x.fillStyle = '#7a3a5b'; x.font = `500 30px ${B}`; x.fillText(s, X, Y); x.fillStyle = '#3d0b2c'; };
  x.fillStyle = '#c81e5b'; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = '#fff6f4'; x.beginPath(); x.roundRect(80, 90, 920, 1170, 24); x.fill();
  x.fillStyle = '#ffb52e'; x.beginPath(); x.roundRect(80, 960, 920, 300, [0, 0, 24, 24]); x.fill();
  x.fillStyle = '#c81e5b'; for (const X of [80, 1000]) { x.beginPath(); x.arc(X, 960, 26, 0, 7); x.fill(); }
  x.strokeStyle = '#4a0f35'; x.lineWidth = 4; x.setLineDash([16, 14]); x.beginPath(); x.moveTo(120, 960); x.lineTo(960, 960); x.stroke();
  x.fillStyle = '#a3134a'; x.font = `36px ${D}`; x.fillText('The Unknown Destination', 140, 180);
  lab('Passenger', 140, 280); fitText(state.name || 'Mystery guest', 140, 355, 72, 800);
  lab('Flying from', 140, 450); fitText(state.from || 'Home', 140, 512, 48, 480); lab('Flight', 660, 450); fitText(t.code, 660, 512, 48, 300);
  lab('Destination', 140, 610); x.fillStyle = '#4a0f35'; x.fillRect(140, 635, 800, 250);
  x.fillStyle = '#ffb52e'; x.textAlign = 'center'; fitText('Classified', 540, 790, 104, 740); x.textAlign = 'left';
  x.fillStyle = '#3d0b2c'; fitText(`${t.days} days in ${t.month}`, 140, 1060, 56, 800);
  x.font = `600 34px ${B}`; x.fillText('I don’t know where I’m going. I find out', 140, 1125); x.fillText('2 days before I fly.', 140, 1168);
  c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'my-unknown-destination.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
});

/* ---------------- sound, rules ---------------- */
soundButton($('#sound'), 'trips');
const faq = rules('trips'); if (faq) $('main').append(faq);

/* ---------------- header: hides on the way down, returns on the way up ---------------- */
let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY; if (Math.abs(y - lastY) < 6 && y > 40) return;
  document.body.classList.toggle('scrolled', y > 40); document.body.classList.toggle('header-off', y > 40 && y > lastY); lastY = y;
}, { passive: true });

/* ---------------- start ---------------- */
selectTrip(0);
document.fonts.load('20px "Dela Gothic One"').then(layFoil, layFoil);
let foilWidth = 0;
new ResizeObserver(() => { if (foil.offsetWidth !== foilWidth) { foilWidth = foil.offsetWidth; layFoil(); } }).observe(foil);

Promise.all(['"Dela Gothic One"', '"Hanken Grotesk Variable"', '"Reenie Beanie"'].map((f) => document.fonts.load(`20px ${f}`))).catch(() => {})
  .then(() => import('./stage.js'))
  .then(({ createStage }) => { state.stage = createStage({ still, onBoxOpen: boxOpened, onPick: pick }); state.stage.setName(state.name); state.stage.setKind(state.trip.world); })
  .catch((e) => { console.warn('3D view unavailable, showing the flat page.', e); document.body.classList.add('flat'); boxOpened(true); });
