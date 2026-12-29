// The tend box: where a trace is left. A trace is one thing in her own words (or one tap) that tends any of the six.
// Home holds one (src/today.js); each ritual's first step holds one (src/rituals.js). Two endings, kept apart on purpose:
//   the arrow (or Enter) leaves one trace and the box is ready for the next; "Done for today" ends the check-in.
// While she writes, the likely rows give way to the six, with the ones her words point at already lit. Her line is never repeated under itself.
// A trace left today can be opened to change who it tends, or taken back. No counts.
import { store } from './data.js';
import { clock } from './time.js';
import { mark, SHORT, CREATURE, picks } from './marks.js';
import { fieldHTML, wireFields, stopSpeaking } from './speak.js';
import { askFor } from './ask.js';
import { readTrace, likely, has } from './sort.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const both = a => a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
/** "Body and Voice" */
export const names = ps => both(ps.map(p => SHORT[p]));
// "Body, the sea palm" for one; "Body (sea palm) and Voice (octopus)" for more
const pairs = ps => ps.length === 1 ? `${SHORT[ps[0]]}, the ${CREATURE[ps[0]].toLowerCase()}` : both(ps.map(p => `${SHORT[p]} (${CREATURE[p].toLowerCase()})`));
const D = () => clock.date, key = t => t.toLowerCase(), wide = () => document.body.dataset.layout !== 'phone';
/** The plus that turns into a check. Used by every row that adds one thing. */
export const PLUSCHECK = '<i class="tn-ck" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path class="p" d="M12 6v12M6 12h12"/><path class="c" d="M7 12.5l3.4 3.4L17 8.6"/></svg></i>';
let uid = 0;

/** api: revive(k), opened() (she began using it), rows() (show the rows now?), idle() (the quiet line under the field),
    lit([k]) (creatures to name on the pool), done() (end the check-in; leave it out where something else ends it) */
