// Do and when: the navigation has two doors, each with one job (docs/today-and-nav.md, section 3).
//   The + (bottom right) is for doing: the day's question, and Tend one with the six creatures.
//   The time pill (top left) is for when: it unrolls a slim strip with the tide line (preview the light),
//   Back to now, and the quiet settings (Small day, Still, Meet the six: their modules add those buttons to `.when .quiet`).
// Both grow out of the button that opens them and fold back into it. One is open at a time; Escape or a tap outside closes it
// and focus goes back to its button. The nav bar (top right) is what is left: the data button ("Guide" in the demo).
import { clock, fmtTime, lightAt } from './time.js';
import { markSrc, SHORT, CREATURE } from './marks.js';

const KEYS = ['lead', 'body', 'voice', 'wealth', 'play', 'home'];
const STOPS = [[7.5, 'morning', 'Morning'], [12.5, 'noon', 'Noon'], [17.5, 'golden', 'Golden'], [21.5, 'night', 'Night']];
const SUN = { morning: 'linear-gradient(135deg,#f6d6b8,#a9c9d8)', noon: 'linear-gradient(135deg,#fff6d8,#ffd58a)', golden: 'linear-gradient(135deg,#ffc77a,#d0764a)', night: 'linear-gradient(135deg,#aab6e0,#4a5c8c)' };
const PLUS = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

let api = null, root = null, pill = null, strip = null, fab = null, menu = null;
const $ = s => root.querySelector(s);

