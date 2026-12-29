// Drop the anchor: the Sunday scene, played on the pool itself (docs/sunday-scene.md).
// One question at a time. The camera visits each of last week's three priorities and the creature answers
// (water draws away, flows back in, or it dances). Then next week's three are offered, ready to rewrite,
// and the anchor drops into the pool beside its creature.
// Everything it shows comes from the store; everything she answers is saved on the week as she goes, so it can
// be left at any step and picked up. The pool is only borrowed: api.scene moves the camera and overrides looks
// and the headline, and gives them all back when the scene closes.
import { mark, pair } from './marks.js';
import { suggestWeek, freshFor, valid, tidy } from './suggest.js';
import { fieldHTML, wireFields, stopSpeaking } from './speak.js';
import { rituals } from './time.js';
import { ANCHOR_SVG, FLOAT_SVG, ANCHOR_ICON } from './sunday-art.js';

const KEYS = ['lead', 'body', 'voice', 'wealth', 'play', 'home'];
const NAMES = { lead: 'Sea star', body: 'Sea palm', voice: 'Octopus', wealth: 'Abalone', play: 'Anemone', home: 'Hermit crab' };
const BACK = { lead: 'has its grip again', body: 'is standing up again', voice: 'is out of its den again', wealth: 'is catching the light again', play: 'has opened again', home: 'is out of its shell again' };
// What each pillar asks on Sunday (Beth's wording, December 27).
const ASK = { body: 'What will help me feel stronger and more confident in my body this week?', wealth: 'What does my money need from me this week to support the move and protect my options?', lead: 'What is one deliberate move that expands my leadership or brings me closer to the right role?',
  voice: 'Which idea will I move forward this week?', play: 'Where will I make room to feel connected or absorbed in play?', home: 'What is one concrete step toward a home that works for Rue and me?' };
const CAP = { more: 'A lot', usual: 'A usual week', low: 'Not much' };
const NUMW = ['', 'once', 'twice', 'three times', 'four times', 'five times'];
const okDraft = g => !!(g && g.anchor && KEYS.includes(g.anchor.pillar) && g.anchor.text && Array.isArray(g.pulls));
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dot = s => String(s).replace(/[.!]+$/, '') + '.';
const low = k => NAMES[k].toLowerCase();

let dayOn = '';   // the day the scene was opened on
let api = null, on = false, run = 0;   // run: bumped on every open and close, so a step that was waiting knows it is stale
let LAST = [], R = { last: [] }, guess = null, guess0 = '', from = 'rules', pending = null, extra = null;
let layer, svg, sheet, scroller, toast, raf = 0;
const pinned = [], ropes = [];

const D = () => api.clock.date, st = () => api.store, sc = () => api.scene, V = () => sc().view();
const RM = () => sc().still();
const sleep = ms => new Promise(r => setTimeout(r, RM() ? 0 : ms));
const live = id => id === run;
const phone = () => document.body.dataset.layout === 'phone';

// ---------- the pool ----------
function look(k) { sc().look(k); document.body.classList.toggle('sd-zoom', !!k); }
/** A point in the pool on screen, with the camera as it is this frame. */
function scr(p) { const v = V(); if (!v || !v.T) return [0, 0]; const r = v.el.getBoundingClientRect(), cm = v.cssMd; return [r.left + v.cox + (p[0] - v.T[0]) * v.cz * cm, r.top + v.coy + (p[1] - v.T[1]) * v.cz * cm]; }
const wetAt = (x, y) => { const v = V(); return v.lvAt(x, y) > v.base(x, y) + .015; };
/** Where the anchor rests: beside its creature, in water if there is any close by. */
function restPoint(k) {
  const v = V(), f = v.fpos(k), s = v.L.cs, r = .085 * s;
  for (const a of [.9, .3, 1.6, 2.4, -.5, 3.2, -1.3, 4]) { const x = f[0] + Math.cos(a) * r, y = f[1] + Math.sin(a) * r; if (wetAt(x, y)) return { p: [x, y], wet: true }; }
  return { p: [f[0] + r * .7, f[1] + r * .7], wet: false };
}
function ripples(p, n = 3) { const v = V(); if (!v) return; for (let i = 0; i < n; i++) setTimeout(() => v.ripple(p[0], p[1]), RM() ? 0 : i * 380); }

// ---------- things that sit at a point in the pool and move with the camera ----------
function pin(el, p, dx = 0, dy = 0) { const o = { el, p, dx, dy }; pinned.push(o); return o; }
function follow() {
  for (const o of pinned) { const [x, y] = scr(o.p); o.el.style.transform = `translate(${x + o.dx}px,${y + o.dy}px)`; if (o.el.classList.contains('sd-float')) o.el.classList.toggle('flip', x + 250 > innerWidth); }
  for (const r of ropes) { const [ax, ay] = scr(r.a), [bx, by] = scr(r.b); r.el.setAttribute('d', `M${ax} ${ay - 36} Q${(ax + bx) / 2 + 6} ${(ay + by) / 2 + 8} ${bx} ${by}`); }
  watchKeys();
  raf = on ? requestAnimationFrame(follow) : 0;
}
function clearPool() { pinned.length = 0; ropes.length = 0; if (svg) svg.innerHTML = ''; layer && layer.querySelectorAll('.sd-pin').forEach(e => e.remove()); }

