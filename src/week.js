// The Week view: one week read back in one place. Opened from the time pill ("This week"), it takes Today's place
// (the left column on wide screens, a tall bottom sheet on phones) and closes back to Today.
// It shows the Sunday anchor and the three priorities with how each stands, what was left out on purpose, what
// changed midweek, all six pillars across the seven days with their weekly rhythms, and the touches day by day.
// Nothing here is a second copy: it all comes from store.weekView(), which reads the same entries as Today and the pillars.
// This is a place she digs, so a plain count against a rhythm she set is allowed here ("One of two"). Never a score.
import { clock } from './time.js';
import { markSrc } from './marks.js';
import { fieldHTML, wireFields, stopSpeaking } from './speak.js';
import { picks } from './marks.js';
import { guessAll } from './sort.js';
import { phoneSheet } from './sheet.js';
import { names as shorts } from './tend.js';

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

function weekPart() {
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
    return `<li><button type="button" class="wk-row${hold ? ' is-held' : ''}" data-p="${k}" aria-label="${esc(N[k])}. ${fed.length ? 'Fed ' + fed.join(', ') : 'Not fed ' + (now ? 'this week' : 'that week')}${rest ? '. Left out on purpose' : ''}. See this week for it">
      <span class="wk-id">${img(k, 20)}<b>${esc(N[k])}</b>${hold ? '<em>anchor</em>' : rest ? '<em>resting on purpose</em>' : ''}</span>
      <span class="wk-dots" aria-hidden="true">${S.days.map((v, i) => `<i class="${v ? 'on' : ''}${i === W.todayIx ? ' now' : ''}"></i>`).join('')}</span>${rh ? `<small>${rh}</small>` : ''}</button></li>`;
  }).join('');
  const byDay = {}; for (const t of W.touches) (byDay[t.d] = byDay[t.d] || []).push(t);
  const days = Object.keys(byDay).sort().reverse().map(d => `<h4 class="wk-day">${dayOf(d)}</h4><ul class="wk-tl">${byDay[d].map(t => `<li>${t.ps.map(p => img(p, 16)).join('')}<span>${esc(t.t)}</span></li>`).join('')}</ul>`).join('');
  const add = !W.ahead ? addForm(W) : '';
  const bare = !pri && !mid && !days && !W.headline && !W.capacity && !W.rest.length;   // nothing planned and nothing written
  const planned = KEYS.some(k => W.six[k].rhythm.some(r => r.n));
  return { title: W.ahead ? 'Next week' : now ? 'This week' : back === 1 ? 'Last week' : 'The week of ' + parse(W.week).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }), sub: span(W.days), far: Math.min(back, 2), next: !now, html: bare
    ? `<div class="wk-empty"><p class="wk-line">${W.ahead ? 'Next week is open.' : now ? 'This week is open.' : 'Nothing was written this week.'}</p>
      <p class="wk-cap">${W.ahead || now ? 'Set an anchor and two smaller things, or just write down what you do as you go. Both are optional.' : 'It may still have been full. You can add something you remember.'}</p>
      ${now || W.ahead ? '<button type="button" class="wk-main wk-sun">Drop the anchor</button>' : ''}${add}</div>
      ${now && planned ? sixPart() : ''}`
    : `    ${W.headline ? `<p class="wk-line">${esc(W.headline)}</p>` : ''}
    ${W.capacity ? `<p class="wk-cap">Room this week: ${CAP[W.capacity] || esc(W.capacity)}.${W.capNote ? ' ' + esc(W.capNote) : ''}</p>` : ''}
    ${pri ? `<h3 class="wk-h">The anchor and its two</h3><ol class="wk-pri">${pri}</ol>` : now ? '<h3 class="wk-h">The anchor and its two</h3><p class="wk-none">Not set. One thing that would make the week count, and two smaller ones.</p><button type="button" class="wk-act wk-sun">Drop the anchor</button>' : ''}
    ${W.rest.length ? `<p class="wk-cap">Left out on purpose: ${W.rest.map(k => esc(N[k])).join(', ')}.</p>` : ''}
    ${mid || (now && pri && !W.ahead) ? `<h3 class="wk-h">Midweek</h3>${mid ? `<ul class="wk-mid">${mid}</ul>` : '<p class="wk-none">A two-minute look at what is moving and what has drifted.</p>'}` : ''}
    ${now && pri && !W.ahead ? `<button type="button" class="wk-act wk-drift">${mid ? 'Check the line again' : 'Check the line'}</button>` : ''}
    ${sixPart()}
    ${W.ahead ? '' : `<h3 class="wk-h">Traces</h3>${days || `<p class="wk-none">No traces${now ? ' yet' : ''}.</p>`}`}
    ${add}` };
  function sixPart() { return `<h3 class="wk-h">All six, day by day</h3>
    <div class="wk-dayrow" aria-hidden="true"><span></span><span class="wk-dots">${DAYS.map((d, i) => `<i class="${i === W.todayIx ? 'now' : ''}">${d}</i>`).join('')}</span></div>
    <ul class="wk-six">${six}</ul>`; }
}

// ---------- adding something to an earlier day of this week ----------
// Writing into the past is always a deliberate act: she picks the day, and the form says which day it will save to.
let adding = null;   // { d, text, ps }
function addForm(W) {
  if (!adding) return '<button type="button" class="wk-act wk-add">Leave a trace on a day</button>';
  const days = W.days.filter((d, i) => i <= W.todayIx || W.todayIx < 0);
  return `<form class="wk-form" novalidate><p class="wk-lab" id="wk-dl">Which day?</p><div class="lb-chips" role="group" aria-labelledby="wk-dl">${days.map(d => `<button type="button" data-day="${d}" aria-pressed="${adding.d === d}">${dayOf(d).slice(0, 3)}</button>`).join('')}</div>
    <label class="wk-lab" for="wk-t">What did you do?</label>${fieldHTML('wk-t', 'Say it or type it', adding.text, '', { cls: 'wk-addok', say: 'For ' + dayOf(adding.d) })}
    <p class="wk-lab" id="wk-pl">Which pillars did it tend?</p><div class="six-picks" role="group" aria-labelledby="wk-pl">${picks(adding.ps, 'pick')}</div>
    <p class="wk-cap" aria-live="polite">${adding.say ? esc(adding.say) + ' ' : ''}The trace goes on ${dayOf(adding.d)}, ${fmt(adding.d)}.</p>
    <div class="wk-frow"><button type="button" class="wk-act wk-addno">Cancel</button></div></form>`;
}

// ---------- Month, Year, History: one range of days read back ----------
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fmt = (s, o = { month: 'long', day: 'numeric' }) => parse(s).toLocaleDateString('en-US', o);
const plus = (s, n) => { const d = parse(s); return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12)); };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const RANGES = [['week', 'This week'], ['lastweek', 'Last week'], ['month', 'This month'], ['lastmonth', 'Last month'], ['90', 'Last 90 days'], ['year', 'This year'], ['custom', 'Custom']];
const END = { done: 'Done', partly: 'Partly', later: 'Set down on purpose', gone: 'Let go', open: 'Left open', now: 'Open' };
// What each pillar asks at the month's end, and the seven questions of the review (Beth's wording, December 27).
export const MONTH_ASK = { body: 'Am I feeling stronger, more confident, and more able to enjoy my body?', wealth: 'Is my money giving me more options, and what changed in my numbers?', lead: 'Where did my judgment influence the work, and what am I learning about my next role?',
  voice: 'What did I make, publish, or learn about my own point of view?', play: 'When did I feel most connected, considered, or delighted?', home: 'What moved me closer to feeling at home?' };
