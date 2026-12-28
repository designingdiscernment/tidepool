// Drop the anchor: the Sunday scene, played on the pool itself (docs/sunday-scene.md).
// One question at a time. The camera visits each of last week's three priorities and the creature answers
// (water draws away, flows back in, or it dances). Then next week's three are offered, ready to rewrite,
// and the anchor drops into the pool beside its creature.
// Everything it shows comes from the store; everything she answers is saved on the week as she goes, so it can
// be left at any step and picked up. The pool is only borrowed: api.scene moves the camera and overrides looks
// and the headline, and gives them all back when the scene closes.
import { mark, pair } from './marks.js';
import { suggestWeek, valid, tidy } from './suggest.js';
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

function where(at) {
  const it = [...LAST.map((l, i) => ({ k: l.p, label: `No. ${l.rank}`, i })), { k: null, label: 'This week', i: LAST.length }];
  return `<ol class="sd-where" aria-label="Where you are">${it.map(x => `<li class="${x.i < at ? 'done' : x.i === at ? 'now' : ''}" ${x.k ? `data-p="${x.k}"` : ''} ${x.i === at ? 'aria-current="step"' : ''}>${x.k ? '<i></i>' : ANCHOR_ICON.replace('width="13" height="17"', 'width="12" height="15"')}<span>${x.label}</span></li>`).join('')}</ol>`;
}
/** One step: a question (the headline), a line of context, the answers. name is where to pick up from. */
function step({ name, ctx, at, q, sub, note = '', body = '', wire }) {
  if (name) save({ step: name });
  head(q, sub);
  sheet.innerHTML = `<div class="sd-card sd-headtile"><div class="sd-top"><p class="sd-ctx">${esc(ctx)}</p>${at == null ? '' : where(at)}<button type="button" class="sd-x" aria-label="Leave for now. It keeps your place." title="Leave for now"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <h2 class="sd-q" id="sd-q">${esc(q)}</h2><p class="sd-qs">${esc(sub)}</p>${note ? `<p class="sd-note0">${esc(note)}</p>` : ''}</div>${body}`;
  sheet.onchange = null; toast.classList.remove('on'); sheet.classList.remove('sd-down'); rise(0); sheet.querySelector('.sd-x').onclick = () => closeSunday();
  wire && wire();
  const h = sheet.querySelector('#sd-q'); h.tabIndex = -1; h.focus({ preventScroll: true });
}
function hide() { stopSpeaking(); sheet.classList.add('sd-down'); rise(0); }
const opt = (v, t, s, k, sel) => `<button type="button" class="sd-opt" role="radio" aria-checked="${!!sel}" data-v="${v}" ${k ? `data-p="${k}"` : ''}><span><b>${t}</b>${s ? `<small>${esc(s)}</small>` : ''}</span><i class="sd-ck"></i></button>`;
function choose(cb) { const all = sheet.querySelectorAll('.sd-opt'); all.forEach(b => b.onclick = () => { all.forEach(x => x.setAttribute('aria-checked', String(x === b))); cb(b.dataset.v, b); }); }
const $ = s => sheet.querySelector(s);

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
  hide(); clearPool(); pending = null; guess = null; document.body.classList.remove('sd-floats');
  LAST = st().lastAnchors(D()).filter(l => l.p).slice(0, 3);
  const W = st().week(D()), kept = W.sunday || {};
  if (replay) { R = { last: [] }; save({ step: 'open', last: [], draft: null, rest: [], capacity: '', capNote: '' }); }
  else R = { last: Array.isArray(kept.last) ? kept.last.slice(0, LAST.length) : [] };
  LAST.forEach((l, i) => { const a = R.last[i]; if (a && a.result && a.p === l.p) sc().setLook(l.p, shown(a.result)); });
  R.rest = !replay && Array.isArray(kept.rest) ? kept.rest.filter(k => KEYS.includes(k)) : [];
  if (!replay && okDraft(kept.draft)) { guess = tidy(kept.draft); from = kept.from || 'rules'; }
  look(null); await sleep(400); if (!live(id)) return;
  go(replay ? 'open' : kept.step || 'open');
}
function go(name) {
  const [what, n] = String(name).split(':'), i = +n || 0;
  if (what === 'look' && LAST[i]) return lookBack(i);
  if (what === 'drift' && LAST[i]) return lookBack(i, 'drift');
  if (what === 'then' && LAST[i]) return lookBack(i, 'then');
  if (what === 'cap') return capacity();
  if (what === 'week') return toWeek();
  opener();
}
function opener() {
  const sun = D().getDay() === 0;
  step({ name: 'open', ctx: sun ? 'Drop the anchor · Sunday' : 'Drop the anchor', at: LAST.length ? -1 : null, q: sun ? 'Sunday.' : DAYS[D().getDay()] + '.', sub: 'Time to drop the anchor.',
    note: LAST.length ? `First, a quick look back: your anchor${LAST.length > 1 ? ` and the ${LAST.length === 2 ? 'one' : 'two'} you pulled along` : ''}. Then this week.` : st().everAnchored() ? 'Last week had no anchor, so this starts with the week ahead.' : 'Your first one. Pick one thing that would make the week count, and two smaller ones to go with it.',
    body: '<div class="sd-foot"><button type="button" class="sd-btn main" id="sd-go">Start</button></div>', wire: () => $('#sd-go').onclick = () => LAST.length ? lookBack(0) : capacity() });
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
  const was = R.last[i] && R.last[i].result, pre = was || (L.done ? 'done' : null);
  step({ name: 'look:' + i, ctx: `Last week · ${pair(L.p)}`, at: i, q: dot(L.text), sub: `No. ${L.rank}${L.rank === 1 ? ', your anchor' : ''}. Did it happen?`, note: context(L),
    body: `<div class="sd-opts" role="radiogroup" aria-labelledby="sd-q">${opt('done', 'Done', 'It happened', L.p, pre === 'done')}${opt('partly', 'Partly', 'Some of it', L.p, pre === 'partly' || pre === 'not')}${opt('later', 'Set down on purpose', 'I chose to wait on it', L.p, pre === 'later')}${opt('gone', 'No longer relevant', 'The reason changed', L.p, pre === 'gone')}</div>
      ${pre ? '<div class="sd-foot"><button type="button" class="sd-btn main" id="sd-next">Next</button></div>' : ''}`,
    wire: () => { choose(v => react(i, v)); const n = $('#sd-next'); if (n) n.onclick = () => react(i, pre); } });
}
async function react(i, v) {
  const L = LAST[i], id = run, A = ans(i), start = sc().real(L.p), dry = start === 'dormant' || start === 'resting';
  A.result = v; if (v === 'done') { delete A.why; delete A.words; delete A.next; } if (v === 'gone') { delete A.why; delete A.words; A.next = 'let'; } if (v === 'later') { delete A.why; delete A.words; }
  keep();
  if ((v === 'done' || v === 'gone') && i === LAST.length - 1) ask();   // the last answer: start working out the week now, while the creature answers
  await sleep(250); hide(); await sleep(300); if (!live(id)) return;
  if (v === 'done') {
    st().doneLast(D(), L.i);
    if (dry) { st().tend(L.p, D()); sc().setLook(L.p, 'thriving'); ripples(V().fpos(L.p), 4); sparkle(L.p); say("The water's back.", `The ${low(L.p)} ${BACK[L.p]}.`); }
    else { sc().setLook(L.p, 'thriving'); await sleep(200); if (!live(id)) return; RM() ? st().tend(L.p, D()) : L.p === 'voice' ? V().dance() : V().tapTend(L.p); say('Kept up all week.', `The ${low(L.p)} is showing off a little.`); }
  } else if (v === 'later' || v === 'gone') say(v === 'later' ? 'Set down on purpose.' : 'Let go.', `The ${low(L.p)} is fine. Nothing owed.`);   // a choice, not a slip: the pool does not react
  else { sc().setLook(L.p, shown(v)); say('Some of it.', `The water has pulled back from the ${low(L.p)}.`); }
  await sleep(v === 'later' || v === 'gone' ? 1600 : 2900); if (!live(id)) return;
  if (v === 'done' || v === 'gone') return i + 1 < LAST.length ? lookBack(i + 1) : capacity();
  v === 'later' ? then(i) : drift(i);
}
function drift(i) {
  const L = LAST[i], A = ans(i);
  step({ name: 'drift:' + i, ctx: `Check the line · ${pair(L.p)}`, at: i, q: 'What got in the way?', sub: 'No wrong answer. It helps next week fit.',
    body: `<div class="sd-opts" role="radiogroup" aria-labelledby="sd-q">${opt('avoided', 'I avoided it', 'It felt hard to start', L.p, A.why === 'avoided')}${opt('big', 'The plan was too big', "It didn't fit the week", L.p, A.why === 'big')}${opt('other', 'Something else came first', 'For a good reason, or not', L.p, A.why === 'other')}${opt('gone', 'It stopped mattering', 'The reason changed', L.p, A.why === 'gone')}</div>
      <div class="sd-card"><p class="sd-lab">Or say it your way</p>${fieldHTML('sd-why', 'What happened, in your words', A.words || '')}</div>
      <div class="sd-foot"><button type="button" class="sd-btn ghost" id="sd-skip">Skip</button><button type="button" class="sd-btn main" id="sd-next">Next</button></div>`,
    wire: () => {
      choose(v => { A.why = v; keep(); }); wireFields(sheet);
      const words = () => { const w = $('#sd-why').value.trim(); if (w) A.words = w; else delete A.words; keep(); };
      $('#sd-why').addEventListener('change', words);
      $('#sd-next').onclick = () => { stopSpeaking(); words(); then(i); };
      $('#sd-skip').onclick = () => then(i);
    } });
}
function then(i) {
  const L = LAST[i], A = ans(i), id = run;
  step({ name: 'then:' + i, ctx: `Check the line · ${pair(L.p)}`, at: i, q: 'What should happen to it?', sub: dot(L.text),
    body: `<div class="sd-opts" role="radiogroup" aria-labelledby="sd-q">${opt('carry', 'Carry it over', 'Same thing, this week', L.p, A.next === 'carry')}${opt('shrink', 'Shrink it', L.hasSmall ? `Just: ${L.small.replace(/[.!]+$/, '').toLowerCase()}` : 'A smaller piece of it', L.p, A.next === 'shrink')}${opt('let', 'Let it go', 'Close it, no guilt', L.p, A.next === 'let')}</div>`,
    wire: () => choose(async v => { A.next = v; keep(); const end = i === LAST.length - 1; if (end) { pending = null; ask(); } await sleep(300); if (!live(id)) return; end ? capacity() : lookBack(i + 1); }) });
}

