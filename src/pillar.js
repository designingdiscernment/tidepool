// The pillar view, zoomed in on one creature (docs/today-and-nav.md, section 2). It replaced the old panel (panels.js).
// In order: header and the six marks, how it's doing, this week's aim if this creature holds one, Tend it (her own words,
// typed or spoken, which leave a trace), then Today, This week and This year: what the pillar was fed over each span.
// One scroll area (.pl-scroll) with a sticky header and tabs; the page and the pool never scroll with it.
// On wide screens the week's three sit in a slim strip above the sheet. focus.js opens and closes it with the camera.
import { store, PILLARS } from './data.js';
import { clock } from './time.js';
import { markSrc } from './marks.js';
import { fieldHTML, wireFields, stopSpeaking } from './speak.js';

const CRE = { lead: 'Sea star', body: 'Sea palm', voice: 'Octopus', wealth: 'Abalone', play: 'Anemone', home: 'Hermit crab' };
const WORD = { thriving: 'Thriving', steady: 'Steady', resting: 'Resting', dormant: 'Asleep' };
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], DAYL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const TABS = [['today', 'Today'], ['week', 'This week'], ['year', 'This year']];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const D = () => clock.date;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dayName = s => { const d = pd(s), n = Math.round((pd(iso(D())) - d) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : n < 7 ? d.toLocaleDateString('en-US', { weekday: 'long' }) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
const img = (k, s = 22) => `<img src="${markSrc(k)}" alt="" width="${s}" height="${s}">`;
const CHECK = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 12.5l3.4 3.4L17 8.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CLOSE = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

let el = null, cb = null, K = null, names = {}, tab = 'today', composing = false, draft = '';

function status(P) {
  if (P.week.days[P.week.todayIx] || P.today) return 'Fed today.';
  if (P.look === 'resting' || P.look === 'dormant') return P.since ? `Resting since ${P.since}.` : 'Resting. It waits for you.';
  return P.since ? `Last fed ${P.since}.` : 'Doing fine.';
}
const list = (xs, none) => xs.length ? `<ol class="pl-tr">${xs.map(x => `<li><span class="pl-when">${esc(dayName(x.d))}${x.kind ? ` · ${esc(x.kind)}` : ''}</span><span class="pl-what">${esc(x.t)}</span></li>`).join('')}</ol>` : none ? `<p class="pl-none">${none}</p>` : '';

function tabBody(k, P) {
  const d = D(), s = iso(d);
  if (tab === 'today') return list(store.traces(k, d, d), 'Nothing yet today. Tending it leaves the first trace.');
  if (tab === 'week') {
    const mon = new Date(d); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
    const on = DAYL.filter((_, i) => P.week.days[i]), label = on.length ? `This week: fed ${on.join(', ')}.` : 'This week: not fed yet.';   // said in words, never as a count
    return `<div class="pl-days" role="img" aria-label="${label}">${P.week.days.map((v, i) => `<span class="${v ? 'on' : ''}${i === P.week.todayIx ? ' now' : ''}" aria-hidden="true"><i></i>${DAYS[i]}</span>`).join('')}</div>
      ${P.week.note ? `<p class="pl-q">${esc(P.week.note)}</p>` : ''}${list(store.traces(k, mon, d), 'Nothing fed this week yet.')}`;
  }
  const L = P.linked, year = store.traces(k, new Date(d.getFullYear(), 0, 1), d), g = {};
  for (const x of year) (g[x.d.slice(0, 7)] = g[x.d.slice(0, 7)] || []).push(x);
  let linked = '';
  if (L && L.items && L.items.length) linked = `<h4 class="pl-mh">${esc(L.title)}</h4>${list(L.items.map(([dd, t]) => ({ d: dd, t, kind: '' })))}`;
  else if (L && L.stages && L.stages.length) linked = `<h4 class="pl-mh">${esc(L.title)}</h4><ul class="pl-st">${L.stages.map(([t, st]) => `<li><span>${esc(t)}</span><em>${esc(st)}</em></li>`).join('')}</ul>`;
  return `<div class="pl-compass"><small>Where this is heading</small><p>${esc(P.compass || 'No compass line yet. Full moon nights are a good time to write one.')}</p></div>${linked}
    ${year.length ? Object.keys(g).sort().reverse().map(m => `<h4 class="pl-mh">${MON[+m.slice(5) - 1]}</h4>${list(g[m].slice(0, 6))}`).join('') : '<p class="pl-none">The year starts with the first trace.</p>'}`;
}

function render() {
  if (!K) return;
  const k = K, d = D(), P = store.panel(k, d), A = store.anchors(d), mine = A.state === 'set' ? A.items.filter(x => x.p === k) : [];
  const fedToday = P.week.days[P.week.todayIx], lastDid = fedToday ? store.traces(k, d, d).find(x => !x.kind) : null;
  const acts = [P.action, ...(P.others || [])].filter(Boolean).slice(0, 5);
  el.dataset.p = k; el.setAttribute('aria-label', names[k]);
  const sc = el.querySelector('.pl-scroll'), top = sc ? sc.scrollTop : 0;
  el.querySelector('.pl-sheet').innerHTML = `<div class="pl-scroll">
    <header class="pl-head"><div class="pl-id">${img(k, 30)}<div><h2 id="pl-name" tabindex="-1">${esc(names[k])}</h2><small>${CRE[k]}</small></div></div>
      <button type="button" class="pl-x" aria-label="Back to the pool" title="Back to the pool">${CLOSE}</button></header>
    <nav class="pl-six" aria-label="Other creatures">${PILLARS.map(p => `<button type="button" data-p="${p}" aria-label="${esc(names[p])}" title="${esc(names[p])}" aria-current="${p === k}">${img(p, 20)}</button>`).join('')}</nav>
    <p class="pl-how"><span class="pl-chip" data-state="${P.look}"><i></i>${WORD[P.look]}</span>${esc(status(P))}</p>
    ${mine.map(x => `<div class="pl-aim${x.done ? ' is-done' : ''}"><small>${x.i === 0 ? 'The anchor this week' : `No. ${x.i + 1} this week`}</small><b>${esc(x.text)}</b>${x.done || x.where || x.small ? `<span>${esc(x.done ? 'Done ' + x.done + '.' : (x.small && x.small !== x.text ? 'Smallest: ' + x.small : x.where))}</span>` : ''}
      ${A.ahead ? '' : `<button type="button" class="pl-ck" data-i="${x.i}" aria-pressed="${!!x.done}" aria-label="${x.done ? 'Done' : 'Mark done'}: ${esc(x.text)}">${CHECK}</button>`}</div>`).join('')}
    <div class="pl-tend${composing ? ' open' : ''}">
      ${composing ? `<p class="pl-lab" id="pl-q">What did you do?</p>${fieldHTML('pl-t', 'Say it or type it. A line is enough.', draft)}
        ${acts.length ? `<p class="pl-lab">Or tap one</p><div class="pl-acts">${acts.map(a => `<button type="button" data-a="${esc(a.id)}" aria-pressed="${!!a.done}">${esc(a.name)}</button>`).join('')}</div>` : ''}
        <div class="pl-row"><button type="button" class="pl-q2">Cancel</button><button type="button" class="pl-go">Tend it</button></div>`
      : `<div class="pl-row">${fedToday ? `<p class="pl-fed">${CHECK}<span>Tended today${lastDid ? ': ' + esc(lastDid.t) : ''}</span></p>` : ''}<button type="button" class="pl-open${fedToday ? ' quiet' : ''}">${fedToday ? 'Add an update' : 'Tend it'}</button></div>`}
    </div>
    <div class="pl-tabs" role="tablist" aria-label="What it was fed">${TABS.map(([id, t]) => `<button type="button" role="tab" data-t="${id}" aria-selected="${tab === id}">${t}</button>`).join('')}</div>
    <div class="pl-body" role="tabpanel">${tabBody(k, P)}</div></div>`;
  el.querySelector('.pl-scroll').scrollTop = top;
  // the week's three, above the sheet on wide screens: the current one is marked, another jumps there
  const pri = A.state === 'set' ? A.items : [];
  el.querySelector('.pl-strip').innerHTML = pri.map(x => `<button type="button" data-p="${x.p || ''}" aria-current="${x.p === k}" class="${x.done ? 'is-done' : ''}" title="${esc(x.text)}"><span class="pl-no">${x.i + 1}</span>${x.p ? img(x.p, 16) : ''}<span class="pl-st2">${esc(x.text)}</span>${x.done ? CHECK : ''}</button>`).join('');
  if (composing) wireFields(el, () => submit());
}

/** Her words become the trace, and the creature is tended. */
function submit() {
  const t = el.querySelector('#pl-t'), text = (t ? t.value : draft).trim().replace(/\s+/g, ' ');
  if (!text) { t && t.focus(); return; }
  stopSpeaking(); composing = false; draft = ''; tab = 'today';
  const k = K; store.logFree(text, k, D()); store.tend(k, D()); cb.revive(k);
  render(); const b = el.querySelector('.pl-open'); b && b.focus({ preventScroll: true });
}
function compose(on) {
  composing = on; if (!on) { draft = ''; stopSpeaking(); }
  render();
  const f = on ? el.querySelector('#pl-t') : el.querySelector('.pl-open'); f && f.focus({ preventScroll: true });
  if (on) { const s = el.querySelector('.pl-scroll'), tend = el.querySelector('.pl-tend'); if (tend.offsetTop + tend.offsetHeight > s.scrollTop + s.clientHeight) s.scrollTop = Math.max(0, tend.offsetTop - 80); }
}
/** Open the "What did you do?" field on the creature in view (the + menu's Tend one). */
export function startTend() { if (K && !composing) compose(true); }

export function initPanels(callbacks) {
  cb = callbacks;
  el = document.createElement('aside'); el.id = 'pl'; el.className = 'pl'; el.hidden = true; el.setAttribute('role', 'region');
  el.innerHTML = '<nav class="pl-strip" aria-label="This week\'s three"></nav><section class="pl-sheet"></section>';
  document.getElementById('page').appendChild(el);
  if (window.ResizeObserver) new ResizeObserver(room).observe(el);
  addEventListener('resize', room);
  new MutationObserver(room).observe(document.body, { attributes: true, attributeFilter: ['data-layout'] });
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !K) return;
    if (b.matches('.pl-x')) cb.leave();
    else if (b.closest('.pl-six') || b.closest('.pl-strip')) { if (b.dataset.p && b.dataset.p !== K) { composing = false; draft = ''; stopSpeaking(); cb.go(b.dataset.p); } }
    else if (b.closest('.pl-tabs')) { tab = b.dataset.t; const t = el.querySelector('#pl-t'); if (t) draft = t.value; render(); el.querySelector(`.pl-tabs [data-t=${tab}]`).focus({ preventScroll: true }); }
    else if (b.matches('.pl-ck')) { if (b.getAttribute('aria-pressed') !== 'true') { store.markDone(D(), +b.dataset.i); cb.revive(K); render(); const n = el.querySelector(`.pl-ck[data-i="${b.dataset.i}"]`); n && n.focus({ preventScroll: true }); } }
    else if (b.matches('.pl-open')) compose(true);
    else if (b.matches('.pl-q2')) compose(false);
    else if (b.matches('.pl-go')) submit();
    else if (b.closest('.pl-acts')) { if (b.getAttribute('aria-pressed') !== 'true') { const k = K; stopSpeaking(); composing = false; draft = ''; tab = 'today'; const fed = store.log(b.dataset.a, D()); store.tend(k, D()); for (const p of new Set([k, ...fed])) cb.revive(p); render(); const o = el.querySelector('.pl-open'); o && o.focus({ preventScroll: true }); } }
  });
  el.addEventListener('input', e => { if (e.target.id === 'pl-t') draft = e.target.value; });
  // Escape in the field puts the words away first; the next Escape leaves the creature (focus.js)
  el.addEventListener('keydown', e => { if (e.key === 'Escape' && composing) { e.preventDefault(); e.stopPropagation(); compose(false); } });
}