export const REVIEW = [['changed', 'What changed this month?'], ['proud', 'What am I proud of?'], ['compass', 'Where did my actions match my compass?'], ['way', 'What kept getting in the way?'], ['capacity', 'What did I learn about my capacity?'], ['more', 'What deserves more attention next month?'], ['stop', 'What can I stop making into a project?']];
let mode = 'week', rkey = '90', custom = null;

/** The stretch of days the view is on: { from, to, title, sub, far, next }. */
function period() {
  const d = clock.date, t = iso(d);
  if (mode === 'month') { const m = new Date(d.getFullYear(), d.getMonth() - back, 1, 12), e = new Date(m.getFullYear(), m.getMonth() + 1, 0, 12); return { from: iso(m), to: iso(e), ym: iso(m).slice(0, 7), title: MONTHS[m.getMonth()], sub: String(m.getFullYear()), far: back ? 2 : 1, next: back > 0 }; }
  if (mode === 'year') { const y = d.getFullYear() - back; return { from: `${y}-01-01`, to: `${y}-12-31`, title: String(y), sub: 'The year so far', far: 2, next: back > 0 }; }
  const mon = plus(t, -((d.getDay() + 6) % 7)), m1 = iso(new Date(d.getFullYear(), d.getMonth(), 1, 12)), lm = new Date(d.getFullYear(), d.getMonth() - 1, 1, 12);
  const R = { week: [mon, t], lastweek: [plus(mon, -7), plus(mon, -1)], month: [m1, t], lastmonth: [iso(lm), iso(new Date(lm.getFullYear(), lm.getMonth() + 1, 0, 12))], 90: [plus(t, -89), t], year: [`${d.getFullYear()}-01-01`, t],
    custom: custom && custom[0] <= custom[1] ? custom : [plus(t, -29), t] }[rkey];
  return { from: R[0], to: R[1] > t ? t : R[1], title: 'History', sub: `${fmt(R[0])} to ${fmt(R[1] > t ? t : R[1])}`, far: 2, next: false };
}
/** Cut a range into columns: days when it is short, weeks for a season, months for longer. */
function buckets(from, to) {
  const n = Math.round((parse(to) - parse(from)) / 864e5) + 1, out = [];
  if (n <= 14) { for (let d = from; d <= to; d = plus(d, 1)) out.push({ from: d, to: d, label: dayOf(d).slice(0, 1), long: `${dayOf(d)}, ${fmt(d)}`, max: 1 }); return { unit: 'day', list: out }; }
  if (n <= 125) { for (let d = from; d <= to;) { const p = parse(d), e0 = plus(d, 6 - ((p.getDay() + 6) % 7)), e = e0 > to ? to : e0; out.push({ from: d, to: e, label: String(p.getDate()), long: `Week of ${fmt(d)}`, max: Math.round((parse(e) - p) / 864e5) + 1 }); d = plus(e, 1); } return { unit: 'week', list: out }; }
  for (let d = from; d <= to;) { const p = parse(d), e0 = iso(new Date(p.getFullYear(), p.getMonth() + 1, 0, 12)), e = e0 > to ? to : e0; out.push({ from: d, to: e, label: MONTHS[p.getMonth()].slice(0, 1), long: MONTHS[p.getMonth()], max: Math.round((parse(e) - p) / 864e5) + 1 }); d = plus(e, 1); }
  return { unit: 'month', list: out };
}
const fedIn = (R, p, b) => { let n = 0; for (let d = b.from; d <= b.to; d = plus(d, 1)) if (R.days[d] && p in R.days[d]) n++; return n; };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
/** A block that folds on phones, where a sentence comes first and the chart is one tap away. */
const block = (title, sum, chart, table = '', open = false) => `<section class="lb-sec"><h3 class="wk-h">${title}</h3>${sum ? `<p class="lb-sum">${sum}</p>` : ''}<details class="lb-fold"${phone() && !open ? '' : ' open'}><summary>Show the chart</summary>${chart}<p class="lb-tip" aria-hidden="true"></p></details>${table ? `<details class="lb-table"><summary>Read it as a list</summary>${table}</details>` : ''}</section>`;
const phone = () => document.body.dataset.layout === 'phone';

/** Statements the records support, and nothing more. No reasons are offered for any of them. */
function insights(R) {
  const out = [], logged = Object.keys(R.days).length;
  if (logged < 3) return ['There are only a few traces in this stretch, so there is little to read from it.'];
  const rh = [];
  for (const k of KEYS) for (const r of R.rhythms[k]) { const whole = r.weeks.filter(w => w.whole); if (whole.length >= 3) rh.push({ t: r.t, n: whole.filter(w => w.did > 0).length, of: whole.length }); }
  rh.filter(x => x.n > 0).sort((a, b) => b.n / b.of - a.n / a.of).slice(0, 2).forEach(x => out.push(`${x.t}: logged in ${x.n} of ${plural(x.of, 'week')}.`));
  if (R.shared > 0) out.push(`${R.shared === 1 ? 'One trace' : R.shared + ' traces'} tended more than one pillar.`);
  const ends = R.weeks.flatMap(w => w.priorities.map(x => x.end)), later = ends.filter(e => e === 'later').length;
  if (later) out.push(`You set ${later === 1 ? 'one priority' : later + ' priorities'} down on purpose.`);
  return out;
}

