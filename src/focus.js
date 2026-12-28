// Pillar focus: the camera move into one pillar and the ways in, across and out.
// The pool (tidepool.js) asks camAt() for the camera each frame and detail() for how much extra detail to draw.
// The pillar view beside the creature lives in pillar.js.
import { initPanels, showPanel, panelHeading, refreshPanel, startTend, startPlan } from './pillar.js';

export const ORDER = ['lead', 'body', 'voice', 'wealth', 'play', 'home'];
export const ZOOM = { lead: 2.1, body: 1.8, voice: 1.9, wealth: 2.1, play: 2.1, home: 2.2 };
const DUR = 800;
const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;

// key: the pillar in focus, or null at the surface (also while easing back out).
// drift: how far the page is scrolled (0..1); scroll: the same in px (on narrow screens the pool scrolls away with the page);
// carry: the scroll at the moment of leaving, eased back out; x0: the right edge of the left column in px.
// quiet: the camera is on a creature with no panel (a scene put it there). held: a scene has the camera, so taps,
// swipes and keys don't open, change or leave a pillar.
export const focus = { quiet: false, held: false, key: null, prev: null, t0: 0, dur: DUR, drift: 0, scroll: 0, carry: 0, x0: 0, from: { e: 0, F: [0, 0], Z: 1 }, to: { e: 0, key: null }, cur: { e: 0, F: [0, 0], Z: 1, u: 1, d: 0, tl: 0 } };
let api = null, opener = null;

/** The camera now: e is how far in (0 surface, 1 focused), F the point looked at, Z the zoom at full focus, d the scroll drift. */
export function camAt(now, fpos) {
  const p = focus.dur ? Math.min(1, (now - focus.t0) / focus.dur) : 1, u = ease(p), f = focus.from, k = focus.to.key, c = focus.cur;
  const Ft = k ? fpos(k) : f.F, Zt = k ? ZOOM[k] : f.Z;
  c.e = f.e + (focus.to.e - f.e) * u; c.F = [f.F[0] + (Ft[0] - f.F[0]) * u, f.F[1] + (Ft[1] - f.F[1]) * u]; c.Z = f.Z + (Zt - f.Z) * u; c.u = u;
  const dt = Math.min(.1, Math.max(0, (now - (c.tl || now)) / 1000)); c.tl = now;
  c.d = api && api.still() ? focus.drift : c.d + (focus.drift - c.d) * (1 - Math.exp(-dt * 5));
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
  if (c.e === 0 && key) { c.F = api.fpos(key); c.Z = ZOOM[key]; }
  focus.from = { e: c.e, F: c.F.slice(), Z: c.Z };
  focus.prev = focus.to.key; focus.to = { e, key: key || focus.to.key }; focus.t0 = now; focus.dur = still ? 0 : DUR;
  focus.quiet = false; const wasIn = !!focus.key; focus.key = e ? focus.to.key : null;
  if (still) api.cut();
  api.dirty();
  showPanel(focus.key, focus.key && api.state(focus.key), api.tips, api.names, !wasIn && !still);
}
/** A scene's camera: move to a creature, or back to the surface with null, without opening its panel.
    The same framing as pillar focus. Under reduced motion or Still it cuts. */
export function lookAt(key, dur = 1100) {
  if (!api) return;
  if (focus.key && !focus.quiet) { showPanel(null); document.body.classList.remove('in-focus'); }   // a panel was open: close it, keep the camera
  const now = performance.now(), c = focus.cur, still = api.still();
  if (c.e === 0 && key) { c.F = api.fpos(key); c.Z = ZOOM[key]; }
  focus.from = { e: c.e, F: c.F.slice(), Z: c.Z };
  focus.prev = focus.to.key; focus.to = { e: key ? 1 : 0, key: key || focus.to.key }; focus.t0 = now; focus.dur = still ? 0 : dur;
  focus.quiet = !!key; focus.key = key || null; focus.carry = 0;
  if (still) api.cut();
  api.dirty();
}
/** A scene takes the camera (true) or gives it back (false). Giving it back returns to the surface. */
export function hold(on) {
  if (on === focus.held) return;
  if (on && focus.key && !focus.quiet) { focus.held = false; leave(); }
  focus.held = on;
  if (!on && focus.quiet) lookAt(null, DUR);
}
export function enter(k) {
  if (focus.held || !k || focus.key === k) return;
  if (!focus.key) opener = k;
  go(k, 1);
  document.body.classList.add('in-focus');
  requestAnimationFrame(() => { const h = panelHeading(); h && h.focus({ preventScroll: true }); });
}
/** Open a creature ready to tend: its view, with the "What did you do?" field open (the + menu's Tend one). */
/** Open a pillar on its plan form (the Year view's first plan). */
export function planIn(k) { if (focus.held || !k) return; enter(k); startPlan(); setTimeout(startPlan, 80); }
export function tendIn(k) { if (focus.held || !k) return; enter(k); startTend(); }
export function leave() {
  if (focus.held || !focus.key) return;
  if (focus.quiet) { lookAt(null, DUR); return; }
  const k = focus.key; focus.carry = focus.scroll; go(null, 0);
  document.body.classList.remove('in-focus');
  const t = api.tag(k) || api.tag(opener); t && t.focus({ preventScroll: true });
}
export function step(d) {
  if (focus.held || focus.quiet || !focus.key) return;
  const i = ORDER.indexOf(focus.key); enter(ORDER[(i + d + ORDER.length) % ORDER.length]);
}
/** A plain tap on the pool: k is the creature under it, or null for water and rock. */
export function tap(k) {
  if (focus.held) return;
  if (!focus.key) { if (k) enter(k); return; }
  if (!k) { leave(); return; }
  if (k === focus.key) { if (api.still()) api.tend(k); return; }
  enter(k);
}
/** Keep the panel's state line in step with the pool. */
export function paint() { if (api && focus.key && !focus.quiet) { showPanel(focus.key, api.state(focus.key), api.tips, api.names, false); refreshPanel(); } }

export function initFocus(a) {
  api = a;
  initPanels({ step, leave, go: k => enter(k), room: r => { focus.room = r; api.dirty(); }, revive: k => api.revive(k), looks: () => api.looks(), tend: k => api.tend(k), strip: () => api.strip(), drift: (v, px) => { focus.drift = v; focus.scroll = px || 0; api.dirty(); }, model: k => api.model(k), log: id => api.log(id), edit: (k, f, v) => api.edit(k, f, v), addLine: (k, v) => api.addLine(k, v) });
  addEventListener('keydown', e => {
    if (!focus.key || focus.held || e.defaultPrevented) return;
    const t = e.target; if (t.closest && (t.closest('.when,.fmenu') || t.matches('input,textarea,[contenteditable]'))) return;
    if (e.key === 'Escape') { leave(); e.preventDefault(); }
    else if (e.key === 'ArrowRight' && !e.shiftKey) { step(1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' && !e.shiftKey) { step(-1); e.preventDefault(); }
  });
}
