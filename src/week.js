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
    return `<li><button type="button" class="wk-row${hold ? ' is-held' : ''}" data-p="${k}" aria-label="${esc(N[k])}. ${fed.length ? 'Fed ' + fed.join(', ') : 'Not fed this week'}${rest ? '. Left out on purpose' : ''}. Open it">
      <span class="wk-id">${img(k, 20)}<b>${esc(N[k])}</b>${hold ? '<em>anchor</em>' : rest ? '<em>resting on purpose</em>' : ''}</span>
      <span class="wk-dots" aria-hidden="true">${S.days.map((v, i) => `<i class="${v ? 'on' : ''}${i === W.todayIx ? ' now' : ''}"></i>`).join('')}</span>${rh ? `<small>${rh}</small>` : ''}</button></li>`;
  }).join('');
  const byDay = {}; for (const t of W.touches) (byDay[t.d] = byDay[t.d] || []).push(t);
  const days = Object.keys(byDay).sort().reverse().map(d => `<h4 class="wk-day">${dayOf(d)}</h4><ul class="wk-tl">${byDay[d].map(t => `<li>${t.ps.map(p => img(p, 16)).join('')}<span>${esc(t.t)}</span></li>`).join('')}</ul>`).join('');
  const add = now && !W.ahead ? addForm(W) : '';
  return { title: W.ahead ? 'Next week' : now ? 'This week' : back === 1 ? 'Last week' : 'The week of ' + parse(W.week).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }), sub: span(W.days), far: Math.min(back, 2), next: !now, html: `    ${W.headline ? `<p class="wk-line">${esc(W.headline)}</p>` : ''}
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
    ${add}` };
}