function rangePart() {
  const P = period(), R = api.store.range(parse(P.from), parse(P.to), clock.date), N = api.names, B = buckets(P.from, R.to < P.from ? P.from : R.to);
  const unit = { day: 'day', week: 'week', month: 'month' }[B.unit];
  // all six, each on its own row and its own scale of days (a day either has something written for a pillar or it does not)
  // one strip per pillar, read like the calendar: the deeper the color, the more days with something written
  const step = { day: [1], week: [1, 2, 3, 5], month: [1, 5, 10, 15] }[B.unit], deep = n => { let l = 0; step.forEach((v, i) => { if (n >= v) l = i + 1; }); return B.unit === 'day' && l ? 4 : l; };
  const six = KEYS.map(k => `<div class="lb-row" data-p="${k}"><button type="button" class="wk-row lb-name" data-p="${k}" aria-label="${esc(N[k])}: traces on ${plural(R.per[k].days, 'day')}. See it on its own"><span class="wk-id">${img(k, 18)}<b>${esc(N[k])}</b></span></button><span class="lb-strip" style="--n:${B.list.length}">${B.list.map(b => { const n = fedIn(R, k, b); return `<i class="c${deep(n)}" data-tip="${esc(N[k])}, ${esc(b.long)}: ${B.unit === 'day' ? (n ? 'a trace' : 'no traces') : 'traces on ' + plural(n, 'day')}"></i>`; }).join('')}</span><em>${plural(R.per[k].days, 'day')}</em></div>`).join('');
  const sixK = B.unit === 'day' ? '' : `<p class="lb-key" aria-hidden="true"><span><i class="c0"></i>None</span>${step.map((v, i) => `<span><i class="c${i + 1}"></i>${i === step.length - 1 ? `${v} or more` : step[i + 1] - 1 === v ? v : `${v} to ${step[i + 1] - 1}`}</span>`).join('')}<span>days a ${unit}</span></p>`;
  const axis = `<div class="lb-row lb-axis" aria-hidden="true"><span></span><span class="lb-strip" style="--n:${B.list.length}">${B.list.map((b, i) => `<i>${B.list.length > 16 && i % 2 ? '' : b.label}</i>`).join('')}</span><em></em></div>`;
  const sixT = `<ul>${KEYS.map(k => `<li>${esc(N[k])}: traces on ${plural(R.per[k].days, 'day')}.</li>`).join('')}</ul>`;
  // the rhythms she set, week by week
  const rh = KEYS.flatMap(k => R.rhythms[k].map(r => ({ k, r, whole: r.weeks.filter(w => w.whole) }))).filter(x => x.whole.length);
  const rhythm = rh.length ? block('Against the rhythm you set', 'Each mark is one whole week: filled when the week reached it, half when it was touched.',
    `<div class="lb-rh">${rh.map(({ k, r, whole }) => `<div class="lb-row" data-p="${k}"><span class="wk-id">${img(k, 18)}<b>${esc(r.t)}</b></span><span class="lb-pips">${whole.map(w => `<i class="${w.did >= r.n ? 'full' : w.did ? 'half' : ''}" data-tip="${esc(r.t)}, week of ${fmt(w.week)}: ${w.did} of ${r.n}"></i>`).join('')}</span><em>${whole.filter(w => w.did >= r.n).length} of ${whole.length}</em></div>`).join('')}</div>`,
    `<ul>${rh.map(({ r, whole }) => `<li>${esc(r.t)}: reached in ${whole.filter(w => w.did >= r.n).length} of ${plural(whole.length, 'whole week')}, touched in ${whole.filter(w => w.did > 0 && w.did < r.n).length} more.</li>`).join('')}</ul>`) : '';
  // anchors: plans and how she said they ended, kept apart from logged activity
  const wks = R.weeks.filter(w => w.priorities.length), ends = wks.flatMap(w => w.priorities.map(x => x.end)), tally = e => ends.filter(x => x === e).length;
  const anch = wks.length ? block('Anchors and how they ended', `${plural(ends.length, 'priority').replace('prioritys', 'priorities')} set. ${[['done', 'done'], ['partly', 'partly'], ['later', 'set down on purpose'], ['gone', 'let go'], ['open', 'left open'], ['now', 'still open']].filter(([e]) => tally(e)).map(([e, t]) => `${tally(e)} ${t}`).join(', ')}.`,
    `<div class="lb-anch">${wks.map(w => `<span class="lb-wk"><span>${w.priorities.map(x => `<i class="e-${x.end}"${x.p ? ` data-p="${x.p}"` : ''} data-tip="Week of ${fmt(w.week)}: ${esc(x.text)}. ${END[x.end]}."></i>`).join('')}</span><small>${parse(w.week).getDate()}</small></span>`).join('')}</div>
     <p class="lb-key" aria-hidden="true"><span><i class="e-done"></i>Done</span><span><i class="e-partly"></i>Partly</span><span><i class="e-later"></i>Set down</span><span><i class="e-gone"></i>Let go</span><span><i class="e-open"></i>Open</span></p>`,
    `<ul>${wks.slice().reverse().map(w => `<li>Week of ${fmt(w.week)}: ${w.priorities.map(x => `${esc(x.text)} (${END[x.end].toLowerCase()})`).join('; ')}.${w.rest.length ? ` Left out on purpose: ${w.rest.map(k => esc(N[k])).join(', ')}.` : ''}</li>`).join('')}</ul>`) : '';
  // the calendar: a day with a trace is bright against a day without, and brighter the more traces it holds
  const left = {}; for (const t of R.traces) (left[t.d] = left[t.d] || []).push(t);
  const lvl = d => { const n = (left[d] || []).length || (R.days[d] ? 1 : 0); return n ? (n === 1 ? 1 : n <= 3 ? 2 : 3) : 0; };
  const tip = d => { const T = left[d] || [], n = R.days[d] ? KEYS.filter(k => k in R.days[d]) : []; return `${dayOf(d)}, ${fmt(d)}: ${T.length ? `${T.slice(0, 2).map(t => `“${t.t}”`).join(', ')}${T.length > 2 ? ` and ${T.length - 2} more` : ''}. For ${shorts(n)}.` : n.length ? `Tended ${shorts(n)}.` : 'no traces.'}`; };
  const start = plus(P.from, -((parse(P.from).getDay() + 6) % 7)); let cal = '';
  if (mode === 'month') { for (let d = start; d <= P.to; d = plus(d, 1)) cal += d < P.from ? '<i class="out"></i>' : `<i class="l${d > R.to ? 'x' : lvl(d)}" data-tip="${esc(tip(d))}">${parse(d).getDate()}</i>`; cal = `<div class="lb-cal month"><b>M</b><b>T</b><b>W</b><b>T</b><b>F</b><b>S</b><b>S</b>${cal}</div>`; }
  else { for (let d = start; d <= R.to; d = plus(d, 1)) cal += d < P.from ? '<i class="out"></i>' : `<i class="l${lvl(d)}" data-tip="${esc(tip(d))}"></i>`; cal = `<div class="lb-calwrap">${monthRow(start, P.from, R.to)}<div class="lb-cal">${cal}</div></div>`; }
  const calT = `<ul>${B.list.map(b => { let n = 0; for (let d = b.from; d <= b.to; d = plus(d, 1)) if (R.days[d]) n++; return `<li>${esc(b.long)}: ${B.unit === 'day' ? (n ? 'traces' : 'no traces') : 'traces on ' + plural(n, 'day')}.</li>`; }).join('')}</ul>`;
  const ins = insights(R);
  // the saved monthly review, and the way into it
  let review = '';
  if (mode === 'month') {
    const V = api.store.review(P.ym), has = V && (Object.values(V.answers || {}).some(Boolean) || Object.values(V.pillars || {}).some(Boolean));
    review = `<section class="lb-sec"><h3 class="wk-h">The monthly review</h3>${has ? `<p class="wk-cap">Written ${fmt(V.d)}.</p><dl class="lb-rev">${REVIEW.filter(([q]) => V.answers[q]).map(([q, t]) => `<dt>${t}</dt><dd>${esc(V.answers[q])}</dd>`).join('')}${KEYS.filter(k => V.pillars[k]).map(k => `<dt>${img(k, 16)}${esc(N[k])}</dt><dd>${esc(V.pillars[k])}</dd>`).join('')}</dl>` : `<p class="wk-none">${back ? 'No review was written for this month.' : 'Not written yet. It takes fifteen minutes or so, and every question can be skipped.'}</p>`}
      ${back ? '' : `<button type="button" class="wk-act lb-review">${has ? 'Edit the review' : 'Start the review'}</button>`}</section>`;
  }
  const year = mode === 'year' ? `<section class="lb-sec"><h3 class="wk-h">Where each is heading</h3><ul class="lb-compass">${KEYS.map(k => { const Y = api.store.plan(k, clock.date); return `<li><button type="button" class="wk-row lb-open" data-p="${k}"><span class="wk-id">${img(k, 20)}<b>${esc(N[k])}</b>${Y.phase ? `<em>${esc(Y.phase)}</em>` : ''}</span><small>${esc(Y.compass || 'Not written yet.')}</small></button></li>`; }).join('')}</ul></section>` : '';
  const plans = mode !== 'year' || KEYS.some(k => { const Y = api.store.plan(k, clock.date); return Y.compass || Y.evidence.length || Y.weekly.length; });
  const noPlan = plans ? '' : `<section class="lb-sec"><h3 class="wk-h">Where each is heading</h3><p class="wk-none">No plan is written yet. Start with one: a line about where it is heading is enough.</p><div class="lb-chips" role="group" aria-label="Write a plan for">${KEYS.map(k => `<button type="button" data-plan="${k}" data-p="${k}">${img(k, 18)}<span>${esc(N[k])}</span></button>`).join('')}</div></section>`;
  // nothing at all in this stretch: say what this view will hold and offer the one thing that fills it
  const bare = !Object.keys(R.days).length && !wks.length && !R.milestones.length && !R.lines.length, current = mode === 'history' ? P.to >= iso(clock.date) : !back;
  const chips = `${mode === 'history' ? `<div class="lb-chips lb-ranges" role="group" aria-label="Which stretch of time">${RANGES.map(([id, t]) => `<button type="button" data-range="${id}" aria-pressed="${rkey === id}">${t}</button>`).join('')}</div>
      ${rkey === 'custom' ? `<div class="lb-custom"><label>From<input type="date" class="wk-in" id="lb-from" value="${P.from}" max="${iso(clock.date)}"></label><label>To<input type="date" class="wk-in" id="lb-to" value="${P.to}" max="${iso(clock.date)}"></label></div>` : ''}` : ''}`;
  if (bare) return { title: P.title, sub: P.sub, far: P.far, next: P.next, arrows: mode !== 'history', html: `${chips}<div class="wk-empty"><p class="wk-line">${current ? 'No traces here yet.' : 'No traces in this stretch.'}</p>
      <p class="wk-cap">${current ? 'Each trace brightens its day on a calendar here, and shows which of the six it tended. Three or four days are enough to start seeing something.' : 'It may still have been full. Only traces show here.'}</p>
      ${current ? `<div class="lb-cal month lb-ghost" aria-hidden="true">${[0, 0, 1, 0, 2, 0, 0, 1, 0, 3, 0, 1, 0, 2].map(l => `<i class="l${l}"></i>`).join('')}</div><p class="wk-cap">An example, not your days.</p><button type="button" class="wk-main lb-first">Leave the first trace</button>` : ''}</div>${plans ? year : noPlan}` };
  const html = `${chips}
    <ul class="lb-ins">${ins.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <p class="wk-cap">Only days with traces show here. A quiet stretch may just be unlogged.</p>
    ${plans ? year : noPlan}
    ${block('The calendar', 'Days with traces are lit. The more traces, the brighter the day.', cal + '<p class="lb-key" aria-hidden="true"><span><i class="l0"></i>No traces</span><span><i class="l1"></i>One</span><span><i class="l2"></i>Two or three</span><span><i class="l3"></i>Four or more</span></p>', calT, true)}
    ${block(`Each of the six, by ${unit}`, B.unit === 'day' ? 'Lit on the days it has a trace.' : `The brighter the color, the more days that ${unit} left a trace for it.`, `<div class="lb-six">${axis}${six}</div>${sixK}`, sixT, true)}
    ${R.traces.length ? `<section class="lb-sec"><h3 class="wk-h">Latest traces</h3><ul class="wk-mid">${R.traces.slice(-6).reverse().map(t => `<li><span class="wk-when">${dayOf(t.d)}, ${fmt(t.d)} · ${shorts(t.ps)}</span><span>${esc(t.t)}</span></li>`).join('')}</ul></section>` : ''}
    ${rhythm}${anch}
    ${R.milestones.length ? `<section class="lb-sec"><h3 class="wk-h">Milestones</h3><ol class="lb-miles">${R.milestones.map(m => `<li data-p="${m.p}"><span class="wk-when">${fmt(m.d)} · ${esc(N[m.p])}</span><span>${esc(m.t)}</span></li>`).join('')}</ol></section>` : ''}
    ${R.lines.length ? `<section class="lb-sec"><h3 class="wk-h">In your words</h3><ul class="wk-mid">${R.lines.slice(0, 6).map(l => `<li><span class="wk-when">${fmt(l.d)} · ${esc(N[l.p])} · ${l.kind}</span><span>${esc(l.t)}</span></li>`).join('')}</ul></section>` : ''}
    ${review}`;
  return { title: P.title, sub: P.sub, far: P.far, next: P.next, html, arrows: mode !== 'history' };
}

