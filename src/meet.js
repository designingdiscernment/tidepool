// Meet the six: a field guide of the pillars. A full-screen sheet over the blurred pool, opened from the nav bar
// (from the data menu on phones and narrow windows), never from a button floating over the pool.
// Six SeaGlassCards. Front: number, portrait, name, Latin name, pillar. Back: why this creature, what it means for Beth,
// and the reminder the app uses when that pillar needs a nudge. The words are from the design handoff; keep them as written.
import { SIX, SHARDS, portrait, shardSVG, shardMask } from './seaglass.js';

export const MEET = {
  lead: { lat: 'Pisaster ochraceus', why: 'A keystone species. Take the ochre star away and the whole pool loses its variety. It also regrows lost arms.', me: 'Hold the shape of the whole without doing all of it.', rem: 'Keystone, not everything.' },
  body: { lat: 'Postelsia palmaeformis', why: 'It lives where the surf hits hardest, and stays standing by bending with each wave.', me: 'Strength I trust, built flexible, a session at a time.', rem: "Bend, don't brace." },
  voice: { lat: 'Octopus rubescens', why: 'It thinks with its whole body. Most of its neurons are in its arms. And it leaves a mark in ink.', me: 'Writing is thinking I can see. One idea, one stage.', rem: 'Leave a mark.' },
  wealth: { lat: 'Haliotis rufescens', why: 'It builds mother-of-pearl in thin layers, out of sight, year after year.', me: "Freedom built by habits that keep running when no one's watching.", rem: 'Layer by layer.' },
  play: { lat: 'Anthopleura xanthogrammica', why: 'It shelters a clownfish in its tentacles, and the clownfish keeps it clean and chases off fish that would eat it. Each keeps the other going.', me: 'Time with people that feeds both sides.', rem: 'Both sides fed.' },
  home: { lat: 'Pagurus samuelis', why: 'It moves when it outgrows its shell, and inspects the new one carefully before it switches.', me: 'A bigger shell by the ocean, chosen with care.', rem: 'Check the shell, then move.' },
};
/** The one reminder line per pillar. Anywhere the app nudges a quiet pillar, it uses these words and no others. */
export const reminder = k => MEET[k].rem;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let el = null, lastFocus = null, others = [];

// Room for the words. Each shard has its own outline, so each card gets its own insets, measured from the outline:
// the widest clear band at the top (the number), at the foot (the caption) and through the middle (the back's text),
// each pulled in from the glass's darker rim. Values are percentages of the card.
const RIM = 20;   // shard units (the shard is 300 by 400): the rim plus breathing room
function room(i) {
  const cx = document.createElement('canvas').getContext('2d'), path = new Path2D(SHARDS[i % 6]);
  const span = y => { let a = -1, b = -1; for (let x = 0; x <= 300; x += 2) if (cx.isPointInPath(path, x, y)) { if (a < 0) a = x; b = x; } return [a, b]; };
  const band = (y0, y1, m = RIM) => { let L = 0, R = 300; for (let y = y0; y <= y1; y += 4) { const [a, b] = span(y); if (a < 0) return null; L = Math.max(L, a); R = Math.min(R, b); } return [L + m, R - m]; };
  const pc = (v, of) => (v / of * 100).toFixed(1) + '%';
  const top = band(28, 76) || [40, 260];
  let foot = null, fb = 0; for (let b = 372; b >= 330 && !foot; b -= 4) { const r = band(b - 112, b + RIM - 6); if (r && r[1] - r[0] >= 170) { foot = r; fb = b; } }
  if (!foot) { foot = [44, 256]; fb = 352; }
  const mid = band(60, 340, 13) || [48, 252];
  return `--tl:${pc(top[0], 300)};--cl:${pc(foot[0], 300)};--cr:${pc(300 - foot[1], 300)};--cb:${pc(400 - fb, 400)};--bl:${pc(300 - mid[1], 300)};--br:${pc(mid[0], 300)}`;
}
function cards(names) {
  return SIX.map((c, i) => {
    const m = MEET[c.k], p = esc(names[c.k]), no = `No. 0${i + 1}`;
    return `<button class="mt-card" type="button" aria-pressed="false" data-p="${c.k}" data-n="${esc(c.n)}, ${p}" aria-label="${esc(c.n)}, ${p}. Turn to see why." style="${room(i)}"><span class="mt-in">
 <span class="mt-face mt-front tp-sg">${shardSVG(i)}<span class="mt-frost" style="-webkit-mask-image:${shardMask(i).replace(/"/g, "&quot;")};mask-image:${shardMask(i).replace(/"/g, "&quot;")}"></span><img class="tp-sg-art" src="${portrait(c.file)}" alt="" loading="lazy"><span class="tp-sg-no">${no}</span><span class="tp-sg-cap"><b class="tp-sg-name">${esc(c.n)}</b><span class="tp-sg-lat">${m.lat}</span><span class="tp-sg-chip"><i></i>${p}</span></span></span>
 <span class="mt-face mt-back tp-sg">${shardSVG(i, { mirror: true, back: true })}<span class="tp-sg-back"><span class="mt-pl"><i></i>${p}</span><b class="mt-h">Why the ${esc(c.n.toLowerCase())}</b><span class="mt-p">${esc(m.why)}</span><span class="mt-p mt-me"><b>For me:</b> ${esc(m.me)}</span><span class="tp-sg-chip"><i></i><small>Reminder</small>${esc(m.rem)}</span></span></span>
</span></button>`;
  }).join('');
}