// ---------- the headline asks; the sheet answers ----------
// On wide screens (and on phones before a zoom) the page headline carries the question, so the title zone and the
// sheet read as one composition. During a zoom on a phone the title zone is hidden, so the sheet shows the question.
// The sheet hangs a fixed gap under the headline as it stands now (a long question takes more lines), so the question
// and its answers read as one block. Measured from the headline's layout box, which the entry animation doesn't move.
function place() {
  const h = document.querySelector('.rockhead h2'); if (!h || !sheet) return; initSunday.watch && initSunday.watch();
  let y = 0; for (let e = h; e; e = e.offsetParent) y += e.offsetTop;
  scroller.style.setProperty('--sdy', (y + h.offsetHeight + 22) + 'px');
}
// Phones: while the keyboard is up, the scroller is exactly the part of the screen that is still visible, so the button
// stays above the keys and everything can be scrolled to. Measured in iPhone Safari (December 28): at the moment the
// keyboard's resize event fires, innerHeight has already shrunk with it, and no later event corrects that. So the full
// height is read from the page itself, and watch() looks every frame instead of trusting events. Never scroll the page
// while a field has focus: iOS is moving it to show the field.
const typing = () => { const t = document.activeElement; return !!t && t.tagName === 'TEXTAREA' && sheet.contains(t); };
let seen = '';
function watchKeys() { const v = window.visualViewport; if (!v || !phone()) return; const s = [v.height | 0, v.offsetTop | 0, typing(), document.documentElement.clientHeight].join(); if (s !== seen) { seen = s; fit(); } }
function fit() {
  const v = window.visualViewport; if (!v || !scroller) return;
  const full = Math.max(document.documentElement.clientHeight, document.getElementById('app').offsetHeight), kb = on && phone() && full - v.height * v.scale > 120;
  document.body.classList.toggle('sd-kb', kb);
  scroller.style.top = kb ? v.offsetTop + 'px' : ''; scroller.style.bottom = kb ? 'auto' : ''; scroller.style.height = kb ? v.height + 'px' : '';
  if (kb) reveal(); else if (on && phone() && !typing() && (scrollX || scrollY)) scrollTo(0, 0);   // iOS can leave the page slid up after the keyboard goes
}
/** Keep the end of the field she is typing in above the button row, however many lines it takes. */
function reveal() {
  const t = document.activeElement; if (!phone() || !t || t.tagName !== 'TEXTAREA' || !sheet.contains(t)) return;
  requestAnimationFrame(() => { const f = t.closest('.sd-field').getBoundingClientRect(), b = sheet.querySelector('.sd-foot'), s = scroller.getBoundingClientRect(), low = s.bottom - (b ? b.offsetHeight : 0) - 14; if (f.bottom > low) scroller.scrollTop += f.bottom - low; });
}
// The sheet rides in its own scroller over the pool. When it is taller than the room it has, scrolling lifts it up
// over the pool until it fills the screen, and scrolling back brings the pool into view again. On wide screens the
// title rides up with it (the same --sy the pillar panel uses).
function rise(y) { if (y != null) scroller.scrollTop = y; document.documentElement.style.setProperty('--sy', (phone() ? 0 : scroller.scrollTop) + 'px'); }
function head(a, b) {
  sc().head(a, b); place();
  if (RM()) return; const h = document.querySelector('.rockhead h2'); if (h) { h.classList.remove('sd-in'); void h.offsetWidth; h.classList.add('sd-in'); }
}
/** What the creature just did: in the headline, and as a caption on phones where the headline is hidden. */
function say(a, b) { head(a, b); toast.textContent = a + ' ' + b; toast.classList.remove('on'); void toast.offsetWidth; toast.classList.add('on'); clearTimeout(toast._h); toast._h = setTimeout(() => toast.classList.remove('on'), 4200); }

/** The small marks: last week's three while looking back, then the stops of this week. Never both at once. */
function where(at) {
  const back = /^l\d/.test(at), stops = back ? LAST.map((l, i) => ({ id: 'l' + i, k: l.p, label: `Last week, No. ${l.rank}` }))
    : [{ id: 'cap', label: 'Room this week' }, { id: 'a', k: guess && guess.anchor.pillar, label: 'The anchor' }, ...pulls().map((p, i) => ({ id: 'p' + i, k: p.pillar, label: `No. ${i + 2}` })), { id: 'list', label: 'Your week' }];
  const n = stops.findIndex(x => x.id === at);
  return `<ol class="sd-where" aria-label="Where you are">${stops.map((x, i) => `<li class="${i < n ? 'done' : i === n ? 'now' : ''}" ${x.k ? `data-p="${x.k}"` : ''} ${i === n ? 'aria-current="step"' : ''}><i></i><span>${x.label}</span></li>`).join('')}</ol>`;
}
const CLOSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const BACKI = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>';
/** One step, one question. name is where to pick up from; p gives the step its creature; back is the step before.
    acts: the buttons at the foot, [{ id, t, cls, icon, go }], the main one last. */
function step({ name, ctx, p = null, at, q, sub = '', note = '', body = '', back, acts = [], wire }) {
  if (name) save({ step: name });
  head(q, sub);
  if (p) sheet.dataset.p = p; else delete sheet.dataset.p;
  sheet.innerHTML = `<div class="sd-top">${back ? `<button type="button" class="sd-back" aria-label="Back" title="Back">${BACKI}</button>` : ''}<p class="sd-ctx">${p ? mark(p) : ''}<span>${esc(ctx)}</span></p>${at == null ? '' : where(at)}<button type="button" class="sd-x" aria-label="Leave for now. It keeps your place." title="Leave for now">${CLOSE}</button></div>
    <div class="sd-ask"><h2 class="sd-q" id="sd-q">${esc(q)}</h2>${sub ? `<p class="sd-qs">${esc(sub)}</p>` : ''}${note ? `<p class="sd-note0">${esc(note)}</p>` : ''}</div>${body}
    ${acts.length ? `<div class="sd-foot">${acts.map(a => `<button type="button" class="sd-btn ${a.cls || 'main'}" id="${a.id}">${a.icon || ''}<span>${a.t}</span></button>`).join('')}</div>` : ''}`;
  sheet.onchange = null; toast.classList.remove('on'); sheet.classList.remove('sd-down'); document.body.classList.add('sd-up'); rise(0); sheet.querySelector('.sd-x').onclick = () => closeSunday();
  if (back) sheet.querySelector('.sd-back').onclick = () => { stopSpeaking(); back(); };
  acts.forEach(a => sheet.querySelector('#' + a.id).onclick = a.go);
  wire && wire();
  const h = sheet.querySelector('#sd-q'); h.tabIndex = -1; h.focus({ preventScroll: true }); fit();
}
function hide() { stopSpeaking(); if (sheet.contains(document.activeElement)) document.activeElement.blur(); sheet.classList.add('sd-down'); document.body.classList.remove('sd-up'); rise(0); }
const opt = (v, t, s, k, sel) => `<button type="button" class="sd-opt" role="radio" aria-checked="${!!sel}" data-v="${v}" ${k ? `data-p="${k}"` : ''}><span><b>${t}</b>${s ? `<small>${esc(s)}</small>` : ''}</span><i class="sd-ck"></i></button>`;
function choose(cb) { const all = sheet.querySelectorAll('.sd-opt'); all.forEach(b => b.onclick = () => { all.forEach(x => x.setAttribute('aria-checked', String(x === b))); cb(b.dataset.v, b); }); }
const $ = s => sheet.querySelector(s);
/** A button that reads Skip while there is nothing to keep, and Next once there is. */
function skips(btn, has) { const b = $(btn).querySelector('span'), f = () => { b.textContent = has() ? 'Next' : 'Skip'; }; sheet.querySelectorAll('textarea').forEach(t => t.addEventListener('input', f)); f(); return f; }