// ---------- One pillar over the same dates: a row opens it here, so a look at the past stays in the past ----------
let one = null, oneTop = 0, oneFrom = '';   // the pillar being read on its own, and where the list was scrolled to
/** Month names over a long calendar, each above the week its month begins in. */
function monthRow(start, from, to) {
  let out = '', col = 1; for (let d = start; d <= to; d = plus(d, 7), col++) for (let i = 0; i < 7; i++) { const x = plus(d, i); if (x >= from && x <= to && (x.slice(8) === '01' || (x === from && +x.slice(8) < 20))) out += `<b style="grid-column:${col}">${MONTHS[+x.slice(5, 7) - 1].slice(0, 3)}</b>`; }
  return `<div class="lb-mons" aria-hidden="true">${out}</div>`;
}
function onePart() {
  const W = mode === 'week' ? weekPart() : null, w0 = plus(iso(base()), -back * 7), P = W ? { from: w0, to: plus(w0, 6), title: W.title, sub: W.sub, far: W.far, next: W.next } : period();
  const k = one, N = api.names, today = iso(clock.date), to = P.to > today ? today : P.to, began = P.from <= today;
  const R = api.store.range(parse(P.from), parse(P.to), clock.date), T = began ? api.store.traces(k, parse(P.from), parse(to)) : [];
  const n = d => (R.days[d] && R.days[d][k]) || 0, lvl = d => { const x = n(d); return x ? (x === 1 ? 2 : x === 2 ? 3 : 4) : 0; };
  const grid = mode === 'week' || mode === 'month', start = plus(P.from, -((parse(P.from).getDay() + 6) % 7)); let cal = '';
  for (let d = start; d <= (grid ? P.to : to); d = plus(d, 1)) cal += d < P.from ? '<i class="out"></i>' : `<i class="${d > to ? 'lx' : 'c' + lvl(d)}" data-tip="${dayOf(d)}, ${fmt(d)}: ${n(d) ? plural(n(d), 'trace') : 'no traces'}">${grid ? parse(d).getDate() : ''}</i>`;
  cal = grid ? `<div class="lb-cal month">${DAYS.map(x => `<b>${x}</b>`).join('')}${cal}</div>` : `<div class="lb-calwrap">${monthRow(start, P.from, to)}<div class="lb-cal">${cal}</div></div>`;
  const pri = R.weeks.flatMap(w => w.priorities.filter(x => x.p === k).map(x => ({ w: w.week, ...x }))).reverse();
  const li = x => `<li><span class="wk-when">${dayOf(x.d)}, ${fmt(x.d)}${x.kind ? ` · ${esc(x.kind)}` : ''}${x.ps && x.ps.length > 1 ? ` · with ${x.ps.filter(p => p !== k).map(p => esc(N[p])).join(', ')}` : ''}</span><span>${esc(x.t)}</span></li>`;
  const Y = mode === 'year' ? api.store.plan(k, clock.date) : null, nowish = P.to >= today;
  const when = mode === 'week' ? (nowish ? 'this week' : 'that week') : mode === 'month' ? 'in ' + P.title : mode === 'year' ? 'in ' + P.title : 'in this stretch';
  return { title: N[k], sub: mode === 'week' ? `${P.title}, ${P.sub}` : mode === 'month' ? `${P.title} ${P.sub}` : mode === 'year' ? P.title : P.sub, far: P.far, next: P.next, arrows: mode !== 'history', html: `
    <button type="button" class="wk-act wk-all">${ARROW(-1)}<span>All six</span></button>
    <nav class="ah-six" aria-label="The same dates for another pillar">${KEYS.map(x => `<button type="button" data-swap="${x}" data-p="${x}" aria-current="${x === k}" aria-label="${esc(N[x])}" title="${esc(N[x])}">${img(x, 22)}</button>`).join('')}</nav>
    ${Y && Y.compass ? `<h3 class="wk-h">Where this is heading</h3><p class="wk-line">${esc(Y.compass)}</p>` : ''}
    <section class="lb-sec lb-fold" data-p="${k}"><h3 class="wk-h">Days with traces</h3>${cal}<p class="lb-tip" aria-hidden="true"></p><p class="lb-key" aria-hidden="true"><span><i class="c0"></i>None</span><span><i class="c2"></i>One trace</span><span><i class="c3"></i>Two</span><span><i class="c4"></i>Three or more</span></p></section>
    ${pri.length ? `<section class="lb-sec"><h3 class="wk-h">${mode === 'week' ? 'Its place in the week' : 'When it held a place in the week'}</h3><ul class="wk-mid">${pri.slice(0, 8).map(x => `<li><span class="wk-when">${mode === 'week' ? '' : `Week of ${fmt(x.w)} · `}${END[x.end]}</span><span>${esc(x.text)}</span></li>`).join('')}</ul></section>` : ''}
    <section class="lb-sec"><h3 class="wk-h">Traces</h3>${T.length ? `<ul class="wk-mid">${T.slice(0, 12).map(li).join('')}</ul>${T.length > 12 ? `<details class="lb-table"><summary>Show ${T.length - 12} more</summary><ul class="wk-mid">${T.slice(12).map(li).join('')}</ul></details>` : ''}` : `<p class="wk-none">No traces for it ${when}${nowish ? ' yet' : ''}.</p>`}</section>
    <button type="button" class="wk-act" data-open="${k}">Go to ${esc(N[k])} today</button>` };
}