export function openMeet() {
  if (!el || !el.hidden) return;
  lastFocus = document.activeElement; el.hidden = false; for (const o of others) o.inert = true;
  el.scrollTop = 0; el.querySelector('.mt-x').focus();
}
export function closeMeet() {
  if (!el || el.hidden) return;
  el.hidden = true; for (const o of others) o.inert = false;
  for (const b of el.querySelectorAll('.mt-card[aria-pressed=true]')) turn(b, false);
  lastFocus && lastFocus.focus && lastFocus.focus();
}
function turn(b, on) { b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', `${b.dataset.n}. ${on ? 'Turn back to the portrait.' : 'Turn to see why.'}`); }

/** names: pillar names by key. Adds "Meet the six" to the nav bar and to the data menu, and builds the sheet. */
export function initMeet({ names }) {
  el = document.createElement('section');
  el.id = 'meet'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'meetT');
  el.innerHTML = `<div class="mt-head"><div><h2 id="meetT">Meet the six</h2><p>Each pillar lives as a creature in the pool. Tap a card to see why, and the reminder the app uses when that pillar needs a nudge.</p></div><button class="mt-x" type="button" aria-label="Close">×</button></div>
    <div class="mt-grid">${cards(names)}</div>`;
  document.body.appendChild(el);
  others = ['app', 'page', 'chrome'].map(i => document.getElementById(i)).filter(Boolean);
  el.querySelector('.mt-x').onclick = closeMeet;
  el.querySelector('.mt-grid').addEventListener('click', e => { const b = e.target.closest('.mt-card'); if (b) turn(b, b.getAttribute('aria-pressed') !== 'true'); });
  // Escape closes the sheet first, before anything under it hears the key
  addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden) { e.preventDefault(); e.stopImmediatePropagation(); closeMeet(); } }, true);

  const nav = document.querySelector('#chrome .nav'), dm = document.querySelector('#chrome .dmenu');
  if (nav) { const b = document.createElement('button'); b.type = 'button'; b.className = 'meetb tp-nb'; b.textContent = 'Meet the six'; b.setAttribute('aria-haspopup', 'dialog'); b.onclick = openMeet; nav.insertBefore(b, nav.querySelector('.databtn')); }
  if (dm) { const b = document.createElement('button'); b.type = 'button'; b.className = 'dm-meet'; b.textContent = 'Meet the six'; b.onclick = () => { dm.hidden = true; const d = nav && nav.querySelector('.databtn'); d && d.setAttribute('aria-expanded', 'false'); openMeet(); }; dm.insertBefore(b, dm.querySelector('.dm-export')); }
}