// ---------- what she has said so far, kept on the week ----------
function save(patch) { st().setSunday(D(), patch); }
const ans = i => R.last[i] || (R.last[i] = { p: LAST[i].p, text: LAST[i].text });
const keep = () => save({ last: R.last });
/** The look a creature shows after its answer. */
const shown = r => r === 'done' ? 'thriving' : r === 'partly' ? 'resting' : r === 'not' ? 'dormant' : null;

// ---------- the scene ----------
/** Open the scene. It picks up where it was left, unless replay starts it over. */
export async function openSunday(replay) {
  if (!api || (on && !replay)) return;
  const id = ++run;
  dayOn = D().toDateString();
  if (!on) { on = true; sc().begin(); document.body.classList.add('sd-on'); raf = requestAnimationFrame(follow); }
  hide(); clearPool(); pending = null; guess = null; guess0 = ''; fromList = false; document.body.classList.remove('sd-floats');
  LAST = st().lastAnchors(D()).filter(l => l.p).slice(0, 3);
  const W = st().week(D()), kept = W.sunday || {};
  if (replay) { R = { last: [] }; save({ step: 'open', last: [], draft: null, rest: [], capacity: '', capNote: '' }); }
  else R = { last: Array.isArray(kept.last) ? kept.last.slice(0, LAST.length) : [] };
  LAST.forEach((l, i) => { const a = R.last[i]; if (a && a.result && a.p === l.p) sc().setLook(l.p, shown(a.result)); });
  R.rest = !replay && Array.isArray(kept.rest) ? kept.rest.filter(k => KEYS.includes(k)) : [];
  if (!replay && okDraft(kept.draft)) { guess = tidy(kept.draft); from = kept.from || 'rules'; room(); }
  look(null); await sleep(400); if (!live(id)) return;
  go(replay ? 'open' : kept.step || 'open');
}
function go(name) {
  const [what, n] = String(name).split(':'), i = +n || 0;
  if (what === 'look' && LAST[i]) return lookBack(i);
  if (what === 'drift' && LAST[i]) return lookBack(i, 'drift');
  if (what === 'then' && LAST[i]) return lookBack(i, 'then');
  if (what === 'change' && LAST[i]) return lookBack(i, 'change');
  if (what === 'cap') return capacity();
  if (what === 'note') return noteStep();
  if (what === 'week') return toWeek(n);
  opener();
}
function opener() {
  const sun = D().getDay() === 0;
  step({ name: 'open', ctx: sun ? 'Drop the anchor · Sunday' : 'Drop the anchor', at: null, q: sun ? 'Sunday.' : DAYS[D().getDay()] + '.', sub: 'Time to drop the anchor.',
    note: LAST.length ? `First, a quick look back: your anchor${LAST.length > 1 ? ` and the ${LAST.length === 2 ? 'one' : 'two'} you pulled along` : ''}. Then this week.` : st().everAnchored() ? 'Last week had no anchor, so this starts with the week ahead.' : 'Your first one. Pick one thing that would make the week count, and two smaller ones to go with it.',
    acts: [{ id: 'sd-go', t: 'Start', go: () => LAST.length ? lookBack(0) : capacity() }] });
}
/** One line about a priority, from the pool: where it stood, or how its creature is. */
function context(L) {
  if (L.done) return `Marked done ${L.day}.`;
  if (L.where) return L.where;
  const v = st().vital(D()).p[L.p];
  if (v.look === 'dormant') return `The ${low(L.p)} has been on dry rock${v.since ? ' since ' + v.since : ''}.`;
  if (v.look === 'resting') return `The ${low(L.p)} has been resting${v.since ? ' since ' + v.since : ''}.`;
  return v.since ? `The ${low(L.p)} was last tended ${v.since}.` : `The ${low(L.p)} is ${v.look}.`;
}
async function lookBack(i, part) {
  const L = LAST[i], id = run; if (!L) return capacity();
  hide(); look(L.p); await sleep(1000); if (!live(id)) return;
  if (part === 'drift') return drift(i);
  if (part === 'then') return then(i);
  if (part === 'change') return change(i);
  const was = R.last[i] && R.last[i].result, pre = was || (L.done ? 'done' : null);
  step({ name: 'look:' + i, ctx: pair(L.p), p: L.p, at: 'l' + i, q: dot(L.text), sub: `Last week’s ${L.rank === 1 ? 'anchor' : 'No. ' + L.rank}. Did it happen?`, note: L.done || L.where ? context(L) : '',
    body: `<div class="sd-opts" role="radiogroup" aria-labelledby="sd-q">${opt('done', 'Done', 'It happened', L.p, pre === 'done')}${opt('partly', 'Partly', 'Some of it', L.p, pre === 'partly' || pre === 'not')}${opt('later', 'Set down on purpose', 'I chose to wait on it', L.p, pre === 'later')}${opt('gone', 'No longer relevant', 'The reason changed', L.p, pre === 'gone')}</div>`,
    acts: pre ? [{ id: 'sd-next', t: 'Next', go: () => react(i, pre) }] : [], wire: () => choose(v => react(i, v)) });
}
async function react(i, v) {
  const L = LAST[i], id = run, A = ans(i), start = sc().real(L.p), dry = start === 'dormant' || start === 'resting';
  A.result = v; if (v === 'done') { delete A.why; delete A.words; delete A.next; delete A.to; } if (v === 'gone') { delete A.why; delete A.words; A.next = 'let'; } if (v === 'later') { delete A.why; delete A.words; }
  keep();
  await sleep(250); hide(); await sleep(300); if (!live(id)) return;
  if (v === 'done') {
    st().doneLast(D(), L.i);
    if (dry) { st().tend(L.p, D()); sc().setLook(L.p, 'thriving'); ripples(V().fpos(L.p), 4); sparkle(L.p); say("The water's back.", `The ${low(L.p)} ${BACK[L.p]}.`); }
    else { sc().setLook(L.p, 'thriving'); await sleep(200); if (!live(id)) return; RM() ? st().tend(L.p, D()) : L.p === 'voice' ? V().dance() : V().tapTend(L.p); say('Kept up all week.', `The ${low(L.p)} is showing off a little.`); }
  } else if (v === 'later' || v === 'gone') say(v === 'later' ? 'Set down on purpose.' : 'Let go.', `The ${low(L.p)} is fine. Nothing owed.`);   // a choice, not a slip: the pool does not react
  else { sc().setLook(L.p, shown(v)); say('Some of it.', `The water has pulled back from the ${low(L.p)}.`); }
  await sleep(v === 'later' || v === 'gone' ? 1600 : 2900); if (!live(id)) return;
  if (v === 'done' || v === 'gone') return onward(i);
  v === 'later' ? then(i) : drift(i);
}
function drift(i) {
  const L = LAST[i], A = ans(i), words = () => { const w = $('#sd-why').value.trim(); if (w) A.words = w; else delete A.words; keep(); };
  step({ name: 'drift:' + i, ctx: pair(L.p), p: L.p, at: 'l' + i, q: 'What got in the way?', sub: 'No wrong answer. It helps this week fit.', back: () => lookBack(i),
    body: `<div class="sd-opts" role="radiogroup" aria-labelledby="sd-q">${opt('avoided', 'I avoided it', 'It felt hard to start', L.p, A.why === 'avoided')}${opt('big', 'The plan was too big', "It didn't fit the week", L.p, A.why === 'big')}${opt('other', 'Something else came first', 'For a good reason, or not', L.p, A.why === 'other')}${opt('gone', 'It stopped mattering', 'The reason changed', L.p, A.why === 'gone')}</div>
      <div class="sd-say1"><p class="sd-lab">Or say it your way</p>${fieldHTML('sd-why', 'What happened, in your words', A.words || '')}</div>`,
    acts: [{ id: 'sd-next', t: 'Next', go: () => { stopSpeaking(); words(); then(i); } }],
    wire: () => { wireFields(sheet); const f = skips('#sd-next', () => A.why || $('#sd-why').value.trim()); choose(v => { A.why = v; keep(); f(); }); $('#sd-why').addEventListener('change', words); } });
}
/** What becomes of it. Nothing here loses anything: last week keeps its own words, and this week can have new ones. */
function then(i) {
  const L = LAST[i], A = ans(i), id = run;
  step({ name: 'then:' + i, ctx: pair(L.p), p: L.p, at: 'l' + i, q: 'What about this week?', sub: dot(L.text), back: () => A.result === 'later' ? lookBack(i) : drift(i),
    body: `<div class="sd-opts" role="radiogroup" aria-labelledby="sd-q">${opt('carry', 'Keep it', 'The same move, one more week', L.p, A.next === 'carry')}${opt('change', 'Change it', 'Put it in new words for this week', L.p, A.next === 'change')}${opt('shrink', 'Make it smaller', L.hasSmall ? `Just: ${L.small.replace(/[.!]+$/, '').toLowerCase()}` : 'A smaller piece of it', L.p, A.next === 'shrink')}${opt('let', 'Choose something new', 'This one stays in last week’s story', L.p, A.next === 'let')}</div>`,
    acts: A.next ? [{ id: 'sd-next', t: 'Next', go: () => A.next === 'change' ? change(i) : onward(i) }] : [],
    wire: () => choose(async v => { A.next = v; if (v !== 'change') delete A.to; keep(); await sleep(300); if (!live(id)) return; v === 'change' ? change(i) : onward(i); }) });
}
function change(i) {
  const L = LAST[i], A = ans(i), take = () => { A.to = $('#sd-to').value.trim(); if (!A.to || A.to === L.text) { delete A.to; A.next = 'carry'; } else A.next = 'change'; keep(); };
  step({ name: 'change:' + i, ctx: pair(L.p), p: L.p, at: 'l' + i, q: 'How should it read this week?', sub: ASK[L.p], back: () => then(i),
    body: fieldHTML('sd-to', 'This week’s version', A.to || L.text),
    acts: [{ id: 'sd-next', t: 'Next', go: () => { stopSpeaking(); take(); onward(i); } }], wire: () => { wireFields(sheet); $('#sd-to').addEventListener('change', take); } });
}
/** On from one of last week's three: the next one, or this week. An answer here changes what is offered, so any earlier offer is dropped. */
function onward(i) { guess = null; guess0 = ''; pending = null; save({ draft: null }); if (i + 1 < LAST.length) return lookBack(i + 1); ask(); capacity(); }

