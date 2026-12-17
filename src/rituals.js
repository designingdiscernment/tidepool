// Ritual scenes. Each ritual is a scene in the same pool; its invitation is a glass card that surfaces
// in the water during its window and sinks when the window closes or the ritual is done.
// Built so far: the tide check. Set the anchor, drift check and full moon come next, one at a time.
import { clock, rituals as windows } from './time.js';
import { iso } from './data.js';

export const ritual = { active: null, tapped: [] };
const NOW_MAX = 3; // the tide check asks for up to three creatures
let api = null, pill = null, strip = null, dismissed = null;
const $ = (el, s) => el.querySelector(s);

export function initRituals(a) {
  api = a;
  const root = document.getElementById('chrome');
  pill = document.createElement('div');
  pill.className = 'rinvite glass'; pill.hidden = true; pill.setAttribute('role', 'region'); pill.setAttribute('aria-label', 'Tide check');
  pill.innerHTML = `<p><b>Tide check</b><span>How much day do you have?</span></p>
    <button type="button" class="r-start">Start</button><button type="button" class="r-later" aria-label="Not now">Not now</button>`;
  strip = document.createElement('div');
  strip.className = 'rstrip glass'; strip.hidden = true; strip.setAttribute('role', 'region'); strip.setAttribute('aria-label', 'Tide check');
  strip.innerHTML = `<p class="r-step" aria-live="polite"></p><p class="r-hint"></p>
    <label class="r-line" hidden><span class="r-for"></span><input type="text" maxlength="160" placeholder="A line, if you want one"></label>
    <div class="r-acts"><button type="button" class="r-done">Done</button></div>`;
  root.append(pill, strip);
  $(pill, '.r-start').onclick = start;
  $(pill, '.r-later').onclick = () => { dismissed = iso(clock.date); update(); };
  $(strip, '.r-done').onclick = finish;
  $(strip, 'input').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); saveLine(); finish(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(); } });
  addEventListener('keydown', e => { if (ritual.active && e.key === 'Escape' && !e.defaultPrevented && e.target.tagName !== 'INPUT') { finish(); e.preventDefault(); } });
  clock.on(update); api.store.on(update);
  new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  update();
}

/** Show or sink the invitation. */
export function update() {
  if (!pill) return;
  const d = clock.date, show = windows(d).tide && !api.store.checked(d) && !ritual.active && dismissed !== iso(d) && !document.body.classList.contains('in-focus');
  if (show && pill.hidden) { pill.hidden = false; pill.classList.remove('sink'); }
  else if (!show && !pill.hidden && !pill.classList.contains('sink')) { pill.classList.add('sink'); setTimeout(() => { if (pill.classList.contains('sink')) { pill.hidden = true; pill.classList.remove('sink'); } }, api.still() ? 0 : 450); }
}

function paint() {
  const n = ritual.tapped.length, set = ritual.levelSet;
  $(strip, '.r-step').textContent = !set ? 'Drag the water to how much day you have.' : n < NOW_MAX ? 'Tap what got attention. Up to three.' : "That's today.";
  $(strip, '.r-hint').textContent = !set ? 'Or use High, Mid and Low.' : n ? '' : api.low() ? 'Small day. Still counts.' : 'Or tap their names.';
  const k = ritual.tapped[n - 1], line = $(strip, '.r-line');
  line.hidden = !k; if (k) $(strip, '.r-for').textContent = `A line for ${api.names[k]}`;
}

function start() {
  ritual.active = 'tide'; ritual.tapped = []; ritual.levelSet = false;
  document.body.classList.add('in-ritual', 'r-tide');
  pill.hidden = true; strip.hidden = false; $(strip, 'input').value = ''; paint();
  update(); api.dirty();
  requestAnimationFrame(() => $(strip, '.r-step').focus?.());
}
function saveLine() { const v = $(strip, 'input').value.trim(), k = ritual.tapped[ritual.tapped.length - 1]; if (v && k) api.store.addLine(k, v, clock.date); }
function finish() {
  if (!ritual.active) return;
  saveLine();
  api.store.check(clock.date);
  ritual.active = null; strip.hidden = true;
  document.body.classList.remove('in-ritual', 'r-tide');
  update(); api.dirty();
}

/** The pool reports a new tide set during the scene. */
export function tideSet() { if (ritual.active !== 'tide') return; ritual.levelSet = true; paint(); }
/** A tap on a creature (or its name) during the scene: it comes out, up to three. */
export function tideTap(k) {
  if (ritual.active !== 'tide' || !k) return false;
  if (!ritual.tapped.includes(k) && ritual.tapped.length < NOW_MAX) { ritual.tapped.push(k); api.tend(k); ritual.levelSet = true; paint(); }
  return true;
}