/** How much there is to give. It shapes the suggestion: a light week is offered two, not three. */
async function capacity() {
  const id = run; hide(); look(null); await sleep(RM() ? 0 : 700); if (!live(id)) return;
  const W = st().week(D()).sunday || {};
  step({ name: 'cap', ctx: 'This week', at: LAST.length, q: 'How much is there to give this week?', sub: 'An honest guess. It can change by Wednesday.',
    body: `<div class="sd-opts" role="radiogroup" aria-labelledby="sd-q">${opt('more', CAP.more, 'Room for all three', null, W.capacity === 'more')}${opt('usual', CAP.usual, 'The usual three', null, W.capacity === 'usual')}${opt('low', CAP.low, 'An anchor and one more', null, W.capacity === 'low')}</div>
      <div class="sd-card"><p class="sd-lab">A note, if it helps</p>${fieldHTML('sd-cap', 'What is taking the room this week', W.capNote || '')}</div>
      <div class="sd-foot"><button type="button" class="sd-btn ghost" id="sd-skip">Skip</button><button type="button" class="sd-btn main" id="sd-next">Next</button></div>`,
    wire: () => {
      let was = W.capacity || '';
      choose(v => { save({ capacity: v }); if (v !== was && guess) { guess = null; guess0 = ''; save({ draft: null }); } was = v; }); wireFields(sheet);
      const note = () => save({ capNote: $('#sd-cap').value.trim() });
      $('#sd-cap').addEventListener('change', note);
      $('#sd-next').onclick = () => { stopSpeaking(); note(); toWeek(); };
      $('#sd-skip').onclick = () => toWeek();
    } });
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
async function toWeek() {
  const id = run; hide(); look(null); await sleep(900); if (!live(id)) return;
  if (guess) return offer();
  const p = ask(); let done = false; p.then(() => done = true); await sleep(50); if (!live(id)) return;
  if (!done) step({ name: 'week', ctx: 'This week', at: LAST.length, q: 'Reading the pool.', sub: 'Last week, and the Sundays before it.', body: '<div class="sd-card"><div class="sd-think" aria-hidden="true"><i></i><i></i><i></i></div></div>' });
  const r = await p; if (!live(id)) return;
  guess = r.g; from = r.from; if ((st().week(D()).sunday || {}).capacity === 'low') guess.pulls = guess.pulls.slice(0, 1);
  guess0 = JSON.stringify(guess); save({ draft: guess, from }); offer(r.fell);
}
/** The pillar's own weekly rhythm, as a reminder beside the question. The rhythm goes on whether or not it is one of the three. */
function rhythmLine(k) { const w = st().plan(k, D()).weekly[0]; return w ? `<span class="sd-rhy">Its rhythm: ${esc(w.t.toLowerCase())}${w.n ? ', ' + (NUMW[w.n] || w.n + ' times') + ' a week' : ''}.</span>` : ''; }
/** A row she can rewrite in place: the creature mark swaps the pillar, the text is a growing field. */
const row = (cls, k, label, id, val, ph, more = '') => `<div class="sd-row ${cls}" data-p="${k}"><div class="sd-rh"><span class="sd-no">${label}</span><button type="button" class="sd-pk" data-for="${id}" aria-label="${esc(NAMES[k])}. Change creature" aria-expanded="false">${mark(k)}<span class="sd-nm">${pair(k)}</span><svg class="sd-car" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3.5l3 3 3-3"/></svg></button></div>
  <p class="sd-sub sd-ask">${esc(ASK[k])}${rhythmLine(k)}</p>${fieldHTML(id, ph, val, cls === 'sd-one' ? 'big' : '')}${more}</div>`;
function offer(fell) {
  const g = guess, a = g.anchor; if (!guess0) guess0 = JSON.stringify(g);
  const moved = g.moved.map((m, i) => `<li data-p="${m.pillar}">${mark(m.pillar)}${fieldHTML('sd-m' + i, 'What moved', m.line)}</li>`).join('');
  const cap = (st().week(D()).sunday || {}).capacity, held = [a.pillar, ...g.pulls.map(p => p.pillar)]; R.rest = (R.rest || []).filter(k => !held.includes(k));
  step({ name: 'week', ctx: `This week · ${from === 'ai' ? 'Claude read the pool' : 'a starting point'}`, at: LAST.length, q: "Here's what I'd anchor.", sub: 'Take it, or rewrite any line.', note: (cap === 'low' ? 'A light week, so two instead of three. ' : '') + (a.why || ''),
    body: `<div class="sd-card"><p class="sd-lab">Your ${['one', 'two', 'three'][g.pulls.length] || 'three'} for the week</p>
    <div class="sd-rank">${row('sd-one', a.pillar, 'No. 1, the anchor', 'sd-a', a.text, 'The one move', `<p class="sd-sub">Smallest version, for a small day</p>${fieldHTML('sd-as', 'Smallest version', a.smallest || '')}`)}
      ${g.pulls.map((p, i) => row('sd-two', p.pillar, `No. ${i + 2}`, 'sd-p' + i, p.text, 'Another priority')).join('')}
      <div class="sd-chips" hidden role="group" aria-label="Choose a creature">${KEYS.map(k => `<button type="button" class="sd-chip" data-k="${k}" data-p="${k}">${mark(k)}${pair(k)}</button>`).join('')}</div></div></div>
    <div class="sd-card"><p class="sd-lab">The headline all week, in your words</p>${fieldHTML('sd-head', 'How you’d say it to yourself', g.headline || '')}</div>
    <div class="sd-card"><p class="sd-lab" id="sd-restl">What are you leaving out on purpose?</p><p class="sd-sub">Resting or just kept going. Nothing is asked of these this week.</p>
      <div class="sd-chips sd-rest" role="group" aria-labelledby="sd-restl">${KEYS.filter(k => !held.includes(k)).map(k => `<button type="button" class="sd-chip" data-rest="${k}" data-p="${k}" aria-pressed="${R.rest.includes(k)}">${mark(k)}${pair(k)}</button>`).join('')}</div></div>
    ${moved ? `<div class="sd-card"><p class="sd-lab">Also moved this week</p><ul class="sd-moved">${moved}</ul></div>` : ''}
    ${fell ? '<div class="sd-card"><p class="sd-note">Claude didn’t answer in time, so this is a starting point from the pool itself.</p></div>' : ''}
    <div class="sd-foot"><button type="button" class="sd-btn ghost" id="sd-again" ${from === 'ai' ? '' : 'hidden'}>Suggest another</button><button type="button" class="sd-btn main" id="sd-drop">${ANCHOR_ICON}Drop the anchor</button></div>`,
    wire: () => {
      const val = (id, d) => { const t = $('#' + id); return t ? t.value.trim() || d : d; };
      const read = () => { a.text = val('sd-a', a.text); a.smallest = val('sd-as', ''); g.pulls.forEach((p, i) => p.text = val('sd-p' + i, p.text)); g.moved = g.moved.map((m, i) => ({ ...m, line: val('sd-m' + i, '') })).filter(m => m.line); g.headline = val('sd-head', ''); save({ draft: g, from }); };
      wireFields(sheet); sheet.onchange = () => { if (on) read(); };
      const chips = $('.sd-chips'); let open = null;
      const pillarOf = id => id === 'sd-a' ? a.pillar : g.pulls[+id.slice(4)].pillar;
      const setP = (id, k) => { if (id === 'sd-a') a.pillar = k; else g.pulls[+id.slice(4)].pillar = k; };
      sheet.querySelectorAll('.sd-pk').forEach(b => b.onclick = () => {
        const id = b.dataset.for; if (open === id) { chips.hidden = true; open = null; b.setAttribute('aria-expanded', 'false'); return; }
        open = id; b.closest('.sd-one,.sd-two').after(chips); chips.hidden = false; sheet.querySelectorAll('.sd-pk').forEach(x => x.setAttribute('aria-expanded', String(x === b)));
        chips.querySelectorAll('.sd-chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.k === pillarOf(id))));
      });
      sheet.querySelectorAll('.sd-rest .sd-chip').forEach(c => c.onclick = () => { const k = c.dataset.rest, n = R.rest.indexOf(k); if (n < 0) R.rest.push(k); else R.rest.splice(n, 1); c.setAttribute('aria-pressed', String(n < 0)); save({ rest: R.rest }); });
      chips.querySelectorAll('.sd-chip').forEach(c => c.onclick = () => {
        if (!open) return; const k = c.dataset.k, was = pillarOf(open), other = ['sd-a', ...g.pulls.map((_, n) => 'sd-p' + n)].find(x => x !== open && pillarOf(x) === k);
        read(); setP(open, k); if (other) setP(other, was);   // a creature holds one priority: swap if it already has one
        save({ draft: g, from }); offer(fell);
      });
      $('#sd-again').onclick = () => { guess = null; guess0 = ''; save({ draft: null }); ask(true); toWeek(); };
      $('#sd-drop').onclick = () => { stopSpeaking(); read(); if (!g.headline) g.headline = dot(a.text); drop(); };
    } });
}

// ---------- the drop ----------
async function drop() {
  const g = guess, k = g.anchor.pillar, id = run; hide();
  const ok = st().dropWeek(D(), { priorities: [{ p: k, text: g.anchor.text, small: g.anchor.smallest }, ...g.pulls.map(p => ({ p: p.pillar, text: p.text }))], headline: g.headline,
    sunday: { last: R.last, rest: R.rest || [], moved: g.moved.map(m => ({ p: m.pillar, line: m.line })), took: JSON.stringify(g) === guess0 ? 'asis' : 'edited', from, step: null, draft: null } });
  if (!ok) return offer();
  st().finish(D(), 'anchor');
  // the tide comes in first: last week is washed off and the pool is full, then the anchor goes down into it
  const day = D(); look(null); if (!RM()) { head('In comes the tide.', 'Last week washes out.'); await sleep(450); if (!live(id)) return sc().fill(day); }
  await sc().wave(); if (!live(id)) return;
  document.body.classList.add('sd-floats'); head(g.headline, `Down it goes, beside the ${low(k)}.`);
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
  const cs = V().L.cs, fl = document.createElement('button'); fl.type = 'button'; fl.className = 'sd-float sd-pin open'; fl.dataset.p = k;
  fl.innerHTML = FLOAT_SVG(22, 0) + `<span class="sd-tag"><small><b>No. 1</b> · the anchor · ${pair(k)}</small><span class="t"></span><span class="s"></span></span>`;
  fl.querySelector('.t').textContent = g.anchor.text; fl.querySelector('.s').textContent = g.anchor.smallest ? 'Smallest: ' + g.anchor.smallest.replace(/[.!]+$/, '').toLowerCase() : '';
  const fp = [rest.p[0] + .045 * cs, rest.p[1] - .05 * cs];
  const rope = document.createElementNS('http://www.w3.org/2000/svg', 'path'); rope.setAttribute('class', 'sd-rope'); svg.appendChild(rope);
  layer.appendChild(fl); pin(fl, fp, -25, -25); ropes.push({ el: rope, a: rest.p, b: fp });
  fl.animate([{ opacity: 0, translate: '0 -20px' }, { opacity: 1, translate: '0 0' }], { duration: still ? 1 : 700, easing: 'ease-out' });
  await sleep(1100); if (!live(id)) return;
  g.pulls.forEach((p, i) => {
    const v = V(), f = v.fpos(p.pillar), q = [f[0] + (i ? -.06 : .06) * v.L.cs, f[1] - .055 * v.L.cs];
    const e = document.createElement('button'); e.type = 'button'; e.className = 'sd-float small sd-pin'; e.dataset.p = p.pillar; e.setAttribute('aria-expanded', 'false');
    e.innerHTML = FLOAT_SVG(i ? 11 : 13, i + 1) + `<span class="sd-tag small"><small><b>No. ${i + 2}</b> · ${pair(p.pillar)}</small><span class="t"></span></span>`;
    e.querySelector('.t').textContent = p.text; layer.appendChild(e); pin(e, q, i ? -13 : -15, i ? -13 : -15);
  });
  look(null); const nn = g.pulls.length; head(g.headline, `Dropped by the ${low(k)}.${nn ? ` ${nn === 1 ? 'One more float' : 'Two more floats'} along for the ride.` : ''}`);
  await sleep(2200); if (!live(id)) return;
  step({ ctx: 'Dropped · ' + DAYS[D().getDay()], at: null, q: g.headline, sub: `${['One anchor', 'Two anchors', 'Three anchors'][nn]}. The rest of the pool stays open.`, note: 'Wednesday, check the line. Tap a float in the pool to read it.',
    body: '<div class="sd-foot"><button type="button" class="sd-btn ghost" id="sd-again2">Replay Sunday</button><button type="button" class="sd-btn main" id="sd-done">Done</button></div>',
    wire: () => { $('#sd-done').onclick = () => closeSunday(); $('#sd-again2').onclick = () => openSunday(true); } });
}

/** Leave the scene. What she answered stays on the week; the pool gets its camera, looks and headline back. */
export function closeSunday() {
  if (!on) return; on = false; run++; stopSpeaking(); hide(); clearPool(); cancelAnimationFrame(raf);
  toast.classList.remove('on'); document.body.classList.remove('sd-on', 'sd-zoom', 'sd-floats'); rise(0);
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
  toast = document.createElement('p'); toast.id = 'sd-toast'; toast.setAttribute('role', 'status'); document.body.appendChild(toast);
  layer.addEventListener('click', e => { const f = e.target.closest('.sd-float'); if (f) { f.classList.toggle('open'); f.setAttribute('aria-expanded', String(f.classList.contains('open'))); } });
  addEventListener('keydown', e => { if (on && e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); e.stopImmediatePropagation(); closeSunday(); } }, true);
  a.clock.on((c, tick) => { if (on && !(tick && (dayOn === c.date.toDateString() || rituals(c.date).anchor))) closeSunday(); });   // the moment changed under it (the dial, or back to now)
}