/** How much there is to give. It shapes the suggestion: a light week is offered two, not three. */
async function capacity() {
  const id = run; hide(); look(null); await sleep(700); if (!live(id)) return;
  const W = st().week(D()).sunday || {};
  step({ name: 'cap', ctx: 'This week', at: 'cap', q: 'How much is there to give?', sub: 'An honest guess. It can change by Wednesday.',
    body: `<div class="sd-opts" role="radiogroup" aria-labelledby="sd-q">${opt('more', CAP.more, 'Room for all three', null, W.capacity === 'more')}${opt('usual', CAP.usual, 'The usual three', null, W.capacity === 'usual')}${opt('low', CAP.low, 'An anchor and one more', null, W.capacity === 'low')}</div>`,
    acts: [{ id: 'sd-next', t: W.capacity ? 'Next' : 'Skip', cls: W.capacity ? 'main' : 'ghost', go: noteStep }],
    wire: () => choose(async v => { save({ capacity: v }); if (guess) { room(v); save({ draft: guess }); } await sleep(300); if (live(id)) noteStep(); }) });
}
/** Her own words about the week ahead, with room to say them. They show with the week in the Week view. */
function noteStep() {
  const W = st().week(D()).sunday || {}, take = () => save({ capNote: $('#sd-cap').value.trim() });
  step({ name: 'note', ctx: 'This week', at: 'cap', q: 'What kind of week is it?', sub: 'Say why, if it helps. You’ll see it beside your week.', back: capacity,
    body: fieldHTML('sd-cap', 'What is taking the room, or making some', W.capNote || '', 'tall'),
    acts: [{ id: 'sd-next', t: 'Next', go: () => { stopSpeaking(); take(); toWeek(); } }],
    wire: () => { wireFields(sheet); skips('#sd-next', () => $('#sd-cap').value.trim()); $('#sd-cap').addEventListener('change', take); } });
}

