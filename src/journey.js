import '@fontsource/dela-gothic-one/latin-400.css';
import '@fontsource-variable/hanken-grotesk/index.css';
import './style.css';
import './journey.css';
import { THINGS } from './things-data.js';
import { BOOKING } from './trips.js';
import { play, soundButton } from './sound.js';
import { rules } from './more.js';
import { giftLink, isoDay, niceDay } from './gift-link.js';

const $ = (s) => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kind = document.body.dataset.thing, T = THINGS[kind], form = $('#journey');
const byId = Object.fromEntries(T.choices.map((c) => [c.id, c]));
const answers = { ...Object.fromEntries(T.choices.map((c) => [c.id, c.options[0]])), avoid: '' };
let guest = '', stage = null, gift = null; try { guest = localStorage.getItem('ud-name') || ''; } catch { /* private mode */ }
const noise = () => play({ perfume: 'spray', watch: 'ratchet', book: 'page', game: answers.type === 'PS game' ? 'coin' : 'dice', surprise: 'thump' }[kind]);
// a question can depend on earlier answers, e.g. disc drive only for PS5
const applies = (c) => Object.entries(c.only ?? {}).every(([id, value]) => answers[id] === value);

/* ---------------- chapters ---------------- */
const field = (id) => id === 'avoid'
  ? `<div><label for="avoid">${T.avoidLabel}</label><input class="text" id="avoid" data-c="avoid" maxlength="80" placeholder="${T.avoidHint}"></div>`
  : `<fieldset data-q="${id}"><legend>${byId[id].label}</legend><div class="chips">${byId[id].options.map((o, i) => `<label><input type="radio" name="${id}" data-c="${id}" value="${o}" ${i ? '' : 'checked'}><span>${o}</span></label>`).join('')}</div></fieldset>`;
form.innerHTML = T.chapters.map((c, i) => `<section class="chapter" aria-labelledby="t${i}"><div class="pin"><div class="panel"><h2 id="t${i}">${c.title}</h2>${c.ids.map(field).join('')}<p class="said" aria-live="polite"></p><button class="btn next" type="button">${T.next ?? 'Next'}</button></div></div></section>`).join('')
  + `<section class="chapter" id="secret"><div class="pin"><div class="panel"><h2>${T.secret.title}</h2><p class="said" aria-live="polite">${T.secret.text}</p><div class="actions"><button class="btn light try" type="button">${T.secret.button}</button><button class="btn next" type="button">${T.seal}</button></div></div></div></section>`;
form.reset();
const chapters = [...form.querySelectorAll('.chapter')], stopsAt = [$('#top'), ...chapters, $('#order')];
const goTo = (i) => stopsAt[i].scrollIntoView({ behavior: still ? 'auto' : 'smooth' });

function paint(changed) {
  T.chapters.forEach((c, i) => {
    const el = chapters[i]; el.querySelector('h2').textContent = c.titles?.[answers.type] ?? c.title;
    el.querySelectorAll('fieldset').forEach((f) => { f.hidden = !applies(byId[f.dataset.q]); });
    const spoken = c.ids.includes(changed) && byId[changed]?.notes ? byId[changed] : c.ids.map((id) => byId[id]).find((q) => q?.notes && applies(q));
    const said = el.querySelector('.said'), line = spoken ? spoken.notes[spoken.options.indexOf(answers[spoken.id])] : ''; said.hidden = !spoken; if (said.textContent !== line) said.textContent = line;
  });
  const list = $('#slip-list'); $('#slip-name').textContent = T.name; list.textContent = '';
  const rows = [...T.choices.filter(applies).map((c) => [c.label, answers[c.id]]), ['Avoid', answers.avoid.trim() || 'Nothing'], ['What it is', null]];
  if (gift) rows.unshift(['A gift from', gift.from], ['Opens on', niceDay(gift.day)]);
  if (guest) rows.unshift(['For', guest]);
  for (const [k, v] of rows) {
    const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = k; dd.textContent = v ?? 'Sealed'; if (v === null) dd.className = 'hush'; d.append(dt, dd); list.append(d);
  }
  if (BOOKING.whatsappNumber) {
    const msg = `Hi! I'd like an ${T.name}.\n${rows.slice(0, -1).map(([k, v]) => `${k}: ${v}`).join('\n')}\nDon't tell me what it is.`;
    $('#send').href = `https://wa.me/${BOOKING.whatsappNumber}?text=${encodeURIComponent(msg)}`; $('#send').target = '_blank'; $('#send').rel = 'noopener';
  }
}
form.addEventListener('input', (e) => { const id = e.target.dataset.c; if (!id) return; answers[id] = e.target.value; if (e.target.type === 'radio') { stage?.set(answers, id); noise(); } paint(id); });
form.addEventListener('submit', (e) => e.preventDefault());

