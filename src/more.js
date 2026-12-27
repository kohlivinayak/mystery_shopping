import './more.css';
import { RULES, REACTIONS } from './extras.js';

const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
/** Unconfirmed rules are only visible while working on the site, never on the live one. */
export const showRules = RULES.confirmed || import.meta.env.DEV;

export function rules(kind) {
  if (!showRules) return null;
  const s = make('section', 'rules'), list = make('div', 'rules-list'); s.id = 'rules'; s.append(make('h2', '', 'Fair questions'), list);
  if (!RULES.confirmed) s.insertBefore(make('p', 'draft', 'Draft. Only you can see this until you confirm the answers in src/extras.js.'), list);
  RULES.items.filter((r) => !r.for || r.for.includes(kind)).forEach((r, i) => { const d = make('details'); d.open = i === 0; d.append(make('summary', '', r.q), make('p', '', r.a)); list.append(d); });
  return s;
}

export function wall() {
  const s = make('section', 'wall'), grid = make('ul', 'wall-grid'); s.id = 'wall';
  s.append(make('h2', '', REACTIONS.length ? 'The moment they found out' : 'This wall is waiting for a face'), make('p', 'wall-lead', REACTIONS.length ? 'Real people, real faces. We’ve hidden what they got, obviously.' : 'Nobody has opened one yet. Film yourself finding out and you could be first.'), grid);
  for (const r of REACTIONS) {
    const li = make('li'), src = r.video ?? r.image;
    if (src) { const m = make(r.video ? 'video' : 'img'); m.src = src; if (r.video) { m.controls = true; m.preload = 'metadata'; m.playsInline = true; } else { m.alt = `${r.name} opening their surprise`; m.loading = 'lazy'; } li.append(m); }
    if (r.quote) li.append(make('p', '', `“${r.quote}”`)); li.append(make('strong', '', [r.name, r.city].filter(Boolean).join(', '))); grid.append(li);
  }
  if (!REACTIONS.length) for (let i = 0; i < 3; i++) { const li = make('li', 'empty'); li.setAttribute('aria-hidden', 'true'); li.append(make('span', '', '?')); grid.append(li); }
  return s;
}