function sparkle(k) {
  if (RM()) return; const v = V(), f = v.fpos(k);
  for (let n = 0; n < 26; n++) {
    const a = Math.random() * Math.PI * 2, d = (.02 + Math.random() * .09) * v.L.cs, p = [f[0] + Math.cos(a) * d, f[1] + Math.sin(a) * d];
    const e = document.createElement('i'); e.className = 'sd-mote sd-pin'; e.style.setProperty('--h', ['#cfe9dd', '#e4faf0', '#b8dcc4', '#a8cce4'][n % 4]);
    layer.appendChild(e); const o = pin(e, p);
    e.animate([{ opacity: 0, scale: .4, translate: '0 0' }, { opacity: 1, scale: 1, offset: .25 }, { opacity: 0, scale: .6, translate: `${(Math.random() - .5) * 30}px ${-40 - Math.random() * 50}px` }], { duration: 1800 + Math.random() * 1200, delay: Math.random() * 900, easing: 'ease-out', fill: 'forwards' })
      .onfinish = () => { e.remove(); const x = pinned.indexOf(o); if (x >= 0) pinned.splice(x, 1); };
  }
}

// ---------- this week ----------
/** Work out the suggestion. Rules from the store; an outside suggester (extra, set by init) is tried first when
    there is one, and the rules stand in for it on any error, a wrong shape, or after 40 seconds. */