// ---------- Ahead: plans and forecasts, from what she entered. Kept apart from what happened. ----------
let ed = null;   // the item or link being written: { list, kind, ... }
const hid = () => { try { return localStorage.getItem('tidepool.hidefigures') === '1'; } catch (_) { return false; } };
const money = n => hid() ? '•••' : '$' + Math.round(n).toLocaleString('en-US');
const WORDN = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const marksPick = (sel, attr, label) => `<div class="wk-marks" role="group" aria-label="${label}">${KEYS.map(k => `<button type="button" data-p="${k}" ${attr}="${k}" aria-pressed="${sel.includes(k)}" aria-label="${esc(api.names[k])}" title="${esc(api.names[k])}">${img(k, 20)}</button>`).join('')}</div>`;
function edForm() {
  const E = ed, f = (id, label, val, type = 'text', extra = '') => `<label class="wk-lab" for="ah-${id}">${label}</label><input id="ah-${id}" class="wk-in" type="${type}" value="${esc(val == null ? '' : val)}" autocomplete="off" ${extra}>`;
  let body = '';
  if (E.list === 'links') body = `<p class="wk-lab">Which two?</p>${marksPick([E.a, E.b].filter(Boolean), 'data-two', 'The two pillars')}${f('t', 'What connects them', E.t)}`;
  else if (E.kind === 'fund') body = `${f('t', 'Name', E.t)}<p class="wk-lab">Which pillar?</p>${marksPick([E.p], 'data-one', 'The pillar')}${f('target', 'Target', E.target || '', 'text', 'inputmode="decimal"')}${f('have', 'Set aside so far', E.have || '', 'text', 'inputmode="decimal"')}${f('per', 'Planned each month', E.per || '', 'text', 'inputmode="decimal"')}`;
  else if (E.kind === 'scenario') body = `${f('t', 'Name', E.t)}<p class="wk-lab">Which pillar?</p>${marksPick([E.p], 'data-one', 'The pillar')}<label class="wk-lab" for="ah-lines">Monthly lines, one per line</label><textarea id="ah-lines" class="wk-in" rows="5">${esc(E.text || '')}</textarea><p class="wk-cap">Write a cost as “Rent: 2400”. Start money coming in with a plus, “+ Base pay: 7000”. Start anything not certain with a question mark, “? Bonus: 900”, and it is kept out of the sum.</p>`;
  else body = `${f('t', 'What is coming', E.t)}<p class="wk-lab">Which pillars? The first is its home.</p>${marksPick([E.p, ...(E.ps || [])].filter(Boolean), 'data-many', 'The pillars')}${f('d', 'When, if it has a date', E.d || '', 'date')}${f('dep', 'What it waits on, if anything', E.dep || '')}`;
  return `<form class="wk-form ah-form" novalidate>${body}<p class="wk-cap ah-err" aria-live="polite"></p><div class="wk-frow">${E.id ? '<button type="button" class="wk-act ah-del">Delete</button>' : ''}<button type="button" class="wk-act ah-no">Cancel</button><button type="button" class="wk-main ah-ok">Save</button></div></form>`;
}
function readEd() {
  const v = id => { const x = el.querySelector('#ah-' + id); return x ? x.value : undefined; };
  for (const k of ['t', 'target', 'have', 'per', 'd', 'dep']) { const x = v(k); if (x !== undefined) ed[k] = x; }
  const L = v('lines'); if (L !== undefined) ed.text = L;
}
function aheadPart() {
  const A = api.store.ahead(), N = api.names, d = clock.date, today = iso(d), H = hid();
  const editBtn = (list, id, t) => `<button type="button" class="pl-edit ah-edit" data-list="${list}" data-id="${id}" aria-label="Change or delete: ${esc(t)}">Edit</button>`;
  const here = (list, id) => ed && ed.list === list && ed.id === id;
  // from the rhythms: what is left this week, and what a month at this rhythm comes to
  const rh = KEYS.flatMap(k => api.store.rhythm(k, d).filter(r => r.n).map(r => ({ k, r })));
  const rhythm = rh.length ? `<ul class="ah-list">${rh.map(({ k, r }) => { const left = Math.max(0, r.n - r.did); return `<li data-p="${k}">${img(k)}<span><b>${esc(r.t)}</b><small>${left ? `${WORDN[left][0].toUpperCase() + WORDN[left].slice(1)} left this week.` : 'This week has reached it.'} At this rhythm, about ${WORDN[r.n * 4] || r.n * 4} in a month.</small></span></li>`; }).join('')}</ul>` : '<p class="wk-none">No numbered rhythm yet. Add one in a pillar’s plan, like “Strength sessions x2”.</p>';
  // what is coming: dated things first, then the ones with no date yet. Nothing here counts as done.
  const dates = A.items.filter(x => x.kind === 'date').sort((x, y) => (x.d || '9') < (y.d || '9') ? -1 : 1);
  const coming = dates.length ? `<ol class="ah-list">${dates.map(x => here('items', x.id) ? `<li class="ah-ed">${edForm()}</li>` : `<li data-p="${x.p}"${x.d && x.d < today ? ' class="past"' : ''}>${[x.p, ...(x.ps || [])].map(k => img(k)).join('')}<span><b>${esc(x.t)}</b><small>${x.d ? (x.d < today ? 'Was planned for ' : '') + fmt(x.d, { weekday: 'long', month: 'long', day: 'numeric' }) + '.' : 'No date yet.'}${x.dep ? ` Waits on: ${esc(x.dep)}.` : ''}</small></span>${editBtn('items', x.id, x.t)}</li>`).join('')}</ol>` : '<p class="wk-none">Nothing written ahead yet.</p>';
  // funds: a target, what is set aside and a planned amount each month. Plain arithmetic on her own figures.
  const funds = A.items.filter(x => x.kind === 'fund').map(x => {
    if (here('items', x.id)) return `<div class="ah-card ah-ed">${edForm()}</div>`;
    const left = Math.max(0, x.target - x.have), months = x.per > 0 ? Math.ceil(left / x.per) : 0, from = x.asof ? parse(x.asof) : d, when = new Date(from.getFullYear(), from.getMonth() + months, 1, 12);
    const line = !x.target ? 'No target set.' : !left ? 'The target is covered.' : x.per > 0 ? `At ${money(x.per)} a month, it would be covered around ${MONTHS[when.getMonth()]} ${when.getFullYear()}.` : 'No monthly amount planned, so there is no date to work out.';
    return `<div class="ah-card" data-p="${x.p}"><div class="ah-top">${img(x.p)}<b>${esc(x.t)}</b><em class="ah-tag">Forecast</em>${editBtn('items', x.id, x.t)}</div>
      <div class="ah-bar" role="img" aria-label="${H ? 'Figures hidden' : `${money(x.have)} set aside of ${money(x.target)}`}"><i style="width:${x.target ? Math.min(100, x.have / x.target * 100) : 0}%"></i></div>
      <p class="ah-fig"><span>${money(x.have)} set aside</span><span>${money(x.target)} target</span></p><p class="ah-say">${line}</p>
      <p class="wk-cap">Worked out from the figures you entered${x.asof ? ' on ' + fmt(x.asof) : ''}. No growth or interest is assumed, and nothing here is advice.</p></div>`;
  }).join('');
  const scen = A.items.filter(x => x.kind === 'scenario').map(x => {
    if (here('items', x.id)) return `<div class="ah-card ah-ed">${edForm()}</div>`;
    const sum = k => x.lines.filter(l => l.kind === k).reduce((n, l) => n + l.n, 0), inn = sum('in'), out = sum('out'), maybe = x.lines.filter(l => l.kind === 'maybe');
    return `<div class="ah-card" data-p="${x.p}"><div class="ah-top">${img(x.p)}<b>${esc(x.t)}</b><em class="ah-tag">Scenario</em>${editBtn('items', x.id, x.t)}</div>
      <table class="ah-tab"><tbody>${x.lines.filter(l => l.kind !== 'maybe').map(l => `<tr><th scope="row">${esc(l.t)}</th><td>${l.kind === 'in' ? '' : '− '}${money(l.n)}</td></tr>`).join('')}</tbody>
        <tfoot><tr><th scope="row">${inn ? 'Left each month' : 'Costs each month'}</th><td>${inn ? (inn - out < 0 ? '− ' : '') + money(Math.abs(inn - out)) : money(out)}</td></tr></tfoot></table>
      ${maybe.length ? `<p class="wk-cap">Kept out of the sum because it is not certain: ${maybe.map(l => `${esc(l.t)} ${money(l.n)}`).join(', ')}.</p>` : ''}
      <p class="wk-cap">A scenario from the figures you entered${x.asof ? ' on ' + fmt(x.asof) : ''}. It is not a balance and not advice.</p></div>`;
  }).join('');
  // how the six connect: relationships she named, and pairs with something logged for both. Each says why it is shown.
  const pairs = api.store.sharedPairs(d), seen = new Set(A.links.map(l => [l.a, l.b].sort().join('+')));
  const linkRow = (a, b, t, id) => { const sh = api.store.sharedTouches(a, b, d);
    return `<li><details class="ah-link"><summary>${img(a)}${img(b)}<span><b>${esc(N[a])} and ${esc(N[b])}</b>${t ? `<small>${esc(t)}</small>` : ''}</span></summary>
      <p class="wk-cap">Why this is shown: ${id ? 'you named this connection' : 'you logged things for both'}${id && sh.length ? ', and you logged things for both' : ''}.</p>
      ${sh.length ? `<ul class="wk-tl">${sh.map(x => `<li><span>${esc(x.t)}</span><small>${fmt(x.d)}</small></li>`).join('')}</ul>` : ''}
      <div class="wk-frow ah-go"><button type="button" class="wk-act wk-row2" data-open="${a}">Open ${esc(N[a])}</button><button type="button" class="wk-act wk-row2" data-open="${b}">Open ${esc(N[b])}</button>${id ? `<button type="button" class="wk-act ah-edit" data-list="links" data-id="${id}">Edit</button>` : ''}</div></details></li>`; };
  const links = [...A.links.map(l => here('links', l.id) ? `<li class="ah-ed">${edForm()}</li>` : linkRow(l.a, l.b, l.t, l.id)), ...pairs.filter(p => !seen.has([p.a, p.b].sort().join('+'))).map(p => linkRow(p.a, p.b, '', ''))].join('');
  const adding = ed && !ed.id ? `<div class="ah-card ah-ed">${edForm()}</div>` : `<div class="lb-chips ah-add" role="group" aria-label="Add something ahead"><button type="button" data-new="date">Add a date or decision</button><button type="button" data-new="fund">Add a fund</button><button type="button" data-new="scenario">Add a scenario</button><button type="button" data-new="link">Add a connection</button></div>`;
  const anyFig = funds || scen;
  if (!A.items.length && !links && !rh.length && !ed) return { title: 'Ahead', sub: 'Plans and forecasts', far: 2, next: false, arrows: false, html: `<div class="wk-empty"><p class="wk-line">Nothing is planned here yet.</p>
    <p class="wk-cap">This is for what is coming, kept apart from what happened. Add whichever is useful; none of it is needed.</p>
    <div class="ah-start" role="group" aria-label="Add something ahead">${[['date', 'A date or decision', 'Something coming up, and what it waits on.'], ['fund', 'A fund', 'A target and a monthly amount. It works out roughly when.'], ['scenario', 'A scenario', 'What a month might cost, from your own figures.'], ['link', 'A connection', 'Two parts of your year that affect each other.']].map(([id, t, w]) => `<button type="button" class="wk-row" data-new="${id}"><b>${t}</b><small>${w}</small></button>`).join('')}</div></div>` };
  const html = `<p class="lb-ins ah-lead">Plans and forecasts, from what you entered.</p><p class="wk-cap">None of this has happened yet, and none of it is counted as done. Forecasts are arithmetic on your own figures, not promises.</p>
    <nav class="ah-six" aria-label="The six pillars">${KEYS.map(k => `<button type="button" data-open="${k}" data-p="${k}" aria-label="Open ${esc(N[k])}" title="${esc(N[k])}">${img(k, 22)}</button>`).join('')}</nav>
    ${adding}
    <section class="lb-sec"><h3 class="wk-h">Coming up</h3>${coming}</section>
    <section class="lb-sec"><h3 class="wk-h">From your rhythms <em class="ah-tag">Forecast</em></h3>${rhythm}</section>
    ${anyFig ? `<section class="lb-sec"><h3 class="wk-h">Funds and scenarios</h3><button type="button" class="wk-act ah-hide" aria-pressed="${H}">${H ? 'Show the figures' : 'Hide the figures'}</button><div class="ah-cards">${funds}${scen}</div></section>` : ''}
    <section class="lb-sec"><h3 class="wk-h">How the six connect</h3>${links ? `<ul class="ah-links">${links}</ul>` : '<p class="wk-none">No connections yet. One appears when you log something for two pillars, or when you name one.</p>'}</section>`;
  return { title: 'Ahead', sub: 'Plans and forecasts', far: 2, next: false, html, arrows: false };
}

