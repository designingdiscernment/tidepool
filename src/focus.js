// Pillar focus: the camera move into one pillar, the glass card beside it, and the ways in, across and out.
// The pool (tidepool.js) asks camAt() for the camera each frame and detail() for how much extra detail to draw.
export const ORDER = ['lead', 'body', 'voice', 'wealth', 'play', 'home'];
export const ZOOM = { lead: 2.1, body: 1.8, voice: 1.9, wealth: 2.1, play: 2.1, home: 2.2 };
const DUR = 800;
const TEND = { lead: 'Hold the sea star', body: 'Send a wave', voice: 'Ink a line', wealth: 'Catch the shine', play: 'Brush the anemone', home: 'Offer the spare shell' };
const STATE = { out: 'Out today', settled: 'Settled', tucked: 'Tucked away' };
const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;

// key: the pillar in focus, or null at the surface (also while easing back out).
export const focus = { key: null, prev: null, t0: 0, dur: DUR, from: { e: 0, F: [0, 0], Z: 1 }, to: { e: 0, key: null }, cur: { e: 0, F: [0, 0], Z: 1, u: 1 } };
let api = null, card = null, opener = null;

/** The camera now: e is how far in (0 surface, 1 focused), F the point looked at, Z the zoom at full focus. */
export function camAt(now, fpos) {
  const p = focus.dur ? Math.min(1, (now - focus.t0) / focus.dur) : 1, u = ease(p), f = focus.from, k = focus.to.key, c = focus.cur;
  const Ft = k ? fpos(k) : f.F, Zt = k ? ZOOM[k] : f.Z;
  c.e = f.e + (focus.to.e - f.e) * u; c.F = [f.F[0] + (Ft[0] - f.F[0]) * u, f.F[1] + (Ft[1] - f.F[1]) * u]; c.Z = f.Z + (Zt - f.Z) * u; c.u = u;
  return c;
}
/** How much extra detail to draw on a creature, 0..1. */
export function detail(k) {
  const c = focus.cur, to = focus.to.key, pv = focus.prev;
  if (!c.e) return 0;
  if (k === to) return c.e * (pv && pv !== to ? c.u : 1);
  if (k === pv) return c.e * (1 - c.u);
  return 0;
}

function go(key, e) {
  const now = performance.now(), c = focus.cur, still = api.still();
  if (c.e === 0 && key) { const F = api.fpos(key); c.F = F; c.Z = ZOOM[key]; }
  focus.from = { e: c.e, F: c.F.slice(), Z: c.Z };
  focus.prev = focus.to.key; focus.to = { e, key: key || focus.to.key }; focus.t0 = now; focus.dur = still ? 0 : DUR;
  focus.key = e ? focus.to.key : null;
  if (still) api.cut();
  api.dirty(); paint();
}
export function enter(k) {
  if (!k || focus.key === k) return;
  if (!focus.key) opener = k;
  go(k, 1);
  document.body.classList.add('in-focus');
  requestAnimationFrame(() => card.querySelector('h2').focus({ preventScroll: true }));
}
export function leave() {
  if (!focus.key) return;
  const k = focus.key; go(null, 0);
  document.body.classList.remove('in-focus');
  const t = api.tag(k) || api.tag(opener); t && t.focus({ preventScroll: true });
}
export function step(d) {
  if (!focus.key) return;
  const i = ORDER.indexOf(focus.key); enter(ORDER[(i + d + ORDER.length) % ORDER.length]);
}
/** A plain tap on the pool: k is the creature under it, or null for water and rock. */
export function tap(k) {
  if (!focus.key) { if (k) enter(k); return; }
  if (!k) { leave(); return; }
  if (k === focus.key) { if (api.still()) api.tend(k); return; }
  enter(k);
}

export function paint() {
  if (!card) return;
  const k = focus.key || focus.to.key;
  card.hidden = !focus.key;
  if (!k) return;
  card.setAttribute('aria-label', api.names[k]);
  card.querySelector('h2').textContent = api.names[k];
  card.querySelector('.fc-st').textContent = STATE[api.state(k)];
  const b = card.querySelector('.fc-tend'); b.textContent = TEND[k]; b.title = api.tips[k];
}

export function initFocus(a) {
  api = a;
  const root = document.getElementById('chrome');
  card = document.createElement('section');
  card.className = 'fcard glass'; card.hidden = true;
  card.innerHTML = `<div class="fc-top"><button type="button" class="fc-prev" aria-label="Previous pillar">‹</button>
    <div class="fc-name"><h2 tabindex="-1"></h2><p class="fc-st"></p></div>
    <button type="button" class="fc-next" aria-label="Next pillar">›</button></div>
    <button type="button" class="fc-tend"></button>
    <button type="button" class="fc-back">Back to the pool</button>`;
  root.appendChild(card);
  card.querySelector('.fc-prev').onclick = () => step(-1);
  card.querySelector('.fc-next').onclick = () => step(1);
  card.querySelector('.fc-back').onclick = leave;
  card.querySelector('.fc-tend').onclick = () => focus.key && api.tend(focus.key);
  addEventListener('keydown', e => {
    if (!focus.key || e.defaultPrevented) return;
    const t = e.target; if (t.closest && (t.closest('.dial') || t.matches('input,textarea,[contenteditable]'))) return;
    if (e.key === 'Escape') { leave(); e.preventDefault(); }
    else if (e.key === 'ArrowRight' && !e.shiftKey) { step(1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' && !e.shiftKey) { step(-1); e.preventDefault(); }
  });
}