function ask(again) {
  if (pending && !again) return pending;
  const rules = () => ({ g: tidy(suggestWeek(st(), D(), LAST, R.last)), from: 'rules' });
  pending = (async () => {
    if (!extra) return rules();
    try {
      const g = await Promise.race([extra({ last: LAST, answers: R.last, date: D(), again: !!again }), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 40000))]);
      if (valid(g)) return { g: tidy(g), from: 'ai' };
    } catch (_) { }
    return { ...rules(), fell: true };
  })();
  return pending;
}
async function toWeek(at) {
  const id = run; if (document.body.classList.contains('sd-zoom')) { hide(); look(null); await sleep(900); if (!live(id)) return; }
  if (!guess) {
    const p = ask(); let done = false; p.then(() => done = true); await sleep(50); if (!live(id)) return;
    if (!done) step({ name: 'week', ctx: 'This week', at: 'a', q: 'Reading the pool.', sub: 'Last week, and the Sundays before it.', body: '<div class="sd-think" aria-hidden="true"><i></i><i></i><i></i></div>' });
    const r = await p; if (!live(id)) return;
    guess = r.g; from = r.from; room((st().week(D()).sunday || {}).capacity); guess0 = JSON.stringify(guess); save({ draft: guess, from });
  }
  if (!guess0) guess0 = JSON.stringify(guess);
  ({ small: smallest, rest: resting, head: headline, list }[at] || (at === 'p0' || at === 'p1' ? () => pick(+at[1]) : () => pick('a')))();
}
/** Size the offer to the week: one more on a light week, two otherwise. What she already wrote stays as she wrote it. */
function room(cap) {
  const g = guess, held = () => [g.anchor.pillar, ...g.pulls.map(p => p.pillar)];
  while (g.pulls.length < 2) { const k = [...suggestWeek(st(), D(), LAST, R.last).pulls.map(p => p.pillar), ...KEYS].find(x => !held().includes(x)); g.pulls.push({ pillar: k, text: freshFor(st(), D(), k).text, off: true }); }
  if (cap === 'low') g.pulls[1].off = true; else if (cap) delete g.pulls[1].off;
}
const pulls = () => guess ? guess.pulls.filter((p, i) => i === 0 || !p.off || roomy()) : [{}, {}];
const roomy = () => (st().week(D()).sunday || {}).capacity !== 'low';
const keepWeek = () => save({ draft: guess, from });
/** The pillar's own weekly rhythm, as a reminder. It goes on whether or not it is one of the three. */
function rhythmLine(k) { const w = st().plan(k, D()).weekly[0]; return w ? `Its rhythm goes on either way: ${w.t.toLowerCase()}${w.n ? ', ' + (NUMW[w.n] || w.n + ' times') + ' a week' : ''}.` : ''; }
let fromList = false;   // she came from the finished list to change one line, so Next and Back go there
/** One priority: whose it is, and what it is. n is 'a' for the anchor, or 0 and 1 for the two pulled along. */
function pick(n) {
  const g = guess, lead = n === 'a', x = lead ? g.anchor : g.pulls[n], k = x.pillar, last = !lead && (n === 1 || !roomy()), rh = rhythmLine(k);
  const take = () => { const was = x.text; x.text = $('#sd-a').value.trim() || was; if (lead && g.headline === dot(was)) g.headline = dot(x.text); keepWeek(); };   // the line at the top follows the anchor until she writes her own
  const next = () => { fromList && !lead ? list() : lead ? smallest() : last ? list() : pick(n + 1); };
  step({ name: 'week:' + (lead ? 'a' : 'p' + n), ctx: lead ? 'This week’s anchor' : `This week, No. ${n + 2}`, at: lead ? 'a' : 'p' + n,
    q: lead ? 'What\'s the one big move?' : n ? 'And a third?' : 'What else is worth moving?', sub: lead ? whyLine(g) : !roomy() ? 'A light week, so this is the last one.' : n ? 'The last one. Leave it out if two is plenty.' : 'Something smaller, pulled along by the anchor.',
    back: () => { take(); fromList ? list() : lead ? noteStep() : n ? pick(n - 1) : smallest(); },
    body: `<div class="sd-six" role="radiogroup" aria-label="Which part of the pool">${KEYS.map(c => `<button type="button" role="radio" data-k="${c}" data-p="${c}" aria-checked="${c === k}" aria-label="${pair(c)}" title="${pair(c)}">${mark(c)}</button>`).join('')}</div>
      <div data-p="${k}"><p class="sd-who">${pair(k)}</p><p class="sd-lab">${esc(ASK[k])}</p>${fieldHTML('sd-a', lead ? 'The one move' : 'One more thing', x.text)}${rh ? `<p class="sd-note">${esc(rh)}</p>` : ''}</div>`,
    acts: [...(lead ? from === 'ai' ? [{ id: 'sd-again', t: 'Suggest another', cls: 'ghost', go: () => { guess = null; guess0 = ''; save({ draft: null }); ask(true); toWeek(); } }] : [] : [{ id: 'sd-off', t: 'Leave it out', cls: 'ghost', go: () => { stopSpeaking(); take(); x.off = true; keepWeek(); next(); } }]),
      { id: 'sd-next', t: 'Next', go: () => { stopSpeaking(); take(); delete x.off; keepWeek(); next(); } }],
    wire: () => {
      wireFields(sheet); $('#sd-a').addEventListener('change', () => on && take());
      sheet.querySelectorAll('.sd-six button').forEach(b => b.onclick = () => {
        const c = b.dataset.k; if (c === k) return; take();
        const all = [g.anchor, ...g.pulls], o = all.find(y => y !== x && y.pillar === c), mine = x.text;
        if (o) { [x.pillar, x.text, o.pillar, o.text] = [c, o.text, k, mine]; }   // already one of the three: the two trade places, words and all
        else { x.pillar = c; if (mine === freshFor(st(), D(), k).text || offered(mine)) x.text = freshFor(st(), D(), c).text; }   // a line she wrote stays; an offered one is swapped for one that fits
        if (lead || o === g.anchor) { const f = freshFor(st(), D(), g.anchor.pillar); g.anchor.smallest = f.text === g.anchor.text ? f.smallest : ''; g.anchor.why = ''; g.headline = dot(g.anchor.text); }
        keepWeek(); pick(n); const f = sheet.querySelector(`.sd-six [data-k="${c}"]`); f && f.focus({ preventScroll: true });
      });
    } });
}
const whyLine = g => g.anchor.why || 'The thing that would make the week count.';
const offered = t => { try { const g = JSON.parse(guess0); return [g.anchor, ...g.pulls].some(p => p.text === t); } catch (_) { return false; } };
function smallest() {
  const a = guess.anchor, take = () => { a.smallest = $('#sd-as').value.trim(); keepWeek(); };
  step({ name: 'week:small', ctx: 'This week’s anchor', at: 'a', q: 'What\'s the smallest version?', sub: 'For a day with little to give. It still counts.', back: () => { take(); pick('a'); },
    body: `<div data-p="${a.pillar}"><p class="sd-who">${pair(a.pillar)}</p><p class="sd-lab">${esc(dot(a.text))}</p>${fieldHTML('sd-as', 'Just the first five minutes of it', a.smallest || '')}</div>`,
    acts: [{ id: 'sd-next', t: 'Next', go: () => { stopSpeaking(); take(); fromList ? list() : pick(0); } }],
    wire: () => { wireFields(sheet); skips('#sd-next', () => $('#sd-as').value.trim()); $('#sd-as').addEventListener('change', () => on && take()); } });
}
const rowsHTML = (g, tap) => [g.anchor, ...g.pulls].map((p, i) => p.off ? '' : `<li data-p="${p.pillar}">${tap ? `<button type="button" class="td-go" data-go="${i ? 'p' + (i - 1) : 'a'}">` : '<span class="td-go">'}<span class="td-no" aria-hidden="true">${i ? 1 + g.pulls.slice(0, i).filter(q => !q.off).length : 1}</span><span class="td-tx"><b>${esc(p.text)}</b><small>${pair(p.pillar)}${i ? '' : ', the anchor'}</small></span>${tap ? CHEV + '</button>' : '</span>'}</li>`).join('');
const CHEV = '<svg class="sd-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg>';
/** The whole week on one page, to read once and drop. Every line opens its own step. */
function list() {
  fromList = false; const g = guess, held = [g.anchor, ...g.pulls].filter(p => !p.off).map(p => p.pillar), spare = g.pulls.findIndex(p => p.off); R.rest = (R.rest || []).filter(k => !held.includes(k));
  const line = (go, t, s, no = '') => `<li><button type="button" class="td-go" data-go="${go}">${no}<span class="td-tx"><b>${t}</b><small>${esc(s)}</small></span>${CHEV}</button></li>`;
  step({ name: 'week:list', ctx: 'This week', at: 'list', q: 'Here\'s your week.', sub: 'Tap a line to change it.', back: () => { const n = g.pulls.length - 1; g.pulls[n].off && n ? pick(0) : pick(n); },
    body: `<ol class="td-pri">${rowsHTML(g, true)}${spare >= 0 ? line('p' + spare, 'Add one more', 'Only if there’s room', '<span class="td-no" aria-hidden="true">+</span>') : ''}</ol>
      <ul class="td-pri sd-extra">${line('head', 'The line at the top all week', g.headline || dot(g.anchor.text))}${line('rest', 'Leaving out on purpose', R.rest.length ? R.rest.map(k => pair(k).split(' · ')[0]).join(', ') : 'Nothing yet')}</ul>`,
    acts: [{ id: 'sd-drop', t: 'Drop the anchor', icon: ANCHOR_ICON, go: () => { if (!g.headline) g.headline = dot(g.anchor.text); drop(); } }],
    wire: () => sheet.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { fromList = true; toWeek(b.dataset.go); }) });
}
function headline() {
  const g = guess, take = () => { g.headline = $('#sd-head').value.trim(); keepWeek(); };
  step({ name: 'week:head', ctx: 'This week', at: 'list', q: 'How would you say it to yourself?', sub: 'It stays at the top of the pool all week.', back: () => { take(); list(); },
    body: fieldHTML('sd-head', dot(g.anchor.text), g.headline || ''), acts: [{ id: 'sd-next', t: 'Done', go: () => { stopSpeaking(); take(); list(); } }],
    wire: () => { wireFields(sheet); $('#sd-head').addEventListener('change', () => on && take()); } });
}
function resting() {
  const held = [guess.anchor, ...guess.pulls].filter(p => !p.off).map(p => p.pillar); R.rest = R.rest || [];
  step({ name: 'week:rest', ctx: 'This week', at: 'list', q: 'What are you leaving out on purpose?', sub: 'Nothing is asked of these this week.', back: list,
    body: `<div class="sd-opts" role="group" aria-labelledby="sd-q">${KEYS.filter(k => !held.includes(k)).map(k => `<button type="button" class="sd-opt" role="checkbox" data-rest="${k}" data-p="${k}" aria-checked="${R.rest.includes(k)}"><span class="sd-lead">${mark(k)}<b>${pair(k)}</b></span><i class="sd-ck"></i></button>`).join('')}</div>`,
    acts: [{ id: 'sd-next', t: 'Done', go: list }],
    wire: () => sheet.querySelectorAll('[data-rest]').forEach(c => c.onclick = () => { const k = c.dataset.rest, n = R.rest.indexOf(k); if (n < 0) R.rest.push(k); else R.rest.splice(n, 1); c.setAttribute('aria-checked', String(n < 0)); save({ rest: R.rest }); }) });
}