let moving = false;
async function advance(i) { if (moving) return; moving = true; noise(); await stage?.leave(i); moving = false; goTo(i + 1); }
chapters.forEach((c, i) => c.querySelector('.next').addEventListener('click', () => advance(i + 1)));
function trySecret() { if ($('#secret .try').hidden) return; stage?.secret(true); play('nicetry'); $('#secret .said').textContent = T.secret.after; $('#secret .try').hidden = true; }
$('#secret .try').addEventListener('click', trySecret);

/* ---------------- name ---------------- */
let timer; $('#name').value = guest;
$('#name').addEventListener('input', (e) => { guest = e.target.value.trim(); try { localStorage.setItem('ud-name', guest); } catch { /* private mode */ } paint(); clearTimeout(timer); timer = setTimeout(() => stage?.setName(guest), 200); });
$('#boarding').addEventListener('submit', (e) => { e.preventDefault(); document.activeElement?.blur(); advance(0); });
$('#send').addEventListener('click', (e) => { if (!BOOKING.whatsappNumber) { e.preventDefault(); $('#book-msg').textContent = 'Orders aren’t open yet. Come back soon.'; } });
paint(); soundButton($('#sound'), kind);

/* ---------------- gift link ---------------- */
const thing = { perfume: 'a perfume', watch: 'a watch', book: 'a book', game: 'a game' }[kind];
$('#g-to').value = guest; $('#g-kind-row').hidden = !thing; $('#g-kind-row span').textContent = `Tell them it’s ${thing}`;
$('#g-date').min = isoDay(0); $('#g-date').value = isoDay(7);
$('#name').addEventListener('input', () => { $('#g-to').value = guest; });
$('#gift-form').addEventListener('submit', (e) => {
  e.preventDefault(); const to = $('#g-to').value.trim(), from = $('#g-from').value.trim(); if (!to || !from) return;
  gift = { to, from, note: $('#g-note').value.trim(), day: $('#g-date').value, kind: $('#g-kind').checked ? kind : '' };
  guest = to; $('#name').value = to; stage?.setName(to); paint(); // not saved: next visit is probably about you again
  const url = giftLink(gift); $('#gift-out').hidden = false; $('#gift-out p').textContent = `Done. ${to}’s box opens on ${niceDay(gift.day)}. It’s on your order too, so don’t forget to send that.`;
  $('#g-copy').textContent = 'Copy the link'; $('#g-copy').onclick = async () => { try { await navigator.clipboard.writeText(url); $('#g-copy').textContent = 'Copied'; } catch { prompt('Copy this link:', url); } };
  $('#g-wa').href = `https://wa.me/?text=${encodeURIComponent(`${to}, there’s a box here with your name on it. You can shake it. You can’t open it yet.\n${url}`)}`; $('#g-see').href = url;
});
$('#gift-form').addEventListener('input', () => { $('#gift-out').hidden = true; });

/* ---------------- card ---------------- */
let shot = '';
$('#card-make').addEventListener('click', async () => {
  const b = $('#card-make'); b.disabled = true; b.textContent = 'Making it…';
  try {
    const { drawCard } = await import('./card.js'), skip = ['budget', 'drive', 'age', 'who'];
    const facts = T.choices.filter((c) => applies(c) && !skip.includes(c.id)).map((c) => answers[c.id]).slice(0, 4); if (!facts.length) facts.push('Could be anything. That’s the point.');
    const blob = await drawCard({ kind, answers, guest, facts, gift }), file = new File([blob], 'my-unknown.png', { type: 'image/png' });
    URL.revokeObjectURL(shot); shot = URL.createObjectURL(blob); $('#card-out img').src = shot; $('#card-out img').alt = `Card for ${guest || 'you'}: ${T.name}, details hidden`; $('#card-save').href = shot; $('#card-out').hidden = false;
    $('#card-share').hidden = !navigator.canShare?.({ files: [file] }); $('#card-share').onclick = () => navigator.share({ files: [file] }).catch(() => {}); b.textContent = 'Make it again';
  } catch (e) { console.warn(e); b.textContent = 'That didn’t work. Try again'; }
  b.disabled = false;
});
const faq = rules(kind); if (faq) $('main').append(faq);

let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY; if (Math.abs(y - lastY) < 6 && y > 40) return;
  document.body.classList.toggle('scrolled', y > 40); document.body.classList.toggle('header-off', y > 40 && y > lastY); lastY = y;
}, { passive: true });

document.fonts.load('20px "Dela Gothic One"').catch(() => {})
  .then(() => Promise.all([import('./journey-stage.js'), import(`./worlds/${kind}.js`)]))
  .then(([{ createJourney }, world]) => { stage = createJourney({ create: world.default, still, guest, stopsAt, onSecret: trySecret, onPoke: noise, onReset: () => { $('#secret .said').textContent = T.secret.text; $('#secret .try').hidden = false; } }); stage.set(answers); })
  .catch((e) => { console.warn('3D view unavailable, showing the flat page.', e); document.body.classList.add('flat'); });