/** Open or close a door. which: 'when', 'do' or null. back: return focus to the button that opened it. */
function open(which, back) {
  const was = strip.classList.contains('open') ? 'when' : menu.classList.contains('open') ? 'do' : null;
  if (which === was) return;
  strip.classList.toggle('open', which === 'when'); menu.classList.toggle('open', which === 'do');
  strip.inert = which !== 'when'; menu.inert = which !== 'do';
  pill.setAttribute('aria-expanded', String(which === 'when')); fab.setAttribute('aria-expanded', String(which === 'do'));
  document.body.classList.toggle('when-open', which === 'when'); document.body.classList.toggle('do-open', which === 'do');
  if (which === 'when') { const m = api.lookMode() || ''; root.querySelectorAll('.hz button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.hz === m))); $('.tl2').focus({ preventScroll: true }); }
  else if (which === 'do') { paintMenu(); $('.fm-big').focus({ preventScroll: true }); }
  else if (back) (was === 'when' ? pill : fab).focus({ preventScroll: true });
}
export const closeNav = () => root && open(null);
export const openWhen = () => root && open('when');

// ---------- when ----------
const hours = d => d.getHours() + d.getMinutes() / 60;
function setHour(h) {
  const d = clock.base(), mins = Math.round(Math.max(0, Math.min(23.92, h)) * 12) * 5;
  d.setHours(Math.floor(mins / 60) % 24, mins % 60, 0, 0); clock.preview(d);
}
function drawWhen() {
  const d = clock.date, h = hours(d), th = lightAt(d).theme, preview = clock.mode === 'preview', [n, ap] = fmtTime(d).split(' ');
  pill.querySelector('.sun').style.background = SUN[th];
  pill.querySelector('.day').textContent = `${d.toLocaleDateString('en-US', { weekday: 'short' })} ${d.getDate()} ${d.toLocaleDateString('en-US', { month: 'short' })}`;
  pill.querySelector('.num').textContent = n; pill.querySelector('.ap').textContent = ap || '';
  pill.setAttribute('aria-label', `Time, light and day settings. ${preview ? 'Previewing' : 'Now'}: ${pill.querySelector('.day').textContent}, ${n} ${ap || ''}`);
  pill.classList.toggle('is-preview', preview);
  $('.when .pv').textContent = preview ? 'Previewing. Nothing you write here is kept.' : 'Now. Drag the sun to preview the light.';
  $('.when .now').hidden = !preview;
  const tl = $('.tl2'), knob = tl.querySelector('.knob');
  knob.style.left = (h / 24 * 100) + '%'; knob.classList.toggle('moon', th === 'night');
  tl.querySelectorAll('.tlab').forEach(x => x.classList.toggle('on', x.dataset.id === th));
  tl.setAttribute('aria-valuenow', h.toFixed(2)); tl.setAttribute('aria-valuetext', `${n} ${ap || ''}`);
}

// ---------- do ----------
function paintMenu() {
  const looks = api.looks(), tended = api.tended();
  $('.fm-cre').innerHTML = KEYS.map(k => `<button type="button" data-p="${k}" aria-label="Tend ${api.names[k]}, ${looks[k] === 'dormant' ? 'asleep' : looks[k]}${tended[k] ? ', tended today' : ''}"><img src="${markSrc(k)}" alt="" width="26" height="26"><span>${SHORT[k]}<small>${CREATURE[k]}</small></span><i class="${looks[k] === 'resting' || looks[k] === 'dormant' ? 'rest' : ''}"></i></button>`).join('');
}
function drawDo() {
  const due = api.due(); fab.classList.toggle('due', due);
  fab.setAttribute('aria-label', due ? "Leave a trace. Today's check-in is still open" : 'Leave a trace');
  if (menu.classList.contains('open')) paintMenu();
}

export function initNav(a) {
  api = a; root = document.getElementById('chrome');
  root.innerHTML = `
    <button type="button" class="pill" aria-expanded="false" aria-controls="when"><i class="sun"></i><span class="day"></span><span class="num"></span><span class="ap"></span><svg class="chev" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button>
    <div id="when" class="when" role="dialog" aria-label="Time, light and day" inert>
      <div class="hz" role="group" aria-label="What to look at"><span>Looking at</span><button type="button" data-hz="" aria-pressed="true">Today</button><button type="button" data-hz="week" aria-pressed="false">Week</button><button type="button" data-hz="month" aria-pressed="false">Month</button><button type="button" data-hz="year" aria-pressed="false">Year</button><button type="button" data-hz="history" aria-pressed="false">History</button><button type="button" data-hz="ahead" aria-pressed="false">Ahead</button></div>
      <div class="tlrow"><span class="pv"></span><button type="button" class="now" hidden>Back to now</button></div>
      <div class="tl2" role="slider" tabindex="0" aria-label="Preview the light: arrow keys move the sun" aria-valuemin="0" aria-valuemax="24"><div class="track"></div>
        ${STOPS.map(([h, id, t]) => `<i class="tick" style="left:${h / 24 * 100}%"></i><button type="button" class="tlab" data-h="${h}" data-id="${id}" style="left:${h / 24 * 100}%">${t}</button>`).join('')}<div class="knob"></div></div>
      <div class="quiet"></div>
    </div>
    <div class="nav tp-nav" role="group" aria-label="Your data"></div>
    <div id="fmenu" class="fmenu" role="dialog" aria-label="Leave a trace" inert>
      <button type="button" class="fm-big">${PLUS}<span><b>Leave a trace</b><small>Your day in a sentence, or a tap</small></span></button>
      <p class="fm-lab">Tend one</p><div class="fm-cre"></div>
    </div>
    <button type="button" class="fab" aria-expanded="false" aria-controls="fmenu">${PLUS}<span class="fab-t" aria-hidden="true">Leave a trace</span><i class="badge"></i></button>`;
  pill = $('.pill'); strip = $('.when'); fab = $('.fab'); menu = $('.fmenu');

  pill.onclick = () => open(strip.classList.contains('open') ? null : 'when', true);
  // phones: one tap goes straight to the question (home folds it away there); wide screens unroll the menu
  fab.onclick = () => document.body.dataset.layout === 'phone' ? (open(null), api.checkIn()) : open(menu.classList.contains('open') ? null : 'do', true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented && (strip.classList.contains('open') || menu.classList.contains('open'))) { open(null, true); e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('pointerdown', e => {
    const t = e.target;
    if (strip.classList.contains('open') && !strip.contains(t) && !pill.contains(t)) open(null);
    if (menu.classList.contains('open') && !menu.contains(t) && !fab.contains(t)) open(null);
  });

  // the tide line: drag the sun, tap a label, or use the arrow keys
  const tl = $('.tl2'); let drag = false;
  const at = e => { const r = tl.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 24; };
  tl.addEventListener('pointerdown', e => { if (e.target.classList.contains('tlab')) return; drag = true; try { tl.setPointerCapture(e.pointerId); } catch (_) {} setHour(at(e)); e.preventDefault(); tl.focus({ preventScroll: true }); });
  tl.addEventListener('pointermove', e => { if (!drag) return; let x = at(e); for (const [s] of STOPS) if (Math.abs(x - s) < .4) x = s; setHour(x); });
  const end = () => { drag = false; }; tl.addEventListener('pointerup', end); tl.addEventListener('pointercancel', end);
  tl.querySelectorAll('.tlab').forEach(x => x.onclick = () => setHour(+x.dataset.h));
  tl.addEventListener('keydown', e => {
    if (e.target !== tl) return;
    const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (dir) { setHour(hours(clock.date) + dir * (e.shiftKey ? 1 : .25)); e.preventDefault(); }
    else if (e.key === 'Home') { clock.now(); e.preventDefault(); }
  });
  $('.when .now').onclick = () => { clock.now(); tl.focus({ preventScroll: true }); };
  // Meet the six leaves the strip as it opens
  $('.when .quiet').addEventListener('click', e => { if (e.target.closest('.meetb')) open(null); });

  // what to look at: today (the pool and Today), or the whole week
  $('.hz').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; open(null); api.look(b.dataset.hz || null); });
  // step the day shown: a preview, like the light. What is written while previewing is not kept.
  const dn = document.createElement('span'); dn.className = 'daynav'; dn.innerHTML = '<button type="button" data-d="-1" aria-label="The day before">Day before</button><button type="button" data-d="1" aria-label="The day after">Day after</button>'; $('.when .tlrow').appendChild(dn);
  dn.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = clock.base(); d.setDate(d.getDate() + +b.dataset.d); clock.preview(d); });
  $('.fm-big').onclick = () => { open(null); api.checkIn(); };
  $('.fm-cre').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; open(null); api.tendOne(b.dataset.p); });

  clock.on(() => { drawWhen(); drawDo(); }); api.store.on(drawDo);
  drawWhen(); drawDo();
  if (new URLSearchParams(location.search).has('dial')) open('when');
}
