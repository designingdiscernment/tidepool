// The tend box: one field for the day in her own words, and under it the likeliest things as rows with a plus that turns into a check.
// Home holds one, always open to type in (src/today.js); each ritual's first step holds one (src/rituals.js).
//   typing or speaking: the rows give way to what the sentence will be saved as, sorted to its creatures; tap a creature to change it.
//   Enter or Add keeps it. Tap a row to add it, tap again to take it back. No counts.
import { store, PILLARS } from './data.js';
import { clock } from './time.js';
import { mark } from './marks.js';
import { fieldHTML, wireFields, stopSpeaking, grow } from './speak.js';
import { sortDay, likely, has } from './sort.js';

const CRE = { lead: 'Sea star', body: 'Sea palm', voice: 'Octopus', wealth: 'Abalone', play: 'Anemone', home: 'Hermit crab' };
const THE = { lead: 'the sea star', body: 'the sea palm', voice: 'the octopus', wealth: 'the abalone', play: 'the anemone', home: 'the hermit crab' };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const both = a => a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const D = () => clock.date;
/** The plus that turns into a check. Used by every row that adds one thing. */
export const PLUSCHECK = '<i class="tn-ck" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path class="p" d="M12 6v12M6 12h12"/><path class="c" d="M7 12.5l3.4 3.4L17 8.6"/></svg></i>';
let uid = 0;