// ---------- the drop ----------
async function drop() {
  const all = guess, g = { ...all, pulls: all.pulls.filter(p => !p.off) }, k = g.anchor.pillar, id = run, held = [k, ...g.pulls.map(p => p.pillar)]; hide();
  const ok = st().dropWeek(D(), { priorities: [{ p: k, text: g.anchor.text, small: g.anchor.smallest }, ...g.pulls.map(p => ({ p: p.pillar, text: p.text }))], headline: g.headline,
    sunday: { last: R.last, rest: R.rest || [], moved: g.moved.filter(m => !held.includes(m.pillar)).map(m => ({ p: m.pillar, line: m.line })), took: JSON.stringify(all) === guess0 ? 'asis' : 'edited', from, step: null, draft: null } });
  if (!ok) return list();
  st().finish(D(), 'anchor');
  // the tide comes in first: last week is washed off and the pool is full, then the anchor goes down into it
  const day = D(); look(null); if (!RM()) { head('In comes the tide.', 'Last week washes out.'); await sleep(450); if (!live(id)) return sc().fill(day); }
  await sc().wave(); if (!live(id)) return;
  document.body.classList.add('sd-floats'); head('Down it goes.', `Beside the ${low(k)}.`);
  look(k); await sleep(1200); if (!live(id)) return;
  const rest = restPoint(k), still = RM();
  const box = document.createElement('div'); box.className = 'sd-anchor sd-pin' + (rest.wet ? ' wet' : ''); box.innerHTML = `<div class="sd-body">${ANCHOR_SVG}</div><i class="sd-shadow"></i>`;
  layer.appendChild(box); pin(box, rest.p, -37, -48);
  const body = box.querySelector('.sd-body'), sh = box.querySelector('.sd-shadow'), T = rest.wet ? 1900 : 900;
  if (rest.wet) setTimeout(() => ripples(rest.p, 2), still ? 0 : 180);
  body.animate([{ transform: 'translate(-70px,-90px) scale(2.3) rotate(-10deg)', filter: 'blur(0) brightness(1.05)', opacity: .2 }, { opacity: 1, offset: .15 },
    { transform: 'translate(0,0) scale(1) rotate(-24deg)', filter: rest.wet ? 'blur(.6px) brightness(.8) saturate(.75)' : 'blur(0) brightness(.95)', opacity: rest.wet ? .82 : 1 }],
    { duration: still ? 1 : T, easing: rest.wet ? 'cubic-bezier(.3,.05,.25,1)' : 'cubic-bezier(.55,0,.8,.4)', fill: 'forwards' });
  sh.animate([{ opacity: .05, transform: 'translate(80px,70px) scale(2.2)' }, { opacity: .45, transform: 'translate(0,0) scale(1)' }], { duration: still ? 1 : T, easing: 'cubic-bezier(.3,.05,.25,1)', fill: 'forwards' });
  await sleep(T); if (!live(id)) return;
  ripples(rest.p, rest.wet ? 3 : 1); sc().setLook(k, 'thriving'); sc().revive(k);
  // the line up to the float, and the paper tag tied to it
  const cs = V().L.cs, fl = document.createElement('button'); fl.type = 'button'; fl.className = 'sd-float sd-pin'; fl.dataset.p = k; fl.setAttribute('aria-expanded', 'false');
  fl.innerHTML = FLOAT_SVG(22, 0) + `<span class="sd-tag">${mark(k)}<span class="t"></span></span>`;
  fl.querySelector('.t').textContent = g.anchor.text;
  const fp = [rest.p[0] + .045 * cs, rest.p[1] - .05 * cs];
  const rope = document.createElementNS('http://www.w3.org/2000/svg', 'path'); rope.setAttribute('class', 'sd-rope'); svg.appendChild(rope);
  layer.appendChild(fl); pin(fl, fp, -25, -25); ropes.push({ el: rope, a: rest.p, b: fp });
  fl.animate([{ opacity: 0, translate: '0 -20px' }, { opacity: 1, translate: '0 0' }], { duration: still ? 1 : 700, easing: 'ease-out' });
  await sleep(1100); if (!live(id)) return;
  g.pulls.forEach((p, i) => {
    const v = V(), f = v.fpos(p.pillar), q = [f[0] + (i ? -.06 : .06) * v.L.cs, f[1] - .055 * v.L.cs];
    const e = document.createElement('button'); e.type = 'button'; e.className = 'sd-float small sd-pin'; e.dataset.p = p.pillar; e.setAttribute('aria-expanded', 'false');
    e.innerHTML = FLOAT_SVG(i ? 11 : 13, i + 1) + `<span class="sd-tag small">${mark(p.pillar)}<span class="t"></span></span>`;
    e.querySelector('.t').textContent = p.text; layer.appendChild(e); pin(e, q, i ? -13 : -15, i ? -13 : -15);
  });
  look(null); await sleep(1100); if (!live(id)) return;
  step({ ctx: DAYS[D().getDay()], at: null, q: 'The week has its anchor.', sub: 'Wednesday, check the line.', body: `<ol class="td-pri">${rowsHTML(g)}</ol>`,
    acts: [{ id: 'sd-again2', t: 'Replay Sunday', cls: 'ghost', go: () => openSunday(true) }, { id: 'sd-done', t: 'Done', go: () => closeSunday() }] });
}

