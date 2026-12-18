// Tidepool's data. The app owns it: one list of dated entries, plus the tide per day and the anchor per week.
// Private data is saved in this browser (localStorage). The sample year (?demo) lives only in memory.
// Preview is a sandbox: while the clock previews a moment, changes go to a copy that is dropped on "Now".
// File format: docs/data-format.md. Words and dates only; nothing here counts.
import { sampleYear } from './sample-2027.js';
import { DEMO } from './time.js';

const KEY = 'tidepool.v1';
export const PILLARS = ['lead', 'body', 'voice', 'wealth', 'play', 'home'];
export const TRACE = { saved: 'Saved line', ink: 'Ink line', wednesday: 'Wednesday note', fullmoon: 'Full moon answer' };
const DAYN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const monday = d => iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)));
const ago = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
// A week's anchors: one or two, each { t, s (smallest version), p (pillar), log: [[date, where it stands]], dropped }.
// Older files hold a single `anchor`; both read the same way.
const anchorsOf = wk => !wk ? [] : wk.anchors ? wk.anchors : wk.anchor ? [wk.anchor] : [];
const stamp = d => `${iso(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
// From Sunday 9 AM (the refresh) the card looks at the week ahead.
const cardWeek = d => d.getDay() === 0 && d.getHours() >= 9 ? iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) : monday(d);
const empty = () => ({ app: 'tidepool', version: 1, entries: [], days: {}, weeks: {} });

// ---------- activities and vitality ----------
// Beth picks activities, never pillars: each activity knows which pillar (or two) it feeds.
export const DEFAULT_ACTIVITIES = [
  { id: 'strength', name: 'Strength session', feeds: ['body'] }, { id: 'pilates', name: 'Pilates', feeds: ['body'] }, { id: 'run-rue', name: 'Run with Rue', feeds: ['body'] },
  { id: 'write15', name: '15 minutes writing', feeds: ['voice'] }, { id: 'idea', name: 'Moved an idea forward', feeds: ['voice'] }, { id: 'publish', name: 'Published something', feeds: ['voice'] },
  { id: 'move', name: 'Made a deliberate move', feeds: ['lead'] }, { id: 'mentor', name: 'Mentored someone', feeds: ['lead'] }, { id: 'ask', name: 'Asked for what I need', feeds: ['lead'] },
  { id: 'money', name: 'Money ritual', feeds: ['wealth'] }, { id: 'spend', name: 'Looked at spending', feeds: ['wealth'] },
  { id: 'outside', name: 'Time outside with someone', feeds: ['play'] }, { id: 'silly', name: 'Built something silly', feeds: ['play'] }, { id: 'pilates-friend', name: 'Pilates with a friend', feeds: ['body', 'play'] },
  { id: 'move-step', name: 'One move step', feeds: ['home'] }, { id: 'tidy', name: 'Tidied one space', feeds: ['home'] }, { id: 'cook', name: 'Cooked at home', feeds: ['home'] },
];
// Each pillar has a hidden vitality, 0 to 1. Care raises it at once; days without care let it fade, by half in about eight days,
// down to a floor, so nothing ever dies. A Small day does not fade. It is never shown as a number: only as one of four looks.
const HALF_LIFE = 8.5, FADE = Math.pow(.5, 1 / HALF_LIFE), FLOOR = .08, GAIN = .34, START = .5;
const lookOf = v => v >= .7 ? 'thriving' : v >= .3 ? 'steady' : v >= .14 ? 'resting' : 'dormant';
// The water each look asks for. The pool's level is the average across all six pillars over the last four days, so it shifts over days, not taps.
export const WATER = { thriving: .74, steady: .60, resting: .44, dormant: .30 };
const CARE = ['tend', 'act'];
const FORCE = new URLSearchParams(location.search).get('looks');   // ?looks=steady holds every pillar at one look (for the reference frame)

function valid(o) { return o && o.app === 'tidepool' && Array.isArray(o.entries) && o.entries.every(e => e && typeof e.d === 'string' && PILLARS.includes(e.p) && typeof e.k === 'string'); }
function read() {
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (valid(o)) { o.days = o.days || {}; o.weeks = o.weeks || {}; return o; } } catch (_) { }
  return empty();
}

let base = null, data = null, problem = null;
const subs = new Set();
const emit = () => { for (const f of subs) f(); };
function persist() {
  if (store.mode !== 'private' || data !== base) return;
  try { localStorage.setItem(KEY, JSON.stringify(base)); problem = null; } catch (e) { problem = 'This browser would not save. Download your data to keep it.'; }
}
const at = d => iso(d);
const mine = (p, kinds, upto) => data.entries.filter(e => e.p === p && kinds.includes(e.k) && e.d <= upto);
const latest = (p, k, upto) => { let r = null; for (const e of data.entries) if (e.p === p && e.k === k && e.d <= upto) r = e; return r; };
// latest value per title for staged lists (idea stages, move steps), in the order titles first appeared
function staged(p, k, upto) { const m = new Map(); for (const e of data.entries) if (e.p === p && e.k === k && e.d <= upto) m.set(e.t, e.x); return [...m]; }

const WEEKLINE = { lead: d => `Leader moments on ${d}.`, body: d => `Strength on ${d}.`, voice: d => `Wrote on ${d}.`, wealth: d => `Money ritual done on ${d}.`, play: d => `Played on ${d}.`, home: d => `Home time on ${d}.` };

export const store = {
  mode: DEMO ? 'demo' : 'private',
  get problem() { return problem; },
  on(f) { subs.add(f); return () => subs.delete(f); },
  load() { base = DEMO ? sampleYear() : read(); if (!base.born) base.born = DEMO ? '2026-11-29' : iso(new Date()); data = base; },
  /** Preview writes to a copy that is dropped when it ends. */
  sandbox(on) { const want = on ? (data === base ? JSON.parse(JSON.stringify(base)) : data) : base; if (want !== data) { data = want; emit(); } },
  get sandboxed() { return data !== base; },

  /** What the surface shows on a given date. */
  today(date) {
    const s = at(date), wk = data.weeks[monday(date)] || {}, A = anchorsOf(wk)[0] || null, st = {};
    for (const p of PILLARS) { const l = latest(p, 'tend', s); st[p] = !l ? 'tucked' : l.d === s ? 'out' : ago(l.d, s) <= 6 ? 'settled' : 'tucked'; }
    return { tide: data.days[s]?.tide ?? 1, st, anchor: A ? { text: A.t, small: A.s || A.t, head: wk.h || A.h || null, dropped: !!(A.dropped && A.dropped <= s) } : null };
  },
  /** Care on a given date: each pillar's look and when it was last cared for, and the pool's water level. No numbers leave here except the level. */
  vital(date) {
    const s = at(date), care = {}; let first = data.born || s;
    for (const e of data.entries) if (CARE.includes(e.k) && e.d <= s) { (care[e.d] = care[e.d] || {})[e.p] = (care[e.d][e.p] || 0) + 1; if (e.d < first) first = e.d; }
    const v = {}, last = {}, lv = []; for (const p of PILLARS) v[p] = START;
    for (let d = parse(first); ; d.setDate(d.getDate() + 1)) {
      const k = iso(d); if (k > s) break; const c = care[k] || {}, small = !!data.days[k]?.small; let sum = 0;
      for (const p of PILLARS) {
        if (c[p]) { v[p] = Math.min(1, v[p] + GAIN + .1 * Math.min(2, c[p] - 1)); last[p] = k; } else if (!small && k !== first) v[p] = Math.max(FLOOR, v[p] * FADE);
        sum += WATER[lookOf(v[p])];
      }
      lv.push(sum / PILLARS.length); if (lv.length > 4) lv.shift();
    }
    const out = { p: {}, level: lv.length ? lv.reduce((a, b) => a + b, 0) / lv.length : WATER.steady };
    for (const p of PILLARS) {
      const look = FORCE in WATER ? FORCE : lookOf(v[p]), l = last[p] || null, n = l ? ago(l, s) : null;
      out.p[p] = { look, last: l, today: l === s, since: l === null ? '' : n === 0 ? 'today' : n === 1 ? 'yesterday' : n < 7 ? DAYN[parse(l).getDay()] : parse(l).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) };
    }
    if (FORCE in WATER) out.level = WATER[FORCE];
    return out;
  },
  /** The activity list: hers once she edits it, the defaults until then. */
  activities() { return data.activities || DEFAULT_ACTIVITIES; },
  /** Log an activity for the day. It feeds each of its pillars. Returns the pillars it fed (none if it was already logged today). */
  log(id, date) {
    const A = this.activities().find(a => a.id === id), s = at(date); if (!A || data.entries.some(e => e.k === 'act' && e.a === id && e.d === s)) return [];
    for (const p of A.feeds) data.entries.push({ d: s, p, k: 'act', a: id, t: A.name }); persist(); emit(); return A.feeds.slice();
  },
  logged(date) { const s = at(date); return data.entries.filter(e => e.k === 'act' && e.d === s).map(e => e.a); },
  /** Small day: she has less to give. Suggestions shrink and nothing fades that day. */
  small(date) { return !!data.days[at(date)]?.small; },
  setSmall(date, on) { const s = at(date), d = data.days[s] = data.days[s] || {}; if (on) d.small = true; else delete d.small; persist(); emit(); },
  /** The anchor card on a given date: the week's anchors ('set'), or the invitation with last week's beneath ('invite'). */
  anchors(date) {
    const s = at(date), tw = cardWeek(date), ahead = tw > s, W = data.weeks[tw];
    const shown = W && (!W.set || W.set <= stamp(date)) ? anchorsOf(W) : [];
    if (shown.length) return { state: 'set', ahead, last: [], items: shown.map((A, i) => {
      const dr = A.dropped && A.dropped <= s ? DAYN[parse(A.dropped).getDay()] : null; let where = '';
      for (const [d, t] of A.log || []) if (d <= s) where = t;
      return { i, text: A.t, small: A.s || A.t, p: A.p || null, dropped: dr, where: dr ? '' : where || (ahead ? 'Starts Monday.' : 'Not started yet.') };
    }) };
    const prev = ahead ? monday(date) : iso(new Date(parse(tw).getTime() - 7 * 864e5 + 36e5));
    return { state: 'invite', ahead, items: [], last: anchorsOf(data.weeks[prev]).map(A => ({ text: A.t, p: A.p || null, done: !!(A.dropped && A.dropped <= s) })) };
  },
  /** One pillar's panel on a given date. */
  panel(p, date) {
    const s = at(date), mon = monday(date), wk = data.weeks[mon];
    let week = wk?.notes?.[p];
    if (!week) { const ds = []; for (const e of data.entries) if (e.p === p && CARE.includes(e.k) && e.d >= mon && e.d <= s) { const n = DAYN[parse(e.d).getDay()]; if (!ds.includes(n)) ds.push(n); } week = ds.length ? WEEKLINE[p](list(ds)) : 'Not yet this week.'; }
    const traces = mine(p, Object.keys(TRACE), s).slice(-80).reverse().map(e => ({ d: e.d, kind: TRACE[e.k], t: e.t }));
    let linked;
    if (p === 'lead') linked = { title: 'Moves made this month', items: mine('lead', ['move'], s).filter(e => e.d.slice(0, 7) === s.slice(0, 7)).map(e => [e.d, e.t]), none: 'None logged this month yet.' };
    else if (p === 'body') { const end = iso(new Date(parse(mon).getTime() + 6 * 864e5)); const w = data.entries.filter(e => e.p === 'body' && e.k === 'workout' && e.d >= mon && e.d <= end); linked = { title: "This week's workouts", note: w.some(e => e.x === 'reset') ? 'From the weekly reset' : null, items: w.map(e => [e.d, e.t]), none: 'No workouts planned this week.' }; }
    else if (p === 'voice') { const st = staged('voice', 'stage', s); linked = { title: 'Ideas by stage', note: st.length ? 'From the Notion Content database' : null, stages: st, none: 'Idea stages show up here once the Notion link is on.' }; }
    else if (p === 'wealth') linked = { title: null, note: 'Nothing else lives here. No balances, ever.' };
    else if (p === 'play') linked = { title: 'Recent outings and builds', items: mine('play', ['outing'], s).slice(-4).reverse().map(e => [e.d, e.t]), none: 'Nothing logged yet.' };
    else linked = { title: 'Move steps, in order', stages: staged('home', 'step', s), none: 'No move steps yet.' };
    return { compass: latest(p, 'compass', s)?.t || '', next: latest(p, 'next', s)?.t || '', week, traces, linked };
  },

  // ---------- writes: dated by the clock, saved unless this is the demo or a preview ----------
  tend(p, date) { const s = at(date); if (data.entries.some(e => e.p === p && e.k === 'tend' && e.d === s)) return; data.entries.push({ d: s, p, k: 'tend' }); persist(); emit(); },
  /** The day's tide check is done. */
  checked(date) { return !!data.days[at(date)]?.check; },
  check(date) { const s = at(date); (data.days[s] = data.days[s] || {}).check = true; persist(); emit(); },
  setTide(date, t) { const s = at(date); (data.days[s] = data.days[s] || {}).tide = t; persist(); emit(); },
  /** Add an anchor to the card's week (two at most). */
  setAnchor(date, text, small, pillar) {
    const w = cardWeek(date), wk = data.weeks[w] = data.weeks[w] || {}, L = anchorsOf(wk).slice(); if (L.length >= 2) return;
    L.push({ t: text, s: small || text, ...(pillar ? { p: pillar } : {}) }); delete wk.anchor; if (L.length === 1) delete wk.h; wk.anchors = L; delete wk.set; persist(); emit();
  },
  drop(date, i = 0) { const A = anchorsOf(data.weeks[cardWeek(date)])[i]; if (!A) return; A.dropped = at(date); persist(); emit(); },
  /** compass or next step: a new dated entry, so the panel can show what was true on any day */
  edit(p, field, text, date) { data.entries.push({ d: at(date), p, k: field, t: text }); persist(); emit(); },
  addLine(p, text, date) { data.entries.push({ d: at(date), p, k: 'saved', t: text }); persist(); emit(); },

  // ---------- files ----------
  exportText() { return JSON.stringify({ ...base, exported: new Date().toISOString() }, null, 1); },
  /** Read a file's JSON. Returns { kind: 'backup' | 'week-plan', apply(), summary } or throws with a plain message. */
  inspect(text) {
    let o; try { o = JSON.parse(text); } catch (_) { throw new Error("That file isn't JSON."); }
    if (valid(o)) return { kind: 'backup', summary: 'a full Tidepool backup', apply: () => { base = { app: 'tidepool', version: 1, born: o.born, activities: o.activities, entries: o.entries, days: o.days || {}, weeks: o.weeks || {} }; if (!base.activities) delete base.activities; if (!base.born) base.born = iso(new Date()); data = base; persist(); emit(); } };
    if (o && o.tidepool === 'week-plan' && /^\d{4}-\d{2}-\d{2}$/.test(o.week || '') && Array.isArray(o.workouts)) {
      return { kind: 'week-plan', summary: 'the week of ' + o.week, apply: () => {
        let n = 0;
        for (const w of o.workouts) { if (!w || !/^\d{4}-\d{2}-\d{2}$/.test(w.date) || !w.title) continue; if (data.entries.some(e => e.k === 'workout' && e.d === w.date && e.t === w.title)) continue; data.entries.push({ d: w.date, p: 'body', k: 'workout', t: String(w.title), x: 'reset' }); n++; }
        data.entries.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0); persist(); emit(); return n > 0;
      } };
    }
    throw new Error("That file isn't a Tidepool backup or a week plan.");
  },
  wipe() { base = empty(); base.born = iso(new Date()); data = base; try { localStorage.removeItem(KEY); } catch (_) { } emit(); },
};
