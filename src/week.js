// The Week view: one week read back in one place. Opened from the time pill ("This week"), it takes Today's place
// (the left column on wide screens, a tall bottom sheet on phones) and closes back to Today.
// It shows the Sunday anchor and the three priorities with how each stands, what was left out on purpose, what
// changed midweek, all six pillars across the seven days with their weekly rhythms, and the touches day by day.
// Nothing here is a second copy: it all comes from store.weekView(), which reads the same entries as Today and the pillars.
// This is a place she digs, so a plain count against a rhythm she set is allowed here ("One of two"). Never a score.
import { clock } from './time.js';
import { markSrc } from './marks.js';

const KEYS = ['lead', 'body', 'voice', 'wealth', 'play', 'home'];
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], DAYL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIMES = ['', 'once', 'twice', 'three times', 'four times', 'five times'];
const NUM = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];
const CAP = { more: 'a lot', usual: 'a usual week', low: 'not much' };
const OUT = { partly: 'Partly.', not: 'Left open.', later: 'Set down on purpose.', gone: 'Let go. No longer relevant.' };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const img = (k, n = 18) => `<img src="${markSrc(k)}" alt="" width="${n}" height="${n}">`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const dayOf = s => DAYL[(parse(s).getDay() + 6) % 7];
const X = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const ARROW = d => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d < 0 ? 'M14.5 6l-6 6 6 6' : 'M9.5 6l6 6-6 6'}"/></svg>`;

let api = null, el = null, on = false, back = 0;   // back: how many weeks before the current one

const base = () => parse(api.store.week(clock.date).week);
function span(days) {
  const a = parse(days[0]), b = parse(days[6]), m = d => d.toLocaleDateString('en-US', { month: 'long' });
  return a.getMonth() === b.getMonth() ? `${m(a)} ${a.getDate()} to ${b.getDate()}` : `${m(a)} ${a.getDate()} to ${m(b)} ${b.getDate()}`;
}
function change(c, W) {
  const who = c.from ? `“${esc(c.from)}”` : '', day = dayOf(c.d);
  const t = c.kind === 'reduce' ? `Made smaller. First it was ${who}.` : c.kind === 'replace' ? `Swapped. First it was ${who}.` : c.kind === 'defer' ? `Set down ${who} for now, on purpose.`
    : c.kind === 'capacity' ? `Room changed to ${CAP[c.to] || esc(c.to)}.` : c.kind === 'keep' ? 'Kept the plan.' : '';
  return `<li><span class="wk-when">${day}</span><span>${t}${c.note ? `${t ? ' ' : ''}${esc(c.note)}` : ''}</span></li>`;
}