/** Leave the scene. What she answered stays on the week; the pool gets its camera, looks and headline back. */
export function closeSunday() {
  if (!on) return; on = false; run++; stopSpeaking(); hide(); clearPool(); cancelAnimationFrame(raf);
  toast.classList.remove('on'); document.body.classList.remove('sd-on', 'sd-zoom', 'sd-floats', 'sd-up'); fit(); rise(0);
  const h = document.querySelector('.rockhead h2'); h && h.classList.remove('sd-in');
  sc().end();
  const b = document.querySelector('#chrome .fab'); b && b.focus({ preventScroll: true });
}
/** Where the sheet sits while the pool is at the surface, so the pool can step aside and keep every creature in view.
    Wide screens only: on phones the title zone asks the question above the pool, so the pool stays where it is. */
export const sundayRect = () => on && sheet && !phone() && !document.body.classList.contains('sd-zoom') && !sheet.classList.contains('sd-down') ? sheet.getBoundingClientRect() : null;

/** a: { store, clock, scene, suggest? }. suggest({ last, answers, date, again }) may return a suggestion from outside. */
export function initSunday(a) {
  api = a; extra = a.suggest || null;
  layer = document.createElement('div'); layer.id = 'sd-layer'; layer.innerHTML = '<svg id="sd-svg" aria-hidden="true"></svg>'; document.body.appendChild(layer); svg = layer.querySelector('svg');
  sheet = document.createElement('section'); sheet.id = 'sd-sheet'; sheet.className = 'sd-down'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-labelledby', 'sd-q'); scroller = document.createElement('div'); scroller.id = 'sd-scroll'; scroller.appendChild(sheet); document.body.appendChild(scroller); scroller.addEventListener('scroll', () => on && rise(), { passive: true });
  // the headline changes height with the window and the layout swap, so follow the headline itself
  const watch = () => { const h = document.querySelector('.rockhead h2'); if (h && h !== watch.h && window.ResizeObserver) { watch.o && watch.o.disconnect(); watch.h = h; (watch.o = new ResizeObserver(() => on && place())).observe(h); } };
  addEventListener('resize', () => { if (!on) return; place(); requestAnimationFrame(() => { watch(); place(); }); });
  initSunday.watch = watch;
  sheet.addEventListener('input', reveal); sheet.addEventListener('focusin', reveal);
  toast = document.createElement('p'); toast.id = 'sd-toast'; toast.setAttribute('role', 'status'); document.body.appendChild(toast);
  // on phones the scroller takes every touch, so a swipe that starts beside the sheet scrolls it too; a tap on a float behind it is passed on
  scroller.addEventListener('click', e => { if (e.target === scroller) for (const f of layer.querySelectorAll('.sd-float')) { const r = f.getBoundingClientRect(); if (e.clientX > r.left - 8 && e.clientX < r.right + 8 && e.clientY > r.top - 8 && e.clientY < r.bottom + 8) { f.click(); break; } } });
  layer.addEventListener('click', e => { const f = e.target.closest('.sd-float'); if (f) { f.classList.toggle('open'); f.setAttribute('aria-expanded', String(f.classList.contains('open'))); } });
  addEventListener('keydown', e => { if (on && e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); e.stopImmediatePropagation(); closeSunday(); } }, true);
  a.clock.on((c, tick) => { if (on && !(tick && (dayOn === c.date.toDateString() || rituals(c.date).anchor))) closeSunday(); });   // the moment changed under it (the dial, or back to now)
}