export function tendBox(api) {
  const id = 'tn-' + ++uid, el = document.createElement('div'); el.className = 'tn';
  el.innerHTML = `${fieldHTML(id, 'Your day, in a sentence', '', '', { label: 'Leave a trace in your own words', say: 'Leave a trace' })}<p class="tn-hint" aria-live="polite"></p><div class="tn-list"></div><div class="tn-foot" hidden><span>Finished adding?</span><button type="button" class="tn-done">Done for today</button></div>`;
  const ta = el.querySelector('textarea'), field = el.querySelector('.sd-field'), bar = el.querySelector('.sd-say'), hint = el.querySelector('.tn-hint'), list = el.querySelector('.tn-list'), foot = el.querySelector('.tn-foot');
  let trace = null, plus = [], minus = [], openKey = '', nudge = false, said = false, back = null, day = '', rows = null, last = null, pop = '', fresh = '', litNow = '';
  const busy = () => !!ta.value.trim(), today = () => store.touches(D());

  // her words, and who they tend: what the words point at, plus what she added, minus what she turned off
  function read() { if (!busy()) { trace = null; plus = []; minus = []; nudge = false; return; } const r = readTrace(ta.value, store, D()); trace = { ...r, ps: Object.keys(SHORT).filter(p => plus.includes(p) || (r.ps.includes(p) && !minus.includes(p))) }; if (trace.ps.length) nudge = false; }
  const row = r => `<li><button type="button" class="tn-row" data-add="${esc(r.t)}" data-p="${r.ps[0]}" aria-label="Leave a trace: ${esc(r.t)}, for ${names(r.ps)}"><span class="tn-mk">${r.ps.map(mark).join('')}</span><span class="tn-tx">${esc(r.t)}</span><span class="tn-nm">${names(r.ps)}</span>${PLUSCHECK}</button></li>`;
  function kept(e, inRows) {
    const on = openKey === e.key;
    return `<li class="tn-kept${pop === e.key ? ' pop' : ''}${fresh === e.key ? ' fresh' : ''}" data-p="${e.ps[0]}"><button type="button" class="tn-row" data-open="${esc(e.key)}" aria-expanded="${on}" aria-label="${esc(e.t)}, a trace for ${names(e.ps)}. Change who it tends"><span class="tn-mk">${e.ps.slice(0, inRows ? 6 : 1).map(mark).join('')}</span><span class="tn-tx">${esc(e.t)}${inRows ? '' : `<small>${pairs(e.ps)}</small>`}</span>${inRows ? `<span class="tn-nm">${names(e.ps)}</span>` : ''}</button><button type="button" class="tn-off" data-off="${esc(e.key)}" aria-label="Take back: ${esc(e.t)}" title="Take it back">${PLUSCHECK}</button>${on ? `<div class="six-picks" role="group" aria-label="Who this trace tends">${picks(e.ps, 'move')}</div>` : ''}</li>`;
  }
  function html() {
    if (busy()) return `<p class="tn-lab${nudge ? ' ask' : ''}">${trace.ps.length ? 'This trace tends' : 'Who does this trace tend?'}<span>Tap any that fit</span></p><div class="six-picks" role="group" aria-label="Who this trace tends">${picks(trace.ps, 'pick')}</div>`;
    if (!api.rows()) return '';
    const T = today(), inRow = r => T.find(e => key(e.t) === key(r.t)), own = T.filter(e => !rows.some(r => key(r.t) === key(e.t))).reverse(), offer = rows.filter(r => inRow(r) || !own.some(e => has(e.t, r.t)));   // "Pilates this morning" already says Pilates
    return (own.length ? `<p class="tn-lab">Traces today</p><ul class="tn-rows">${own.map(e => kept(e, false)).join('')}</ul>` : '') + (offer.length ? `<p class="tn-lab">${own.length ? 'Or tap one more' : 'Or tap what you did'}</p><ul class="tn-rows">${offer.map(r => { const e = inRow(r); return e ? kept(e, true) : row(r); }).join('')}</ul>` : '');
  }
  function paint() {
    const d = D().toDateString() + store.small(D()); if (d !== day) { if (day) say(''); day = d; rows = null; }
    if (!rows && api.rows()) rows = likely(store, D(), today().map(e => e.t));
    if (busy() && !trace) read();
    const T = today(); ta.placeholder = T.length ? 'Leave another trace' : askFor(store, D()).place;
    const b = !busy() ? (T.length ? 'Anything else?' : 'Leave a trace') : trace.ps.length ? `For ${names(trace.ps)}` : 'Who does it tend?'; if (!field.classList.contains('sent') && bar.textContent !== b) bar.textContent = b;
    if (!field.classList.contains('sent')) field.dataset.p = busy() && trace.ps[0] || '';
    // phones keep the last row from the start, so the rows above never move under her finger when the first trace lands
    foot.hidden = !(api.done && api.rows() && (T.length || !wide()) && !busy()); foot.firstChild.textContent = T.length ? 'Finished adding?' : 'Nothing to add?'; foot.lastChild.classList.toggle('soft', !T.length); foot.lastChild.textContent = askFor(store, D()).end;
    const l = busy() ? trace.ps.join() : ''; if (l !== litNow) { litNow = l; api.lit && api.lit(l ? l.split(',') : []); }
    rest(); const h = html(); if (h === last) return; last = h;
    const a = document.activeElement, A = ['add', 'open', 'off', 'pick', 'move'].find(k => list.contains(a) && a.dataset[k] != null), v = A && a.dataset[A], t = A && (a.dataset.add || '');
    list.innerHTML = h; pop = fresh = '';
    if (A) { const B = [...list.querySelectorAll('button')], e = t && T.find(x => key(x.t) === key(t)); const f = B.find(b => b.dataset[A] === v) || (e && B.find(b => b.dataset.off === e.key)) || B[0]; f && f.focus({ preventScroll: true }); }
  }
  // the line under the field: what just happened, else one quiet line in the same place, so the rows never move under her finger
  function rest() { if (!said) { const t = busy() ? '' : api.idle && api.idle() || (!api.rows() ? '' : today().length ? 'Traces are kept as you go. Add as many as you like.' : askFor(store, D()).tide); if (hint.textContent !== t) hint.textContent = t; } }
  function say(t, undo) { said = !!t; back = undo || null; hint.innerHTML = t ? esc(t) + (undo ? ' <button type="button" class="tn-back">Put it back</button>' : '') : ''; }
  const wake = ps => ps.forEach((p, n) => n ? setTimeout(() => api.revive(p), n * 160) : api.revive(p));

  /** Leave what is written as one trace. False when it still needs someone to tend. */
  function commit() {
    stopSpeaking(); if (!busy()) return true; read();
    if (!trace.ps.length) { nudge = true; last = null; paint(); const f = list.querySelector('.six-pick'); f && f.focus({ preventScroll: true }); return false; }
    const X = trace; ta.value = ''; read(); ta.dispatchEvent(new Event('input', { bubbles: true }));
    fresh = store.touch(X.t, X.ps, D(), X.a);
    say(api.done ? `Trace left. Add another, or tap ${askFor(store, D()).end}.` : 'Trace left. Add another, or go on.'); wake(X.ps);
    // the arrow turns into a check for a moment, in the creature's color
    field.dataset.p = X.ps[0]; field.classList.add('sent'); bar.textContent = 'Trace left'; setTimeout(() => { field.classList.remove('sent'); field.dataset.p = ''; paint(); }, 1300);
    last = null; paint(); return true;
  }
  const send = () => { if (busy()) { if (commit() && wide()) ta.focus({ preventScroll: true }); } else ta.focus({ preventScroll: true }); };

  wireFields(el, send);
  ta.addEventListener('input', () => { if (busy()) { if (said) say(''); field.classList.remove('sent'); } read(); paint(); });
  ta.addEventListener('focus', () => api.opened());
  // speech fills the field as it is heard, without an input event until it stops
  new MutationObserver(() => { if (field.classList.contains('on') && !field._t) { api.opened(); field._t = setInterval(() => { if (!field.classList.contains('on')) { clearInterval(field._t); field._t = 0; } read(); paint(); }, 400); } }).observe(field, { attributes: true, attributeFilter: ['class'] });
  field.addEventListener('click', e => { if (!e.target.closest('button')) ta.focus({ preventScroll: true }); });
  el.querySelector('.sd-send').onclick = send;
  el.querySelector('.tn-done').onclick = () => { if (api.done) api.done(); };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); const w = b.dataset;
    if (w.add != null) { const r = rows.find(r => r.t === w.add); api.opened(); pop = store.touch(r.t, r.ps, D(), r.a); say(api.done ? `Trace left. Add another, or tap ${askFor(store, D()).end}.` : 'Trace left. Add another, or go on.'); wake(r.ps); last = null; paint(); }
    else if (w.off != null) { const x = today().find(t => t.key === w.off); if (!x) return; store.removeTouch(D(), x.key); if (openKey === x.key) openKey = ''; say('Trace taken back.', () => { store.touch(x.t, x.ps, D(), x.a === 'free' ? undefined : x.a); say(''); }); paint(); }
    else if (w.open != null) { openKey = openKey === w.open ? '' : w.open; paint(); }
    else if (w.pick) { const p = w.pick, on = trace.ps.includes(p); plus = plus.filter(x => x !== p); minus = minus.filter(x => x !== p); (on ? minus : plus).push(p); read(); paint(); }
    else if (w.move) { const x = today().find(t => t.key === openKey), p = w.move; if (!x) return; const on = x.ps.includes(p); if (on && x.ps.length === 1) { say('A trace tends at least one. Add another first.'); return; } const ps = Object.keys(SHORT).filter(q => q === p ? !on : x.ps.includes(q)); openKey = store.editTouch(D(), x.key, { pillars: ps }) || x.key; say(`Now for ${names(ps)}.`); if (!on) api.revive(p); paint(); }
    else if (b.matches('.tn-back') && back) { const f = back; back = null; f(); paint(); }
  });
  return { el, busy, commit, paint, focus: () => ta.focus({ preventScroll: true }), quiet() { say(''); openKey = ''; rows = null; last = null; } };
}