// On phones the whole view is a scroller over the pool: the sheet starts low, with the pool above it, and scrolling
// lifts it until it covers the screen; scrolling back down to the top brings the pool into view again.
// On wide screens the sheet stays put and its inside scrolls.
const scroller = () => phone() ? el : el.querySelector('.wk-scroll');
const lift = () => { const sh = el.querySelector('.wk-scroll'); return sh ? sh.offsetTop : 0; };   // how far to scroll before the sheet fills the screen
/** How far the sheet has risen over the pool, 0 to 1 (phones). The veil follows it. */
function rise() { const p = on && phone() ? Math.min(1, el.scrollTop / Math.max(1, lift())) : 0; document.body.style.setProperty('--wkp', p.toFixed(3)); el.classList.toggle('is-up', p > .98); }
const MODES = [['week', 'Week'], ['month', 'Month'], ['year', 'Year'], ['history', 'History'], ['ahead', 'Ahead']];
function render(focus) {
  if (!on) return;
  const V = one && mode !== 'ahead' ? onePart() : mode === 'week' ? { ...weekPart(), arrows: true } : mode === 'ahead' ? aheadPart() : rangePart(), unit = mode === 'history' ? '' : mode;
  const top = el.firstChild ? scroller().scrollTop : 0;   // a redraw never moves her; opening a view or changing its tab does, and does so itself
  document.body.dataset.look = String(V.far); el.dataset.mode = mode;
  el.innerHTML = `<div class="wk-scroll">
    <header class="wk-head"><div><h2 id="wk-name" tabindex="-1">${esc(V.title)}</h2><small>${esc(V.sub)}</small></div>
      <div class="wk-nav">${V.arrows ? `<button type="button" class="wk-prev" aria-label="The ${unit} before" title="The ${unit} before">${ARROW(-1)}</button><button type="button" class="wk-next" aria-label="The ${unit} after" title="The ${unit} after"${V.next ? '' : ' disabled'}>${ARROW(1)}</button>` : ''}<button type="button" class="wk-x" aria-label="Back to today" title="Back to today">${X}</button></div></header>
    <div class="lb-modes" role="tablist" aria-label="How far to look">${MODES.map(([id, t]) => `<button type="button" role="tab" data-mode="${id}" aria-selected="${mode === id}">${t}</button>`).join('')}</div>
    ${V.html}</div>`;
  el.style.setProperty('--wkh', el.querySelector('.wk-head').offsetHeight + 'px');   // the tabs pin right under the header, however tall the name makes it
  el.querySelectorAll('.lb-calwrap').forEach(c => { c.scrollLeft = c.scrollWidth; });   // a long calendar opens on its latest weeks
  scroller().scrollTop = top; rise();
  wireFields(el, () => { const b = el.querySelector('.wk-addok'); b && b.click(); });
  // while she writes, the ones her words point at light up, until she chooses for herself
  const wt = el.querySelector('#wk-t'); if (wt) wt.addEventListener('input', () => { if (!adding || adding.chose || one) return; adding.ps = guessAll(wt.value); el.querySelectorAll('.wk-form [data-pick]').forEach(b => b.setAttribute('aria-pressed', String(adding.ps.includes(b.dataset.pick)))); });
  if (focus) { const f = el.querySelector(focus); f && f.focus({ preventScroll: true }); }
}
/** Bring a form that just opened to just under the pinned header and tabs, so its field is in view and clear of a phone's keyboard. */
function showForm() {
  const f = el.querySelector('.wk-form'), bar = el.querySelector('.lb-modes'); if (!f) return;
  const s = scroller(), h = el.querySelector('.wk-head');   // measured from where the header pins, not from where it is now
  s.scrollTop += f.getBoundingClientRect().top - (s.getBoundingClientRect().top + h.offsetHeight + bar.offsetHeight) - 12; rise();
}

