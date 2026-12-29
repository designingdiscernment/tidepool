// The pillar view, zoomed in on one creature (docs/today-and-nav.md, section 2). It replaced the old panel (panels.js).
// In order: header and the six marks, how it's doing, this week's aim if this creature holds one, Tend it (her own words,
// typed or spoken, which leave a trace), then Today, This week and This year: what the pillar was fed over each span.
// One scroll area (.pl-scroll) with a sticky header and tabs; the page and the pool never scroll with it.
// On wide screens the week's three sit in a slim strip above the sheet. focus.js opens and closes it with the camera.
import { store, PILLARS } from './data.js';
import { clock } from './time.js';
import { markSrc, picks, SHORT } from './marks.js';
import { fieldHTML, wireFields, stopSpeaking } from './speak.js';
import { PLUSCHECK } from './tend.js';
import { guessAll } from './sort.js';
import { phoneSheet } from './sheet.js';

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

let el = null, cb = null, K = null, names = {}, tab = 'today', composing = false, draft = '', also = [], chose = false, editing = null, planning = false;

function status(P, V) {
  if (V.rest) return 'Resting on purpose. It waits for you.';
  if (P.week.days[P.week.todayIx] || P.today) return 'Fed today.';
  if (P.look === 'resting' || P.look === 'dormant') return P.since ? `Resting since ${P.since}.` : 'No traces for it yet.';
  return P.since ? `Last fed ${P.since}.` : 'Doing fine.';
}
const marks = (sel, cls, skip) => `<div class="${cls} six-picks" role="group" aria-label="Which pillars it tends">${picks(sel, 'also', skip)}</div>`;
// one row of what was fed. A touch (her own activity) can be changed or taken back; ritual lines and "Came back" cannot.
function row(x) {
  if (editing && x.key && editing.key === x.key && editing.d === x.d) return `<li class="pl-ed"><label class="pl-lab" for="pl-e">Change it</label><input id="pl-e" class="pl-in" value="${esc(editing.text)}" autocomplete="off">
    <p class="pl-lab">It tends</p>${marks(editing.ps, 'pl-also')}<div class="pl-row"><button type="button" class="pl-q2 pl-del">Delete</button><button type="button" class="pl-q2 pl-ecancel">Cancel</button><button type="button" class="pl-go pl-esave">Save</button></div></li>`;
  const more = x.ps && x.ps.length > 1 ? ` · with ${x.ps.filter(p => p !== K).map(p => names[p]).join(', ')}` : '';
  return `<li${x.key ? ' class="pl-can"' : ''}><span class="pl-when">${esc(dayName(x.d))}${x.kind ? ` · ${esc(x.kind)}` : ''}${esc(more)}</span><span class="pl-what">${esc(x.t)}</span>${x.key ? `<button type="button" class="pl-edit" data-d="${x.d}" data-key="${esc(x.key)}" aria-label="Change or delete: ${esc(x.t)}">Edit</button>` : ''}</li>`;
}
const list = (xs, none) => xs.length ? `<ol class="pl-tr">${xs.map(row).join('')}</ol>` : none ? `<p class="pl-none">${none}</p>` : '';
const bullets = (title, xs) => xs.length ? `<h4 class="pl-mh">${title}</h4><ul class="pl-ul">${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
const NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];

function planForm(k) {
  const P = store.plan(k, D()), ta = (id, label, val, rows = 2, hint = '') => `<label class="pl-lab" for="pf-${id}">${label}</label><textarea id="pf-${id}" class="pl-in" rows="${rows}">${esc(val)}</textarea>${hint ? `<p class="pl-hint">${hint}</p>` : ''}`;
  return `<form class="pl-plan" novalidate>
    ${ta('compass', 'Compass: where this is heading by December', P.compass, 5)}
    ${ta('boundary', 'Boundary', P.boundary, 3)}
    <label class="pl-lab" for="pf-phase">Season or phase, if it has one</label><input id="pf-phase" class="pl-in" value="${esc(P.phase)}" autocomplete="off">
    ${ta('evidence', 'What would show it', P.evidence.join('\n'), 4, 'One per line.')}
    ${ta('weekly', 'Weekly rhythm', P.weekly.map(w => w.t + (w.n ? ' x' + w.n : '')).join('\n'), 3, 'One per line. End a line with x2 if it has a number.')}
    ${ta('stretch', 'If there is room', P.stretch.join('\n'), 2, 'Extras. Never held against you.')}
    ${ta('monthly', 'Monthly rhythm', P.monthly.join('\n'), 2)}
    ${ta('touches', 'Daily touches', P.touches.map(x => x.t).join('\n'), 4, 'One per line. These are the quick taps.')}
    ${ta('milestones', 'Milestones', P.milestones.map(m => (m.d ? m.d + ' ' : '') + m.t).join('\n'), 3, 'One per line. Start with a date like 2027-03-01 once it has happened.')}
    <p class="pl-lab">How often it needs you</p><div class="pl-seg" role="group"><button type="button" data-cad="week" aria-pressed="${P.cadence === 'week'}">Weekly</button><button type="button" data-cad="month" aria-pressed="${P.cadence === 'month'}">Monthly</button></div>
    <button type="button" class="pl-rest" aria-pressed="${P.rest}">${P.rest ? 'Resting on purpose' : 'Let it rest on purpose'}</button>
    <div class="pl-row pl-pfoot"><button type="button" class="pl-q2 pl-pcancel">Cancel</button><button type="button" class="pl-go pl-psave">Save the plan</button></div></form>`;
}
const lines = id => (el.querySelector('#pf-' + id)?.value || '').split('\n').map(x => x.trim()).filter(Boolean);
const words = t => t.toLowerCase().replace(/s\b/g, '').match(/[a-z]{4,}/g) || [];
function savePlan() {
  const k = K, old = store.plan(k, D());
  const weekly = lines('weekly').map(l => { const m = l.match(/^(.*?)[\s,]*[x×]\s*(\d{1,2})$/i); return m ? { t: m[1].trim(), n: +m[2] } : { t: l }; });
  // a touch keeps the rhythm it counted toward; a new one joins the first rhythm that shares a word with it
  const touches = lines('touches').map(t => { const was = old.touches.find(x => x.t === t && old.weekly[x.r] && weekly.some(w => w.t === old.weekly[x.r].t)); let r = was ? weekly.findIndex(w => w.t === old.weekly[was.r].t) : weekly.findIndex(w => words(w.t).some(a => words(t).includes(a))); return r >= 0 ? { t, r } : { t }; });
  const milestones = lines('milestones').map(l => { const m = l.match(/^(\d{4}-\d{2}-\d{2})\s+(.*)$/); return m ? { d: m[1], t: m[2] } : { t: l }; });
  store.setPlan(k, { compass: el.querySelector('#pf-compass').value.trim(), boundary: el.querySelector('#pf-boundary').value.trim(), phase: el.querySelector('#pf-phase').value.trim(), evidence: lines('evidence'), weekly, stretch: lines('stretch'), monthly: lines('monthly'), touches, milestones,
    cadence: el.querySelector('.pl-seg [aria-pressed=true]')?.dataset.cad || 'week', rest: el.querySelector('.pl-rest').getAttribute('aria-pressed') === 'true' });
  planning = false; render(); const b = el.querySelector('.pl-pedit'); b && b.focus({ preventScroll: true });
}

function tabBody(k, P) {
  const d = D(), Y = store.plan(k, d);
  if (tab === 'today') return list(store.traces(k, d, d), 'No traces today. Leave one above, in a line or a tap.');
  if (tab === 'week') {
    const mon = new Date(d); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
    const on = DAYL.filter((_, i) => P.week.days[i]), label = on.length ? `This week: fed ${on.join(', ')}.` : 'This week: not fed yet.';
    // the rhythm she set, and where the week stands against it. This is a place she digs, so a plain count is allowed here (never a score).
    const R = store.rhythm(k, d), rhythm = R.length ? `<h4 class="pl-mh">Weekly rhythm</h4><ul class="pl-rh">${R.map(r => `<li><span>${esc(r.t)}</span>${r.n ? `<em>${r.did >= r.n ? 'Done this week' : `${r.did ? (NUM[r.did] ? NUM[r.did][0].toUpperCase() + NUM[r.did].slice(1) : r.did) : 'None'} of ${NUM[r.n] || r.n} so far`}</em>` : r.did ? '<em>Touched this week</em>' : ''}</li>`).join('')}</ul>` : '';
    return `<div class="pl-days" role="img" aria-label="${label}">${P.week.days.map((v, i) => `<span class="${v ? 'on' : ''}${i === P.week.todayIx ? ' now' : ''}" aria-hidden="true"><i></i>${DAYS[i]}</span>`).join('')}</div>
      ${P.week.note ? `<p class="pl-q">${esc(P.week.note)}</p>` : ''}${rhythm}${bullets('If there is room', Y.stretch)}<h4 class="pl-mh">Traces this week</h4>${list(store.traces(k, mon, d), 'No traces this week yet.')}`;
  }
  if (planning) return planForm(k);
  const L = P.linked, year = store.traces(k, new Date(d.getFullYear(), 0, 1), d), g = {};
  for (const x of year) (g[x.d.slice(0, 7)] = g[x.d.slice(0, 7)] || []).push(x);
  let linked = '';
  if (L && L.items && L.items.length) linked = `<h4 class="pl-mh">${esc(L.title)}</h4>${list(L.items.map(([dd, t]) => ({ d: dd, t, kind: '' })))}`;
  else if (L && L.stages && L.stages.length) linked = `<h4 class="pl-mh">${esc(L.title)}</h4><ul class="pl-st">${L.stages.map(([t, st]) => `<li><span>${esc(t)}</span><em>${esc(st)}</em></li>`).join('')}</ul>`;
  const ms = Y.milestones.length ? `<h4 class="pl-mh">Milestones</h4><ul class="pl-st">${Y.milestones.map(m => `<li><span>${esc(m.t)}</span><em>${m.d ? esc(dayName(m.d)) : 'Ahead'}</em></li>`).join('')}</ul>` : '';
  return `<div class="pl-compass"><small>Where this is heading${Y.phase ? ` · ${esc(Y.phase)}` : ''}</small><p>${esc(Y.compass || 'No direction written yet.')}</p></div>${Y.compass || Y.evidence.length || Y.weekly.length || Y.touches.length ? '' : `<p class="pl-p">A plan is a few lines: where this is heading, a weekly rhythm, and the quick taps you want here. It takes two minutes and you can change it any time.</p>`}
    ${Y.boundary ? `<h4 class="pl-mh">Boundary</h4><p class="pl-p">${esc(Y.boundary)}</p>` : ''}${bullets('What would show it', Y.evidence)}${ms}${bullets('Monthly rhythm', Y.monthly)}
    <button type="button" class="pl-open ${Y.compass || Y.evidence.length || Y.weekly.length ? 'quiet ' : ''}pl-pedit">${Y.compass || Y.evidence.length || Y.weekly.length ? 'Edit the plan' : 'Write the plan'}</button>${linked}
    ${year.length ? Object.keys(g).sort().reverse().map(m => `<h4 class="pl-mh">${MON[+m.slice(5) - 1]}</h4>${list(g[m].slice(0, editing ? 99 : 6))}`).join('') : '<p class="pl-none">The year starts with the first trace.</p>'}`;
}

function render() {
  if (!K) return;
  const k = K, d = D(), P = store.panel(k, d), Vk = store.vital(d).p[k], Y = store.plan(k, d), A = store.anchors(d), mine = A.state === 'set' ? A.items.filter(x => x.p === k) : [];
  const fedToday = P.week.days[P.week.todayIx], lastDid = fedToday ? store.traces(k, d, d).find(x => !x.kind) : null;
  // the quick taps: her plan's daily touches when she has written them, else the activity list
  const done = store.touches(d).filter(e => e.ps.includes(k)).map(e => e.t.toLowerCase());
  const acts = Y.touches.length ? Y.touches.slice(0, 8).map(x => ({ t: x.t, name: x.t, done: done.includes(x.t.toLowerCase()) })) : [P.action, ...(P.others || [])].filter(Boolean).slice(0, 5);
  el.dataset.p = k; el.setAttribute('aria-label', names[k]);
  const sc = scroller(), top = sc ? sc.scrollTop : 0;
  el.querySelector('.pl-sheet').innerHTML = `<div class="pl-scroll">
    <header class="pl-head"><div class="pl-id">${img(k, 30)}<div><h2 id="pl-name" tabindex="-1">${esc(names[k])}</h2><small>${CRE[k]}</small></div></div>
      <button type="button" class="pl-x" aria-label="Back to the pool" title="Back to the pool">${CLOSE}</button></header>
    <nav class="pl-six" aria-label="Other creatures">${PILLARS.map(p => `<button type="button" data-p="${p}" aria-label="${esc(names[p])}" title="${esc(names[p])}" aria-current="${p === k}">${img(p, 20)}</button>`).join('')}</nav>
    <p class="pl-how"><span class="pl-chip" data-state="${P.look}"><i></i>${WORD[P.look]}</span>${esc(status(P, Vk))}</p>
    ${mine.map(x => `<div class="pl-aim${x.done ? ' is-done' : ''}"><small>${x.i === 0 ? 'The anchor this week' : `No. ${x.i + 1} this week`}</small><b>${esc(x.text)}</b>${x.done || x.where || x.small ? `<span>${esc(x.done ? 'Done ' + x.done + '.' : (x.small && x.small !== x.text ? 'Smallest: ' + x.small : x.where))}</span>` : ''}
      ${A.ahead ? '' : `<button type="button" class="pl-ck" data-i="${x.i}" aria-pressed="${!!x.done}" aria-label="${x.done ? 'Done' : 'Mark done'}: ${esc(x.text)}">${CHECK}</button>`}</div>`).join('')}
    <div class="pl-tend${composing ? ' open' : ''}">
      ${composing ? `<p class="pl-lab" id="pl-q">What did you do?</p>${fieldHTML('pl-t', 'Say it or type it', draft, '', { cls: 'pl-send', label: 'Leave a trace in your own words', say: 'For ' + SHORT[k] })}
        <p class="pl-lab">Did it tend another too?</p>${marks(also, 'pl-also', k)}
        ${acts.length ? `<p class="pl-lab">Or tap one</p><div class="pl-acts">${acts.map(a => `<button type="button" ${a.t ? `data-t="${esc(a.t)}"` : `data-a="${esc(a.id)}"`} class="tn-row" data-p="${k}" aria-pressed="${!!a.done}"><span class="tn-tx">${esc(a.name)}</span>${PLUSCHECK}</button>`).join('')}</div>` : ''}
        <div class="pl-row"><button type="button" class="pl-q2 pl-cancel">Cancel</button></div>`
      : `<div class="pl-row">${fedToday ? `<p class="pl-fed">${CHECK}<span>Tended today${lastDid ? ': ' + esc(lastDid.t) : ''}</span></p>` : ''}<button type="button" class="pl-open pl-start${fedToday ? ' quiet' : ''}">${fedToday ? 'Leave another trace' : 'Leave a trace'}</button></div>`}
    </div>
    <div class="pl-tabs" role="tablist" aria-label="What it was fed">${TABS.map(([id, t]) => `<button type="button" role="tab" data-t="${id}" aria-selected="${tab === id}">${t}</button>`).join('')}</div>
    <div class="pl-body" role="tabpanel">${tabBody(k, P)}</div></div>`;
  scroller().scrollTop = top;
  // the week's three, above the sheet on wide screens: the current one is marked, another jumps there
  const pri = A.state === 'set' ? A.items : [];
  el.querySelector('.pl-strip').innerHTML = pri.map(x => `<button type="button" data-p="${x.p || ''}" aria-current="${x.p === k}" class="${x.done ? 'is-done' : ''}" title="${esc(x.text)}"><span class="pl-no">${x.i + 1}</span>${x.p ? img(x.p, 16) : ''}<span class="pl-st2">${esc(x.text)}</span>${x.done ? CHECK : ''}</button>`).join('');
  if (composing) wireFields(el, () => submit());
  // another pillar her words point at lights up by itself, until she chooses for herself
  const pt = composing && el.querySelector('#pl-t'); if (pt) pt.addEventListener('input', () => { if (chose) return; also = guessAll(pt.value).filter(p => p !== K); el.querySelectorAll('.pl-tend [data-also]').forEach(b => b.setAttribute('aria-pressed', String(also.includes(b.dataset.also)))); });
}

/** Her words become one touch, for this creature and any other she marked. Each creature it feeds wakes. */
function record(text, aid) {
  const k = K, ps = [k, ...also];
  stopSpeaking(); composing = false; draft = ''; also = []; tab = 'today';
  store.touch(text, ps, D(), aid); for (const p of ps) cb.revive(p);
  render(); const b = el.querySelector('.pl-start'); b && b.focus({ preventScroll: true });
}
function submit() {
  const t = el.querySelector('#pl-t'), text = (t ? t.value : draft).trim().replace(/\s+/g, ' ');
  if (!text) { t && t.focus(); return; }
  record(text);
}
/** Focus a field and bring it to just under the pinned header. */
function showField(q) { const f = el.querySelector(q), h = el.querySelector('.pl-head'), s = scroller(); if (!f) return; f.focus({ preventScroll: true }); s.scrollTop += f.getBoundingClientRect().top - (s.getBoundingClientRect().top + h.offsetHeight + el.querySelector('.pl-tabs').offsetHeight) - 48; }
function compose(on) {
  composing = on; chose = false; if (!on) { draft = ''; also = []; stopSpeaking(); }
  render();
  const f = on ? el.querySelector('#pl-t') : el.querySelector('.pl-start'); f && f.focus({ preventScroll: true });
  // phones: lift the sheet so the field sits just under the pinned header, clear of the keyboard
  if (on && phone()) { const t = el.querySelector('#pl-q'), h = el.querySelector('.pl-head'); el.scrollTop += t.getBoundingClientRect().top - (el.getBoundingClientRect().top + h.offsetHeight) - 16; }
  else if (on) { const s = el.querySelector('.pl-scroll'), tend = el.querySelector('.pl-tend'); if (tend.offsetTop + tend.offsetHeight > s.scrollTop + s.clientHeight) s.scrollTop = Math.max(0, tend.offsetTop - 80); }
}
/** Open the plan form on the creature in view. */
export function startPlan() { if (!K) return; tab = 'year'; planning = true; render(); showField('#pf-compass'); }
/** Open the "What did you do?" field on the creature in view (the + menu's Tend one). */
export function startTend() { if (K && !composing) compose(true); }

export function initPanels(callbacks) {
  cb = callbacks;
  el = document.createElement('aside'); el.id = 'pl'; el.className = 'pl'; el.hidden = true; el.setAttribute('role', 'region');
  el.innerHTML = '<nav class="pl-strip" aria-label="This week\'s three"></nav><section class="pl-sheet"></section>';
  document.getElementById('page').appendChild(el);
  phoneSheet(el, { head: () => (el.querySelector('.pl-head')?.offsetHeight || 0) + 44 });
  if (window.ResizeObserver) new ResizeObserver(room).observe(el);
  addEventListener('resize', room);
  new MutationObserver(room).observe(document.body, { attributes: true, attributeFilter: ['data-layout'] });
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !K) return;
    const keep = () => { const t = el.querySelector('#pl-t'); if (t) draft = t.value; const x = el.querySelector('#pl-e'); if (x && editing) editing.text = x.value; };
    if (b.matches('.pl-x')) cb.leave();
    else if (b.dataset.also) { keep(); chose = true; const L = editing && b.closest('.pl-ed') ? editing.ps : also, n = L.indexOf(b.dataset.also); if (n < 0) L.push(b.dataset.also); else if (!(editing && b.closest('.pl-ed')) || L.length > 1) L.splice(n, 1); render(); const f = el.querySelector(`${b.closest('.pl-ed') ? '.pl-ed' : '.pl-tend'} [data-also="${b.dataset.also}"]`); f && f.focus({ preventScroll: true }); }
    else if (b.closest('.pl-six') || b.closest('.pl-strip')) { if (b.dataset.p && b.dataset.p !== K) { composing = false; draft = ''; also = []; editing = null; planning = false; stopSpeaking(); cb.go(b.dataset.p); } }
    else if (b.closest('.pl-tabs')) { keep(); tab = b.dataset.t; editing = null; render(); el.querySelector(`.pl-tabs [data-t=${tab}]`).focus({ preventScroll: true }); }
    else if (b.matches('.pl-ck')) { if (b.getAttribute('aria-pressed') !== 'true') { store.markDone(D(), +b.dataset.i); cb.revive(K); render(); const n = el.querySelector(`.pl-ck[data-i="${b.dataset.i}"]`); n && n.focus({ preventScroll: true }); } }
    else if (b.matches('.pl-start')) compose(true);
    else if (b.matches('.pl-cancel')) compose(false);
    else if (b.matches('.pl-send')) submit();
    else if (b.closest('.pl-acts')) { if (b.getAttribute('aria-pressed') !== 'true') { if (b.dataset.t) record(b.dataset.t); else { const k = K; stopSpeaking(); composing = false; draft = ''; also = []; tab = 'today'; const fed = store.log(b.dataset.a, D()); for (const p of new Set([k, ...fed])) cb.revive(p); render(); const o = el.querySelector('.pl-start'); o && o.focus({ preventScroll: true }); } } }
    // a touch in the lists: change it, or take it back
    else if (b.matches('.pl-edit')) { const x = store.touches(new Date(b.dataset.d + 'T12:00')).find(t => t.key === b.dataset.key); if (x) { editing = { d: x.d, key: x.key, text: x.t, ps: x.ps.slice() }; render(); const f = el.querySelector('#pl-e'); f && f.focus({ preventScroll: true }); } }
    else if (b.matches('.pl-ecancel')) { editing = null; render(); }
    else if (b.matches('.pl-esave')) { keep(); const E = editing; editing = null; store.editTouch(new Date(E.d + 'T12:00'), E.key, { text: E.text, pillars: E.ps }); render(); }
    else if (b.matches('.pl-del')) { const E = editing; editing = null; store.removeTouch(new Date(E.d + 'T12:00'), E.key); render(); const f = el.querySelector('.pl-tabs [aria-selected=true]'); f && f.focus({ preventScroll: true }); }
    // the plan
    else if (b.matches('.pl-pedit')) { planning = true; render(); showField('#pf-compass'); }
    else if (b.matches('.pl-pcancel')) { planning = false; render(); const f = el.querySelector('.pl-pedit'); f && f.focus({ preventScroll: true }); }
    else if (b.matches('.pl-psave')) savePlan();
    else if (b.dataset.cad) { b.parentNode.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', String(o === b))); }
    else if (b.matches('.pl-rest')) { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Resting on purpose' : 'Let it rest on purpose'; }
  });
  el.addEventListener('input', e => { if (e.target.id === 'pl-t') draft = e.target.value; });
  // Escape in the field puts the words away first; the next Escape leaves the creature (focus.js)
  el.addEventListener('keydown', e => {
    if (e.key === 'Escape' && (composing || editing || planning)) { e.preventDefault(); e.stopPropagation(); if (editing) { editing = null; render(); } else if (planning) { planning = false; render(); } else compose(false); }
    if (e.key === 'Enter' && e.target.id === 'pl-e') { e.preventDefault(); el.querySelector('.pl-esave').click(); }
  });
}

/** Show the view for pillar k (or hide it when k is null). The page never scrolls: the sheet has a fixed place and scrolls inside itself. */
export function showPanel(k, state, tips, nm) {
  if (nm) names = nm;
  if (!k) { if (!K) return; K = null; composing = false; draft = ''; also = []; editing = null; planning = false; stopSpeaking(); el.hidden = true; cb.drift(0, 0); room(); return; }
  const was = K; if (k === was && (composing || editing || planning)) return; K = k; el.hidden = false;
  if (k !== was) { tab = 'today'; composing = false; draft = ''; also = []; editing = null; planning = false; stopSpeaking(); if (!was) { el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); } }
  render();
  if (k !== was) scroller().scrollTop = 0;
  cb.drift(0, 0); room();
}
/** The open water on phones: from under the time pill to the top of the sheet. Measured when the sheet, the window or the layout changes, never on a timer. */
// On phones the whole view (#pl) is a scroller over the pool: the sheet rests low under the creature, scrolling lifts it
// over the pool until it fills the screen, and scrolling back brings the creature into view. Wide: the sheet's inside scrolls.
const phone = () => document.body.dataset.layout === 'phone';
const scroller = () => phone() ? el : el.querySelector('.pl-scroll');
function room() {
  if (!el || el.hidden || document.body.dataset.layout !== 'phone') return cb.room(null);
  const pill = document.querySelector('#chrome .pill'), top = (pill ? pill.getBoundingClientRect().bottom : 56) + 10, bottom = el.querySelector('.pl-sheet').getBoundingClientRect().top + el.scrollTop - 10;
  cb.room(bottom - top > 60 ? { top, bottom } : null);
}
/** Re-read the open view (data or clock changed). Leaves it alone while she is writing. */
export function refreshPanel() { if (K && !composing && !editing && !planning) render(); }
export const panelHeading = () => el && el.querySelector('#pl-name');
/** Where the sheet's top edge is, for the phone camera. */
export const panelTop = () => el && !el.hidden ? el.querySelector('.pl-sheet').getBoundingClientRect().top : null;