// ---------- adding something to an earlier day of this week ----------
// Writing into the past is always a deliberate act: she picks the day, and the form says which day it will save to.
let adding = null;   // { d, text, ps }
function addForm(W) {
  if (!adding) return '<button type="button" class="wk-act wk-add">Add something to a day</button>';
  const days = W.days.filter((d, i) => i <= W.todayIx || W.todayIx < 0);
  return `<form class="wk-form" novalidate><p class="wk-lab" id="wk-dl">Which day?</p><div class="lb-chips" role="group" aria-labelledby="wk-dl">${days.map(d => `<button type="button" data-day="${d}" aria-pressed="${adding.d === d}">${dayOf(d).slice(0, 3)}</button>`).join('')}</div>
    <label class="wk-lab" for="wk-t">What did you do?</label><input id="wk-t" class="wk-in" value="${esc(adding.text)}" autocomplete="off">
    <p class="wk-lab" id="wk-pl">Which pillars did it tend?</p><div class="wk-marks" role="group" aria-labelledby="wk-pl">${KEYS.map(k => `<button type="button" data-p="${k}" data-pick="${k}" aria-pressed="${adding.ps.includes(k)}" aria-label="${esc(api.names[k])}" title="${esc(api.names[k])}">${img(k, 20)}</button>`).join('')}</div>
    <p class="wk-cap" aria-live="polite">Saving to ${dayOf(adding.d)}, ${fmt(adding.d)}.</p>
    <div class="wk-frow"><button type="button" class="wk-act wk-addno">Cancel</button><button type="button" class="wk-main wk-addok">Save it</button></div></form>`;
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
const block = (title, sum, chart, table = '') => `<section class="lb-sec"><h3 class="wk-h">${title}</h3>${sum ? `<p class="lb-sum">${sum}</p>` : ''}<details class="lb-fold"${phone() ? '' : ' open'}><summary>Show the chart</summary>${chart}<p class="lb-tip" aria-hidden="true"></p></details>${table ? `<details class="lb-table"><summary>Read it as a list</summary>${table}</details>` : ''}</section>`;
const phone = () => document.body.dataset.layout === 'phone';

/** Statements the records support, and nothing more. No reasons are offered for any of them. */
function insights(R) {
  const out = [], logged = Object.keys(R.days).length;
  if (logged < 3) return ['Not much is written down for this stretch, so there is little to read from it.'];
  const rh = [];
  for (const k of KEYS) for (const r of R.rhythms[k]) { const whole = r.weeks.filter(w => w.whole); if (whole.length >= 3) rh.push({ t: r.t, n: whole.filter(w => w.did > 0).length, of: whole.length }); }
  rh.filter(x => x.n > 0).sort((a, b) => b.n / b.of - a.n / a.of).slice(0, 2).forEach(x => out.push(`${x.t}: logged in ${x.n} of ${plural(x.of, 'week')}.`));
  if (R.shared > 0) out.push(`${R.shared === 1 ? 'One thing' : R.shared + ' things'} you logged tended more than one pillar.`);
  const ends = R.weeks.flatMap(w => w.priorities.map(x => x.end)), later = ends.filter(e => e === 'later').length;
  if (later) out.push(`You set ${later === 1 ? 'one priority' : later + ' priorities'} down on purpose.`);
  return out;
}

function rangePart() {
  const P = period(), R = api.store.range(parse(P.from), parse(P.to), clock.date), N = api.names, B = buckets(P.from, R.to < P.from ? P.from : R.to);
  const unit = { day: 'day', week: 'week', month: 'month' }[B.unit];
  // all six, each on its own row and its own scale of days (a day either has something written for a pillar or it does not)
  // one shared scale for all six (the same measure for each: days with something written), set by the fullest column in view
  let top = 0; for (const k of KEYS) for (const b of B.list) top = Math.max(top, fedIn(R, k, b) / b.max); top = top || 1;
  const six = KEYS.map(k => `<div class="lb-row" data-p="${k}"><span class="wk-id">${img(k, 18)}<b>${esc(N[k])}</b></span><span class="lb-bars" style="--n:${B.list.length}">${B.list.map(b => { const n = fedIn(R, k, b); return `<i data-tip="${esc(N[k])}, ${esc(b.long)}: ${B.unit === 'day' ? (n ? 'something written' : 'nothing written') : 'written on ' + plural(n, 'day')}" style="--h:${n / b.max / top}"${n ? '' : ' class="none"'}></i>`; }).join('')}</span><em>${plural(R.per[k].days, 'day')}</em></div>`).join('');
  const axis = `<div class="lb-row lb-axis" aria-hidden="true"><span></span><span class="lb-bars" style="--n:${B.list.length}">${B.list.map((b, i) => `<i>${B.list.length > 16 && i % 2 ? '' : b.label}</i>`).join('')}</span><em></em></div>`;
  const sixT = `<ul>${KEYS.map(k => `<li>${esc(N[k])}: something written on ${plural(R.per[k].days, 'day')}.</li>`).join('')}</ul>`;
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
  // the calendar: how many of the six have something written each day, one hue from faint to full
  const lvl = d => { const n = R.days[d] ? Object.keys(R.days[d]).length : 0; return n ? (n <= 1 ? 1 : n <= 3 ? 2 : 3) : 0; };
  const tip = d => { const n = R.days[d] ? Object.keys(R.days[d]) : []; return `${dayOf(d)}, ${fmt(d)}: ${n.length ? n.map(k => N[k]).join(', ') : 'nothing written'}`; };
  const start = plus(P.from, -((parse(P.from).getDay() + 6) % 7)); let cal = '';
  if (mode === 'month') { for (let d = start; d <= P.to; d = plus(d, 1)) cal += d < P.from ? '<i class="out"></i>' : `<i class="l${d > R.to ? 'x' : lvl(d)}" data-tip="${esc(tip(d))}">${parse(d).getDate()}</i>`; cal = `<div class="lb-cal month"><b>M</b><b>T</b><b>W</b><b>T</b><b>F</b><b>S</b><b>S</b>${cal}</div>`; }
  else { for (let d = start; d <= R.to; d = plus(d, 1)) cal += d < P.from ? '<i class="out"></i>' : `<i class="l${lvl(d)}" data-tip="${esc(tip(d))}"></i>`; cal = `<div class="lb-calwrap"><div class="lb-cal">${cal}</div></div>`; }
  const calT = `<ul>${B.list.map(b => { let n = 0; for (let d = b.from; d <= b.to; d = plus(d, 1)) if (R.days[d]) n++; return `<li>${esc(b.long)}: something written ${B.unit === 'day' ? (n ? '' : '(nothing)') : 'on ' + plural(n, 'day')}.</li>`; }).join('')}</ul>`;
  const ins = insights(R);
  // the saved monthly review, and the way into it
  let review = '';
  if (mode === 'month') {
    const V = api.store.review(P.ym), has = V && (Object.values(V.answers || {}).some(Boolean) || Object.values(V.pillars || {}).some(Boolean));
    review = `<section class="lb-sec"><h3 class="wk-h">The monthly review</h3>${has ? `<p class="wk-cap">Written ${fmt(V.d)}.</p><dl class="lb-rev">${REVIEW.filter(([q]) => V.answers[q]).map(([q, t]) => `<dt>${t}</dt><dd>${esc(V.answers[q])}</dd>`).join('')}${KEYS.filter(k => V.pillars[k]).map(k => `<dt>${img(k, 16)}${esc(N[k])}</dt><dd>${esc(V.pillars[k])}</dd>`).join('')}</dl>` : `<p class="wk-none">${back ? 'No review was written for this month.' : 'Not written yet. It takes fifteen minutes or so, and every question can be skipped.'}</p>`}
      ${back ? '' : `<button type="button" class="wk-act lb-review">${has ? 'Edit the review' : 'Start the review'}</button>`}</section>`;
  }
  const year = mode === 'year' ? `<section class="lb-sec"><h3 class="wk-h">Where each is heading</h3><ul class="lb-compass">${KEYS.map(k => { const Y = api.store.plan(k, clock.date); return `<li><button type="button" class="wk-row lb-open" data-p="${k}"><span class="wk-id">${img(k, 20)}<b>${esc(N[k])}</b>${Y.phase ? `<em>${esc(Y.phase)}</em>` : ''}</span><small>${esc(Y.compass || 'No compass line yet.')}</small></button></li>`; }).join('')}</ul></section>` : '';
  const html = `${mode === 'history' ? `<div class="lb-chips lb-ranges" role="group" aria-label="Which stretch of time">${RANGES.map(([id, t]) => `<button type="button" data-range="${id}" aria-pressed="${rkey === id}">${t}</button>`).join('')}</div>
      ${rkey === 'custom' ? `<div class="lb-custom"><label>From<input type="date" class="wk-in" id="lb-from" value="${P.from}" max="${iso(clock.date)}"></label><label>To<input type="date" class="wk-in" id="lb-to" value="${P.to}" max="${iso(clock.date)}"></label></div>` : ''}` : ''}
    <ul class="lb-ins">${ins.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <p class="wk-cap">Only what was written down is here. A quiet stretch may just be unlogged.</p>
    ${year}
    ${block(`All six, by ${unit}`, 'Days with something written, for each of the six.', `<div class="lb-six">${axis}${six}</div>`, sixT)}
    ${rhythm}${anch}
    ${block('The calendar', 'Each day is deeper the more of the six have something written.', cal + '<p class="lb-key" aria-hidden="true"><span><i class="l0"></i>Nothing written</span><span><i class="l1"></i>One</span><span><i class="l2"></i>Two or three</span><span><i class="l3"></i>Four or more</span></p>', calT)}
    ${R.milestones.length ? `<section class="lb-sec"><h3 class="wk-h">Milestones</h3><ol class="lb-miles">${R.milestones.map(m => `<li data-p="${m.p}"><span class="wk-when">${fmt(m.d)} · ${esc(N[m.p])}</span><span>${esc(m.t)}</span></li>`).join('')}</ol></section>` : ''}
    ${R.lines.length ? `<section class="lb-sec"><h3 class="wk-h">In your words</h3><ul class="wk-mid">${R.lines.slice(0, 6).map(l => `<li><span class="wk-when">${fmt(l.d)} · ${esc(N[l.p])} · ${l.kind}</span><span>${esc(l.t)}</span></li>`).join('')}</ul></section>` : ''}
    ${review}`;
  return { title: P.title, sub: P.sub, far: P.far, next: P.next, html, arrows: mode !== 'history' };
}

const MODES = [['week', 'Week'], ['month', 'Month'], ['year', 'Year'], ['history', 'History']];
function render(focus) {
  if (!on) return;
  const V = mode === 'week' ? { ...weekPart(), arrows: true } : rangePart(), unit = mode === 'history' ? '' : mode;
  const sc = el.querySelector('.wk-scroll'), top = sc && !focus ? sc.scrollTop : 0;
  document.body.dataset.look = String(V.far); el.dataset.mode = mode;
  el.innerHTML = `<div class="wk-scroll">
    <header class="wk-head"><div><h2 id="wk-name" tabindex="-1">${esc(V.title)}</h2><small>${esc(V.sub)}</small></div>
      <div class="wk-nav">${V.arrows ? `<button type="button" class="wk-prev" aria-label="The ${unit} before" title="The ${unit} before">${ARROW(-1)}</button><button type="button" class="wk-next" aria-label="The ${unit} after" title="The ${unit} after"${V.next ? '' : ' disabled'}>${ARROW(1)}</button>` : ''}<button type="button" class="wk-x" aria-label="Back to today" title="Back to today">${X}</button></div></header>
    <div class="lb-modes" role="tablist" aria-label="How far to look">${MODES.map(([id, t]) => `<button type="button" role="tab" data-mode="${id}" aria-selected="${mode === id}">${t}</button>`).join('')}</div>
    ${V.html}</div>`;
  el.querySelector('.wk-scroll').scrollTop = top;
  if (focus) { const f = el.querySelector(focus); f && f.focus({ preventScroll: true }); }
}

export const weekOpen = () => on;
export const lookMode = () => on ? mode : null;
/** Open the look back at one horizon: 'week', 'month', 'year' or 'history'. */
export function openLook(m = 'week') {
  if (!el) return; mode = m; back = 0; adding = null;
  if (!on) { on = true; el.hidden = false; void el.offsetWidth; document.body.classList.add('in-week'); }
  render('#wk-name');
}
export const openWeek = () => openLook('week');
export function closeWeek(quiet) {
  if (!on) return; on = false; document.body.classList.remove('in-week'); delete document.body.dataset.look;
  setTimeout(() => { if (!on) el.hidden = true; }, 420);
  if (!quiet) { const p = document.querySelector('#chrome .pill'); p && p.focus({ preventScroll: true }); }
}

/** a: { store, names, enter(k), ritual(id), sunday(), revive(k) } */
export function initWeek(a) {
  api = a;
  el = document.createElement('section'); el.id = 'wk'; el.hidden = true; el.setAttribute('aria-labelledby', 'wk-name');
  document.getElementById('page').appendChild(el);
  const veil = document.createElement('div'); veil.id = 'wk-veil'; veil.setAttribute('aria-hidden', 'true'); document.getElementById('page').appendChild(veil);
  const keep = () => { const t = el.querySelector('#wk-t'); if (t && adding) adding.text = t.value; };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.matches('.wk-x')) closeWeek();
    else if (b.dataset.mode) { mode = b.dataset.mode; back = 0; adding = null; render(`[data-mode=${mode}]`); el.querySelector('.wk-scroll').scrollTop = 0; }
    else if (b.dataset.range) { rkey = b.dataset.range; render(`[data-range="${rkey}"]`); }
    else if (b.matches('.wk-prev')) { back = Math.min(back + 1, mode === 'year' ? 5 : 104); adding = null; render('.wk-prev'); }
    else if (b.matches('.wk-next')) { back = Math.max(back - 1, 0); render(back ? '.wk-next' : '.wk-prev'); }
    else if (b.matches('.wk-row')) { closeWeek(true); api.enter(b.dataset.p); }
    else if (b.matches('.wk-drift')) { closeWeek(true); api.ritual('drift'); }
    else if (b.matches('.wk-sun')) { closeWeek(true); api.sunday(); }
    else if (b.matches('.lb-review')) { closeWeek(true); api.ritual('moon'); }
    else if (b.matches('.wk-add')) { adding = { d: iso(clock.date), text: '', ps: [] }; render('#wk-t'); }
    else if (b.matches('.wk-addno')) { adding = null; render('.wk-add'); }
    else if (b.dataset.day) { keep(); adding.d = b.dataset.day; render(`[data-day="${adding.d}"]`); }
    else if (b.dataset.pick) { keep(); const n = adding.ps.indexOf(b.dataset.pick); if (n < 0) adding.ps.push(b.dataset.pick); else adding.ps.splice(n, 1); render(`[data-pick="${b.dataset.pick}"]`); }
    else if (b.matches('.wk-addok')) { keep(); const A = adding; if (!A.text.trim()) return render('#wk-t'); if (!A.ps.length) return render('[data-pick]'); adding = null; api.store.touch(A.text, A.ps, parse(A.d)); if (A.d === iso(clock.date)) A.ps.forEach(k => api.revive && api.revive(k)); render('.wk-add'); }
  });
  el.addEventListener('change', e => { if (e.target.id === 'lb-from' || e.target.id === 'lb-to') { const f = el.querySelector('#lb-from').value, t = el.querySelector('#lb-to').value; if (f && t) { custom = f <= t ? [f, t] : [t, f]; render('#' + e.target.id); } } });
  el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'wk-t') { e.preventDefault(); el.querySelector('.wk-addok').click(); } });
  // a chart mark under the pointer (or tapped) says what it is, in words, under its chart
  const tip = e => { const m = e.target.closest('[data-tip]'), box = e.target.closest('.lb-fold'); if (box) box.querySelector('.lb-tip').textContent = m ? m.dataset.tip : ''; };
  el.addEventListener('pointerover', tip); el.addEventListener('click', tip);
  addEventListener('keydown', e => { if (on && e.key === 'Escape' && !e.defaultPrevented && !document.body.matches('.in-ritual,.sd-on,.in-focus,.when-open,.do-open')) { e.preventDefault(); if (adding) { adding = null; render('.wk-add'); } else closeWeek(); } });
  api.store.on(() => on && !adding && render()); clock.on(() => on && render());
  let lay = document.body.dataset.layout; new MutationObserver(() => { if (document.body.dataset.layout !== lay) { lay = document.body.dataset.layout; on && render(); } }).observe(document.body, { attributes: true, attributeFilter: ['data-layout'] });
}