export const weekOpen = () => on;
export const lookMode = () => on ? mode : null;
/** Open the look back at one horizon: 'week', 'month', 'year' or 'history'. */
export function openLook(m = 'week') {
  if (!el) return; mode = m; back = 0; adding = null; ed = null; one = null;
  if (!on) { on = true; el.hidden = false; void el.offsetWidth; document.body.classList.add('in-week'); }
  render('#wk-name'); scroller().scrollTop = 0; el.scrollTop = 0; rise();
}
export const openWeek = () => openLook('week');
export function closeWeek(quiet) {
  if (!on) return; on = false; stopSpeaking(); document.body.classList.remove('in-week'); delete document.body.dataset.look; document.body.style.removeProperty('--wkp');
  setTimeout(() => { if (!on) el.hidden = true; }, 420);
  if (!quiet) { const p = document.querySelector('#chrome .pill'); p && p.focus({ preventScroll: true }); }
}

function leaveOne() { const k = one; one = null; render(`${oneFrom || '.wk-row'}[data-p="${k}"]`); scroller().scrollTop = oneTop; rise(); }
/** A ritual started from here comes back here when it ends, on the same view. */
function away(go) {
  const m = mode; closeWeek(true); go();
  const busy = () => document.body.matches('.in-ritual,.sd-on'); if (!busy()) return;
  const mo = new MutationObserver(() => { if (busy()) return; mo.disconnect(); if (!on && !document.body.matches('.in-focus')) openLook(m); }); mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
}