function render(focus) {
  if (!on) return;
  const b = base(), w = new Date(b.getFullYear(), b.getMonth(), b.getDate() - back * 7, 12), W = api.store.weekView(w, clock.date), N = api.names, now = back === 0;
  const pri = W.priorities.map(x => {
    const state = x.done ? `Done ${x.done}.` : x.defer ? 'Set down on purpose.' : x.outcome ? OUT[x.outcome] || '' : x.step ? x.step : W.ahead ? 'Starts Monday.' : now ? 'Open.' : 'Left open.';
    return `<li class="${x.done ? 'is-done' : ''}"${x.p ? ` data-p="${x.p}"` : ''}><span class="wk-no" aria-hidden="true">${x.i + 1}</span>${x.p ? img(x.p) : ''}<span class="wk-pt"><b>${esc(x.text)}</b><small>${esc(state)}${x.was ? ` First it was “${esc(x.was)}”.` : ''}</small></span></li>`;
  }).join('');
  const mid = [...W.changes.map(c => change(c, W)), ...W.notes.map(n => `<li><span class="wk-when">${dayOf(n.d)} · ${esc(N[n.p])}</span><span>${esc(n.t)}</span></li>`)].join('');
  const six = KEYS.map(k => {
    const S = W.six[k], fed = DAYL.filter((_, i) => S.days[i]), rest = W.rest.includes(k), hold = W.priorities.some(x => x.p === k);
    // what was done against the rhythm she set; a rhythm not touched yet is shown as the plan, never as a shortfall
    const rh = S.rhythm.filter(r => r.n || r.did).slice(0, 2).map(r => `${esc(r.t)}${!r.did ? (r.n ? `, ${TIMES[r.n] || r.n + ' times'} a week` : '') : r.n ? (r.did >= r.n ? ': done' : `: ${NUM[r.did].toLowerCase()} of ${NUM[r.n].toLowerCase()}`) : ': touched'}`).join(' · ');
    return `<li><button type="button" class="wk-row${hold ? ' is-held' : ''}" data-p="${k}" aria-label="${esc(N[k])}. ${fed.length ? 'Fed ' + fed.join(', ') : 'Not fed this week'}${rest ? '. Left out on purpose' : ''}. Open it">
      <span class="wk-id">${img(k, 20)}<b>${esc(N[k])}</b>${hold ? '<em>anchor</em>' : rest ? '<em>resting on purpose</em>' : ''}</span>
      <span class="wk-dots" aria-hidden="true">${S.days.map((v, i) => `<i class="${v ? 'on' : ''}${i === W.todayIx ? ' now' : ''}"></i>`).join('')}</span>${rh ? `<small>${rh}</small>` : ''}</button></li>`;
  }).join('');
  const byDay = {}; for (const t of W.touches) (byDay[t.d] = byDay[t.d] || []).push(t);
  const days = Object.keys(byDay).sort().reverse().map(d => `<h4 class="wk-day">${dayOf(d)}</h4><ul class="wk-tl">${byDay[d].map(t => `<li>${t.ps.map(p => img(p, 16)).join('')}<span>${esc(t.t)}</span></li>`).join('')}</ul>`).join('');
  const sc = el.querySelector('.wk-scroll'), top = sc && !focus ? sc.scrollTop : 0;
  el.dataset.back = back ? 'past' : 'now';
  el.innerHTML = `<div class="wk-scroll">
    <header class="wk-head"><div><h2 id="wk-name" tabindex="-1">${W.ahead ? 'Next week' : now ? 'This week' : back === 1 ? 'Last week' : 'The week of ' + parse(W.week).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</h2><small>${span(W.days)}</small></div>
      <div class="wk-nav"><button type="button" class="wk-prev" aria-label="The week before" title="The week before">${ARROW(-1)}</button><button type="button" class="wk-next" aria-label="The week after" title="The week after"${now ? ' disabled' : ''}>${ARROW(1)}</button><button type="button" class="wk-x" aria-label="Back to today" title="Back to today">${X}</button></div></header>
    ${W.headline ? `<p class="wk-line">${esc(W.headline)}</p>` : ''}
    ${W.capacity ? `<p class="wk-cap">Room this week: ${CAP[W.capacity] || esc(W.capacity)}.${W.capNote ? ' ' + esc(W.capNote) : ''}</p>` : ''}
    <h3 class="wk-h">The anchor and its two</h3>
    ${pri ? `<ol class="wk-pri">${pri}</ol>` : `<p class="wk-none">No anchor ${now ? 'yet this week' : 'that week'}. That is allowed.</p>${now ? '<button type="button" class="wk-act wk-sun">Drop the anchor</button>' : ''}`}
    ${W.rest.length ? `<p class="wk-cap">Left out on purpose: ${W.rest.map(k => esc(N[k])).join(', ')}.</p>` : ''}
    <h3 class="wk-h">Midweek</h3>
    ${mid ? `<ul class="wk-mid">${mid}</ul>` : `<p class="wk-none">${now ? 'No check yet. It is optional.' : 'No midweek check that week.'}</p>`}
    ${now && pri && !W.ahead ? `<button type="button" class="wk-act wk-drift">${mid ? 'Check the line again' : 'Check the line'}</button>` : ''}
    <h3 class="wk-h">All six, day by day</h3>
    <div class="wk-dayrow" aria-hidden="true"><span></span><span class="wk-dots">${DAYS.map((d, i) => `<i class="${i === W.todayIx ? 'now' : ''}">${d}</i>`).join('')}</span></div>
    <ul class="wk-six">${six}</ul>
    <h3 class="wk-h">What you tended</h3>
    ${days || `<p class="wk-none">${W.ahead ? 'It has not started.' : 'Nothing written down. The week may still have been full.'}</p>`}
  </div>`;
  el.querySelector('.wk-scroll').scrollTop = top;
  if (focus) { const f = el.querySelector(focus); f && f.focus({ preventScroll: true }); }
}

export const weekOpen = () => on;
export function openWeek() {
  if (!el || on) return; on = true; back = 0;
  el.hidden = false; void el.offsetWidth; document.body.classList.add('in-week'); render('#wk-name');
}
export function closeWeek(quiet) {
  if (!on) return; on = false; document.body.classList.remove('in-week');
  setTimeout(() => { if (!on) el.hidden = true; }, 420);
  if (!quiet) { const p = document.querySelector('#chrome .pill'); p && p.focus({ preventScroll: true }); }
}

/** a: { store, names, enter(k), ritual(id), sunday() } */
export function initWeek(a) {
  api = a;
  el = document.createElement('section'); el.id = 'wk'; el.hidden = true; el.setAttribute('aria-labelledby', 'wk-name');
  document.getElementById('page').appendChild(el);
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.matches('.wk-x')) closeWeek();
    else if (b.matches('.wk-prev')) { back = Math.min(back + 1, 104); render('.wk-prev'); }
    else if (b.matches('.wk-next')) { back = Math.max(back - 1, 0); render(back ? '.wk-next' : '.wk-prev'); }
    else if (b.matches('.wk-row')) { closeWeek(true); api.enter(b.dataset.p); }
    else if (b.matches('.wk-drift')) { closeWeek(true); api.ritual('drift'); }
    else if (b.matches('.wk-sun')) { closeWeek(true); api.sunday(); }
  });
  addEventListener('keydown', e => { if (on && e.key === 'Escape' && !e.defaultPrevented && !document.body.matches('.in-ritual,.sd-on,.in-focus,.when-open,.do-open')) { e.preventDefault(); closeWeek(); } });
  api.store.on(() => on && render()); clock.on(() => on && render());
}