/** Show the view for pillar k (or hide it when k is null). The page never scrolls: the sheet has a fixed place and scrolls inside itself. */
export function showPanel(k, state, tips, nm) {
  if (nm) names = nm;
  if (!k) { if (!K) return; K = null; composing = false; draft = ''; stopSpeaking(); el.hidden = true; cb.drift(0, 0); room(); return; }
  const was = K; if (k === was && composing) return; K = k; el.hidden = false;
  if (k !== was) { tab = 'today'; composing = false; draft = ''; stopSpeaking(); if (!was) { el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); } }
  render();
  if (k !== was) el.querySelector('.pl-scroll').scrollTop = 0;
  cb.drift(0, 0); room();
}
/** The open water on phones: from under the time pill to the top of the sheet. Measured when the sheet, the window or the layout changes, never on a timer. */
function room() {
  if (!el || el.hidden || document.body.dataset.layout !== 'phone') return cb.room(null);
  const pill = document.querySelector('#chrome .pill'), top = (pill ? pill.getBoundingClientRect().bottom : 56) + 10, bottom = el.querySelector('.pl-sheet').getBoundingClientRect().top - 10;
  cb.room(bottom - top > 60 ? { top, bottom } : null);
}
/** Re-read the open view (data or clock changed). Leaves it alone while she is writing. */
export function refreshPanel() { if (K && !composing) render(); }
export const panelHeading = () => el && el.querySelector('#pl-name');
/** Where the sheet's top edge is, for the phone camera. */
export const panelTop = () => el && !el.hidden ? el.querySelector('.pl-sheet').getBoundingClientRect().top : null;
