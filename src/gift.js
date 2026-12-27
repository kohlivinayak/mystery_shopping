import '@fontsource/dela-gothic-one/latin-400.css';
import '@fontsource-variable/hanken-grotesk/index.css';
import './style.css';
import './journey.css';
import './gift.css';
import { daysLeft, niceDay, readGift } from './gift-link.js';
import { play, soundButton } from './sound.js';

const $ = (s) => document.querySelector(s), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gift = readGift(location.hash), left = gift ? daysLeft(gift.day) : 1;
const what = { perfume: 'It’s a perfume. That’s all you’re getting.', watch: 'It’s a watch. That’s all you’re getting.', book: 'It’s a book. That’s all you’re getting.', game: 'It’s a game. That’s all you’re getting.' }[gift?.kind];
let stage = null, shakes = 0, opened = false;
addEventListener('hashchange', () => location.reload());
soundButton($('#sound'), 'gift');

const SHAKES = ['Something moved.', 'It’s definitely not a puppy.', 'That was either important or bubble wrap.', what ?? 'It could be anything. It really could.', 'You’ve now shaken it more than the courier will.', 'It’s starting to take this personally.'];
const REPLIES = ['Locked in. We can neither confirm nor deny.', 'Bold. We’ve written it down.', 'You sound very sure of yourself.'];

if (gift) {
  $('#title').textContent = `${gift.to}, this is yours.`;
  $('#line').textContent = left > 0 ? `It’s from ${gift.from}. You can shake it, but it stays shut until ${niceDay(gift.day)}. ${left === 1 ? 'That’s tomorrow.' : `${left} days to go.`}` : `It’s from ${gift.from}, and today you’re allowed.`;
  $('#open').hidden = left > 0; if (left <= 0) $('#shake').classList.add('light');
} else {
  $('#title').textContent = 'This box lost its label.'; $('#line').textContent = 'Part of the link is missing. Ask whoever sent it to share it again, or pick a door of your own.';
  $('#guess').hidden = true; $('#shake').hidden = true; $('#own').hidden = false;
}
function shake() { if (opened || !gift) return; stage?.shake(); play('thump'); $('#line').textContent = SHAKES[shakes++ % SHAKES.length]; }
$('#shake').addEventListener('click', shake);
$('#open').addEventListener('click', () => {
  opened = true; stage?.open(); play('tada'); $('#title').textContent = `It’s time, ${gift.to}.`; $('#line').textContent = 'The real one is on its way or already at your door. Go and check.';
  if (gift.note) { $('#note').textContent = gift.note; $('#note').hidden = false; }
  $('#open').hidden = $('#shake').hidden = $('#guess').hidden = true; $('#own').hidden = false; $('#own').textContent = 'Pick a door of your own';
});
$('#guess').addEventListener('submit', (e) => {
  e.preventDefault(); const g = $('#g').value.trim(); if (!g) return;
  $('#reply').textContent = REPLIES[g.length % REPLIES.length]; stage?.shake(); play('nicetry');
  $('#tell').hidden = false; $('#tell').textContent = `Tell ${gift.from} your guess`; $('#tell').href = `https://wa.me/?text=${encodeURIComponent(`I shook the box. I think it’s ${g}. Don’t tell me.`)}`;
});

document.fonts.load('20px "Dela Gothic One"').catch(() => {}).then(() => import('./gift-stage.js'))
  .then(({ createGift }) => { stage = createGift({ still, name: gift?.to ?? '', onTap: shake }); if (opened) stage.open(); })
  .catch((e) => { console.warn('3D view unavailable, showing the flat page.', e); document.body.classList.add('flat'); });