/** a: { store, names, enter(k), ritual(id), sunday(), revive(k) } */
export function initWeek(a) {
  api = a;
  el = document.createElement('section'); el.id = 'wk'; el.hidden = true; el.setAttribute('aria-labelledby', 'wk-name');
  document.getElementById('page').appendChild(el);
  phoneSheet(el, { head: () => (el.querySelector('.wk-head')?.offsetHeight || 0) + (el.querySelector('.lb-modes')?.offsetHeight || 0) + 44 });
  const veil = document.createElement('div'); veil.id = 'wk-veil'; veil.setAttribute('aria-hidden', 'true'); document.getElementById('page').appendChild(veil);
  el.addEventListener('scroll', () => on && rise(), { passive: true });
  const keep = () => { const t = el.querySelector('#wk-t'); if (t && adding) { adding.text = t.value; adding.say = ''; } stopSpeaking(); };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.matches('.wk-x')) closeWeek();
    else if (b.dataset.mode) { stopSpeaking(); mode = b.dataset.mode; back = 0; adding = null; ed = null; if (mode === 'ahead') one = null; render(`[data-mode=${mode}]`); if (!phone()) scroller().scrollTop = 0; else if (el.scrollTop > lift()) el.scrollTop = lift(); rise(); }
    else if (b.dataset.range) { rkey = b.dataset.range; render(`[data-range="${rkey}"]`); }
    else if (b.matches('.wk-prev')) { back = Math.min(back + 1, mode === 'year' ? 5 : 104); adding = null; render('.wk-prev'); }
    else if (b.matches('.wk-next')) { back = Math.max(back - 1, 0); adding = null; render(back ? '.wk-next' : '.wk-prev'); }
    // one pillar over the same dates, and back to all six where she left them
    else if (b.dataset.swap) { one = b.dataset.swap; render(`[data-swap="${one}"]`); }
    else if (b.matches('.wk-all')) leaveOne();
    else if (b.dataset.plan) { closeWeek(true); api.plan(b.dataset.plan); }
    else if (b.matches('.lb-first')) { mode = 'week'; back = 0; one = null; { adding = { d: iso(clock.date), text: '', ps: [] }; } render('#wk-t'); showForm(); }
    // Ahead
    else if (b.dataset.open) { closeWeek(true); api.enter(b.dataset.open); }
    else if (b.dataset.new) { const k = b.dataset.new; ed = k === 'link' ? { list: 'links', a: '', b: '', t: '' } : { list: 'items', kind: k, p: '', ps: [], t: '' }; render('#ah-t, .ah-form button'); showForm(); }
    else if (b.matches('.ah-edit')) { const A = api.store.ahead(), x = A[b.dataset.list].find(i => i.id === b.dataset.id); if (x) { ed = { list: b.dataset.list, ...x, ps: x.ps || [] }; if (x.kind === 'scenario') ed.text = x.lines.map(l => `${l.kind === 'in' ? '+ ' : l.kind === 'maybe' ? '? ' : ''}${l.t}: ${l.n}`).join('\n'); render('#ah-t'); showForm(); } }
    else if (b.matches('.ah-no')) { ed = null; render('.ah-add button'); }
    else if (b.matches('.ah-del')) { const E = ed; ed = null; api.store.removeAhead(E.list, E.id); render('.ah-add button'); }
    else if (b.dataset.one) { readEd(); ed.p = b.dataset.one; render(`[data-one="${ed.p}"]`); }
    else if (b.dataset.many) { readEd(); const k = b.dataset.many, all = [ed.p, ...(ed.ps || [])].filter(Boolean), n = all.indexOf(k); if (n < 0) all.push(k); else all.splice(n, 1); ed.p = all[0] || ''; ed.ps = all.slice(1); render(`[data-many="${k}"]`); }
    else if (b.dataset.two) { readEd(); const k = b.dataset.two; if (ed.a === k) { ed.a = ed.b; ed.b = ''; } else if (ed.b === k) ed.b = ''; else if (!ed.a) ed.a = k; else ed.b = k; render(`[data-two="${k}"]`); }
    else if (b.matches('.ah-ok')) {
      readEd(); const E = { ...ed };
      if (E.kind === 'scenario') E.lines = String(E.text || '').split('\n').map(l => { const m = l.trim().match(/^([+?])?\s*(.*?)\s*[:=]?\s*\$?\s*(-?[\d,]+(?:\.\d+)?)\s*$/); return m && m[2] ? { t: m[2], n: m[3].replace(/,/g, ''), kind: m[1] === '+' ? 'in' : m[1] === '?' ? 'maybe' : 'out' } : null; }).filter(Boolean);
      const id = api.store.saveAhead(E.list, E, clock.date);
      if (!id) { const er = el.querySelector('.ah-err'); er.textContent = E.list === 'links' ? 'Pick two pillars and say what connects them.' : E.kind === 'scenario' ? 'It needs a name, a pillar and at least one line like “Rent: 2400”.' : 'It needs a name and a pillar.'; return; }
      ed = null; render('.ah-add button');
    }
    else if (b.matches('.ah-hide')) { try { localStorage.setItem('tidepool.hidefigures', hid() ? '0' : '1'); } catch (_) { } render('.ah-hide'); }
    else if (b.matches('.wk-row')) { stopSpeaking(); adding = null; oneTop = scroller().scrollTop; oneFrom = b.matches('.lb-name') ? '.lb-name' : '.wk-row'; one = b.dataset.p; render('#wk-name'); scroller().scrollTop = phone() ? Math.min(oneTop, lift()) : 0; rise(); }
    else if (b.matches('.wk-drift')) away(() => api.ritual('drift'));
    else if (b.matches('.wk-sun')) away(() => api.sunday());
    else if (b.matches('.lb-review')) away(() => api.ritual('moon'));
    else if (b.matches('.wk-add')) { { const last = back ? plus(iso(base()), 6 - back * 7) : iso(clock.date); adding = { d: last, text: '', ps: one ? [one] : [] }; } render('#wk-t'); showForm(); }
    else if (b.matches('.wk-addno')) { stopSpeaking(); adding = null; render('.wk-add'); }
    else if (b.dataset.day) { keep(); adding.d = b.dataset.day; render(`[data-day="${adding.d}"]`); }
    else if (b.dataset.pick) { keep(); adding.chose = true; const n = adding.ps.indexOf(b.dataset.pick); if (n < 0) adding.ps.push(b.dataset.pick); else adding.ps.splice(n, 1); render(`[data-pick="${b.dataset.pick}"]`); }
    else if (b.matches('.wk-addok')) { keep(); const A = adding; if (!A.text.trim()) { A.say = 'Write a line first.'; return render('#wk-t'); } if (!A.ps.length) { A.say = 'Pick at least one it tended.'; return render('[data-pick]'); } adding = null; api.store.touch(A.text, A.ps, parse(A.d)); if (A.d === iso(clock.date)) A.ps.forEach(k => api.revive && api.revive(k)); render('.wk-add'); }
  });
  el.addEventListener('change', e => { if (e.target.id === 'lb-from' || e.target.id === 'lb-to') { const f = el.querySelector('#lb-from').value, t = el.querySelector('#lb-to').value; if (f && t) { custom = f <= t ? [f, t] : [t, f]; render('#' + e.target.id); } } });
  // a chart mark under the pointer (or tapped) says what it is, in words, under its chart
  const tip = e => { const m = e.target.closest('[data-tip]'), box = e.target.closest('.lb-fold'); if (box) box.querySelector('.lb-tip').textContent = m ? m.dataset.tip : ''; };
  el.addEventListener('pointerover', tip); el.addEventListener('click', tip);
  addEventListener('keydown', e => { if (on && e.key === 'Escape' && !e.defaultPrevented && !document.body.matches('.in-ritual,.sd-on,.in-focus,.when-open,.do-open')) { e.preventDefault(); if (adding) { adding = null; render('.wk-add'); } else if (ed) { ed = null; render('.ah-add button'); } else if (one) leaveOne(); else closeWeek(); } });
  api.store.on(() => on && !adding && !ed && render()); clock.on(() => on && !adding && !ed && render());   // the minute never redraws a form she is typing in
  let lay = document.body.dataset.layout; new MutationObserver(() => { if (document.body.dataset.layout !== lay) { lay = document.body.dataset.layout; on && render(); } }).observe(document.body, { attributes: true, attributeFilter: ['data-layout'] });
}