/** api: revive(k), opened() (she began using it), changed() (something was kept or taken back), rows() (show the rows now?), idle() (the quiet line under the field, if not the usual one) */
export function tendBox(api) {
  const id = 'tn-' + ++uid, el = document.createElement('div'); el.className = 'tn';
  el.innerHTML = `${fieldHTML(id, 'Your day, in a sentence')}<p class="tn-hint" aria-live="polite"></p><div class="tn-list"></div>`;
  const ta = el.querySelector('textarea'), hint = el.querySelector('.tn-hint'), list = el.querySelector('.tn-list');
  const add = document.createElement('button'); add.type = 'button'; add.className = 'tn-add'; add.textContent = 'Add'; add.hidden = true; el.querySelector('.sd-live').before(add);
  let said = false, sorted = [], picks = {}, openAt = -1, back = null, day = '', rows = [], last = '', pop = '';
  const text = () => ta.value.trim(), busy = () => !!text(), key = t => t.toLowerCase();

  function sort() { sorted = text() ? sortDay(text(), store, D()).map(s => ({ ...s, ps: picks[key(s.t)] || s.ps })) : []; }
  function html() {
    if (busy()) return `<p class="tn-lab">${sorted.length > 1 ? 'Goes in as' : 'Goes to'}</p><ul class="tn-rows">${sorted.map((s, i) => { const ask = openAt === i || !s.ps.length;
      return `<li class="tn-new"${s.ps[0] ? ` data-p="${s.ps[0]}"` : ''}><span class="tn-tx">${esc(s.t)}</span><button type="button" class="tn-who" data-who="${i}" aria-expanded="${ask}" aria-label="${s.ps.length ? `${esc(both(s.ps.map(p => CRE[p])))}. Change who it tends` : 'Whose is it?'}">${s.ps.length ? s.ps.map(mark).join('') + (s.ps.length === 1 ? CRE[s.ps[0]] : '') : 'Whose is it?'}</button>${ask
        ? `<span class="tn-six" role="group" aria-label="Who does it tend?">${PILLARS.map(p => `<button type="button" data-set="${i}:${p}" data-p="${p}" aria-pressed="${s.ps.includes(p)}" aria-label="${CRE[p]}" title="${CRE[p]}">${mark(p)}</button>`).join('')}</span>` : ''}</li>`; }).join('')}</ul>`;
    if (!api.rows()) return '';
    const today = store.touches(D()), on = t => today.some(e => key(e.t) === key(t)), own = today.filter(e => !rows.some(r => key(r.t) === key(e.t)));
    const covered = r => !on(r.t) && own.some(e => has(e.t, r.t));   // "Pilates this morning" already says Pilates, so it isn't offered again
    const row = (t, ps, is) => `<li><button type="button" class="tn-row${pop === key(t) ? ' pop' : ''}" data-t="${esc(t)}" data-p="${ps[0]}" aria-pressed="${is}"><span class="tn-mk">${ps.map(mark).join('')}</span><span class="tn-tx">${esc(t)}</span>${PLUSCHECK}</button></li>`;
    return (own.length ? `<p class="tn-lab">Today so far</p><ul class="tn-rows">${own.map(e => row(e.t, e.ps, true)).join('')}</ul>` : '') + `<p class="tn-lab">${own.length ? 'Or tap one' : 'Or tap what you did'}</p><ul class="tn-rows">${rows.filter(r => !covered(r)).map(r => row(r.t, r.ps, on(r.t))).join('')}</ul>`;
  }
  function paint() {
    const d = D().toDateString() + store.small(D()); if (d !== day) { if (day) { say(''); picks = {}; } day = d; rows = []; }
    if (!rows.length && api.rows()) rows = likely(store, D());
    if (add.hidden === busy()) { add.hidden = !busy(); grow(ta); }   // Add narrows the line, so the field measures itself again
    ta.placeholder = store.touches(D()).length ? 'Anything else today?' : 'Your day, in a sentence';
    rest(); const h = html(); if (h === last) return; last = h;
    const a = document.activeElement, q = list.contains(a) ? a.dataset.t != null ? ['t', a.dataset.t] : a.dataset.set ? ['set', a.dataset.set] : ['who', a.dataset.who] : null;
    list.innerHTML = h; pop = '';
    if (q) { const f = [...list.querySelectorAll('button')].find(b => b.dataset[q[0]] === q[1]) || list.querySelector('button'); f && f.focus({ preventScroll: true }); }
  }
  // the line under the field: what just happened, else one quiet line in the same place, so the rows never move under her finger
  const PLENTY = 'One is plenty. Skip it if today was for living.';
  function rest() { if (!said) { const t = busy() || !api.rows() ? '' : api.idle && api.idle() || PLENTY; if (hint.textContent !== t) hint.textContent = t; } }
  function say(t, undo) { said = !!t; back = undo || null; hint.innerHTML = t ? esc(t) + (undo ? ' <button type="button" class="tn-back">Put it back</button>' : '') : ''; }
  const wake = ps => ps.forEach((p, n) => n ? setTimeout(() => api.revive(p), n * 160) : api.revive(p));
  /** Keep what is typed. False when a part still needs a creature. */
  function commit() {
    stopSpeaking(); if (!busy()) return true; sort();
    const n = sorted.findIndex(s => !s.ps.length);
    if (n >= 0) { paint(); say('Pick who it tends, then add it.'); const f = list.querySelector(`[data-set^="${n}:"]`); f && f.focus({ preventScroll: true }); return false; }
    const S = sorted, all = [...new Set(S.flatMap(s => s.ps))]; ta.value = ''; ta.dispatchEvent(new Event('input', { bubbles: true })); picks = {}; openAt = -1;
    for (const s of S) store.touch(s.t, s.ps, D(), s.a);
    say(`Kept, for ${both(all.map(p => THE[p]))}.`); wake(all); api.changed(true); paint(); return true;
  }

  wireFields(el, () => { if (commit() && document.body.dataset.layout !== 'phone') ta.focus({ preventScroll: true }); });
  ta.addEventListener('input', () => { if (busy()) say(''); openAt = -1; sort(); paint(); });
  ta.addEventListener('focus', () => api.opened());
  // speech fills the field as it is heard, without an input event until it stops
  new MutationObserver(() => { const f = el.querySelector('.sd-field'); if (f.classList.contains('on')) { api.opened(); const t = setInterval(() => { if (!f.classList.contains('on')) clearInterval(t); sort(); paint(); }, 400); } }).observe(el.querySelector('.sd-field'), { attributes: true, attributeFilter: ['class'] });
  add.onclick = () => { if (commit() && document.body.dataset.layout !== 'phone') ta.focus({ preventScroll: true }); };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    if (b.matches('.tn-row')) {
      const t = b.dataset.t, r = rows.find(r => r.t === t), was = store.touches(D()).filter(x => key(x.t) === key(t)); api.opened(); pop = key(t);
      if (was.length) { const w = was[0]; for (const x of was) store.removeTouch(D(), x.key); say('Taken back.', r ? null : () => { store.touch(w.t, w.ps, D(), w.a === 'free' ? undefined : w.a); say(''); }); api.changed(false); }
      else if (r) { store.touch(r.t, r.ps, D(), r.a); say(`Kept, for ${both(r.ps.map(p => THE[p]))}.`); wake(r.ps); api.changed(true); }
      paint();
    }
    else if (b.dataset.who != null) { const i = +b.dataset.who; openAt = openAt === i ? -1 : i; paint(); }
    else if (b.dataset.set) { const [i, p] = b.dataset.set.split(':'), s = sorted[+i], ps = s.ps.includes(p) ? s.ps.filter(x => x !== p) : [...s.ps, p]; picks[key(s.t)] = s.ps = ps; openAt = +i; say(''); paint(); }
    else if (b.matches('.tn-back') && back) { const f = back; back = null; f(); paint(); }
  });
  return { el, busy, commit, paint, focus: () => ta.focus({ preventScroll: true }), quiet: () => say('') };
}
