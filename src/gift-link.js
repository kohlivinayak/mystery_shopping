const pad = (n) => String(n).padStart(2, '0');
export const isoDay = (add) => { const d = new Date(); d.setDate(d.getDate() + add); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const local = (day) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d); };
export const niceDay = (day) => local(day).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' });
export const daysLeft = (day) => Math.round((local(day) - local(isoDay(0))) / 864e5);

/* Everything travels after the # in the link, which browsers never send to a server.
   Anyone holding the link could decode it, so it never contains the order itself. */
export function giftLink({ to, from, note, day, kind }) {
  const bytes = new TextEncoder().encode(JSON.stringify([to, from, note, day, kind]));
  return `${location.origin}/gift.html#${btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}
export function readGift(hash) {
  try {
    const raw = atob(hash.replace(/^#/, '').replace(/-/g, '+').replace(/_/g, '/')), v = JSON.parse(new TextDecoder().decode(Uint8Array.from(raw, (c) => c.charCodeAt(0))));
    if (!Array.isArray(v) || v.length !== 5 || v.some((s) => typeof s !== 'string') || !v[0].trim() || !v[1].trim() || !/^\d{4}-\d\d-\d\d$/.test(v[3]) || Number.isNaN(+local(v[3]))) return null;
    return { to: v[0].slice(0, 18), from: v[1].slice(0, 18), note: v[2].slice(0, 140), day: v[3], kind: ['perfume', 'watch', 'book', 'game'].includes(v[4]) ? v[4] : '' };
  } catch { return null; }
}
