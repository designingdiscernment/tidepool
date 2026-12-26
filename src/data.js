// Tidepool's data. The app owns it: one list of dated entries, plus the tide per day and the anchor per week.
// Private data is saved on this device first (IndexedDB, src/localdb.js) and synced to the pool when there is one
// (src/sync.js). The app works on one document; src/rows.js turns it into table rows and back.
// The sample year (?demo) lives only in memory and never syncs.
// Preview is a sandbox: while the clock previews a moment, changes go to a copy that is dropped on "Now".
// File format: docs/data-format.md. Words and dates only; nothing here counts.
import { sampleYear } from './sample-2027.js';
import { DEMO } from './time.js';
import { openLocal, TABLES } from './localdb.js';
import { createSync } from './sync.js';
import { toRows, fromRows } from './rows.js';
import { configured, restRemote } from './remote.js';
import { auth } from './auth.js';

const OLD_KEYS = ['tidepool.v2', 'tidepool.v1'];   // where earlier versions kept everything, in localStorage
export const PILLARS = ['lead', 'body', 'voice', 'wealth', 'play', 'home'];
export const TRACE = { saved: 'Saved line', ink: 'Ink line', wednesday: 'Wednesday note', fullmoon: 'Full moon answer' };
const DAYN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const monday = d => iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)));
const ago = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
// A week's priorities, ranked: up to three in `anchors`, each in its own pillar. No. 1 is the anchor.
// Each is { t, s (smallest version; the anchor has one), p (pillar), log: [[date, where it stands]], done (the day it was finished) }.
// The week itself holds `dropped` (the moment it was dropped into the pool on Sunday), `headline` (her words) and
// `sunday` (that Sunday's answers). Older files read the same way: a single `anchor`, one or two anchors,
// `dropped` on an anchor meaning finished, and `set` on the week meaning the Sunday moment.
const anchorsOf = wk => !wk ? [] : wk.anchors ? wk.anchors : wk.anchor ? [wk.anchor] : [];
const fin = A => A.done || A.dropped || null;
const droppedAt = wk => (wk && (wk.dropped || wk.set)) || null;
const headOf = (wk, A) => wk.headline ? [wk.headline, 'The rest can float today.'] : wk.h || A.h || null;
const prevWeek = w => iso(new Date(parse(w).getTime() - 7 * 864e5 + 36e5));
const stamp = d => `${iso(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
// From Sunday 9 AM (the refresh) the card looks at the week ahead.
const cardWeek = d => d.getDay() === 0 && d.getHours() >= 9 ? iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) : monday(d);
const empty = () => ({ app: 'tidepool', version: 1, entries: [], days: {}, weeks: {} });

// ---------- activities and vitality ----------
// Beth picks activities, never pillars: each activity knows which pillar (or two) it feeds.
export const DEFAULT_ACTIVITIES = [
  { id: 'strength', name: 'Strength session', small: 'Ten minutes of strength', feeds: ['body'] }, { id: 'pilates', name: 'Pilates', small: 'Five minutes on the mat', feeds: ['body'] }, { id: 'run-rue', name: 'Run with Rue', small: 'A walk with Rue', feeds: ['body'] },
  { id: 'write15', name: '15 minutes writing', small: 'One sentence', feeds: ['voice'] }, { id: 'idea', name: 'Moved an idea forward', small: 'One note on the idea', feeds: ['voice'] }, { id: 'publish', name: 'Published something', small: 'One paragraph, shared', feeds: ['voice'] },
  { id: 'move', name: 'Made a deliberate move', small: 'One thing said out loud', feeds: ['lead'] }, { id: 'mentor', name: 'Mentored someone', small: 'One kind note to someone', feeds: ['lead'] }, { id: 'ask', name: 'Asked for what I need', small: 'One small ask', feeds: ['lead'] },
  { id: 'money', name: 'Money ritual', small: 'One look at the accounts', feeds: ['wealth'] }, { id: 'spend', name: 'Looked at spending', small: 'One look at this week', feeds: ['wealth'] },
  { id: 'outside', name: 'Time outside with someone', small: 'A walk with someone', feeds: ['play'] }, { id: 'silly', name: 'Built something silly', small: 'Ten minutes of tinkering', feeds: ['play'] }, { id: 'pilates-friend', name: 'Pilates with a friend', small: 'A stretch with a friend', feeds: ['body', 'play'] },
  { id: 'move-step', name: 'One move step', small: 'One email about the move', feeds: ['home'] }, { id: 'tidy', name: 'Tidied one space', small: 'One surface cleared', feeds: ['home'] }, { id: 'cook', name: 'Cooked at home', small: 'One simple meal', feeds: ['home'] },
];
// Each pillar has a hidden vitality, 0 to 1. Care raises it at once; days without care let it fade, by half in about eight days,
// down to a floor, so nothing ever dies. A Small day does not fade. It is never shown as a number: only as one of four looks.
const HALF_LIFE = 8.5, FADE = Math.pow(.5, 1 / HALF_LIFE), FLOOR = .08, GAIN = .34, START = .5;
const lookOf = v => v >= .7 ? 'thriving' : v >= .3 ? 'steady' : v >= .14 ? 'resting' : 'dormant';
// The water each look asks for. The pool's level is the average across all six pillars over the last four days, so it shifts over days, not taps.
export const WATER = { thriving: .74, steady: .60, resting: .44, dormant: .30 };
const CARE = ['tend', 'act'];
const FORCE = new URLSearchParams(location.search).get('looks');   // ?looks=steady holds every pillar at one look (for the reference frame)

/** Walk the days from the pool's start to s. A gesture counts once a day; each logged activity counts.
    Returns looks, last care, the water level, and each pillar's finished rests (drifts): [{ from, to }]. */
function walk(s) {
  const care = {}; let first = data.born || s;
  for (const e of data.entries) if (CARE.includes(e.k) && e.d <= s) { const c = care[e.d] = care[e.d] || {}, q = c[e.p] = c[e.p] || [0, 0]; q[e.k === 'act' ? 1 : 0]++; if (e.d < first) first = e.d; }
  const v = {}, last = {}, lv = [], open = {}, drifts = {}; for (const p of PILLARS) { v[p] = START; drifts[p] = []; }
  for (let d = parse(first); ; d.setDate(d.getDate() + 1)) {
    const k = iso(d); if (k > s) break; const c = care[k] || {}, small = !!data.days[k]?.small; let sum = 0;
    for (const p of PILLARS) {
      const n = c[p] ? Math.max(1, c[p][1]) : 0;
      if (n) { if (open[p]) { drifts[p].push({ from: open[p], to: k }); open[p] = null; } v[p] = Math.min(1, v[p] + GAIN + .1 * Math.min(2, n - 1)); last[p] = k; }
      else if (!small && k !== first) { v[p] = Math.max(FLOOR, v[p] * FADE); if (!open[p] && last[p] && v[p] < .3) open[p] = last[p]; }
      sum += WATER[lookOf(v[p])];
    }
    lv.push(sum / PILLARS.length); if (lv.length > 4) lv.shift();
  }
  const out = { p: {}, drifts, level: lv.length ? lv.reduce((a, b) => a + b, 0) / lv.length : WATER.steady };
  for (const p of PILLARS) {
    const look = FORCE in WATER ? FORCE : lookOf(v[p]), l = last[p] || null, n = l ? ago(l, s) : null;
    out.p[p] = { look, last: l, today: l === s, since: l === null ? '' : n === 0 ? 'today' : n === 1 ? 'yesterday' : n < 7 ? DAYN[parse(l).getDay()] : longDay(l) };
  }
  if (FORCE in WATER) out.level = WATER[FORCE];
  return out;
}
const longDay = k => parse(k).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
// The sample year logs an activity wherever it tended, so the panels have something to show. A few are left as seeds.
const SEEDS = ['ask', 'silly', 'cook', 'pilates-friend'];
function sampleActs(o) {
  const add = [];
  for (const e of o.entries) if (e.k === 'tend') { const L = DEFAULT_ACTIVITIES.filter(a => a.feeds[0] === e.p && !SEEDS.includes(a.id)), d = parse(e.d), w = e.p === 'body' && o.entries.find(x => x.k === 'workout' && x.d === e.d), A = w ? L.find(a => a.id === (/pilates/i.test(w.t) ? 'pilates' : /strength|carries|body/i.test(w.t) ? 'strength' : 'run-rue')) : L[(d.getDate() + d.getMonth() * 3 + e.p.length) % L.length]; add.push({ d: e.d, p: e.p, k: 'act', a: A.id, t: A.name }); }
  o.entries = o.entries.concat(add).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0); return o;
}
function valid(o) { return o && o.app === 'tidepool' && Array.isArray(o.entries) && o.entries.every(e => e && typeof e.d === 'string' && PILLARS.includes(e.p) && typeof e.k === 'string'); }
function readOld() {
  for (const k of OLD_KEYS) try { const o = JSON.parse(localStorage.getItem(k)); if (valid(o)) { o.days = o.days || {}; o.weeks = o.weeks || {}; return o; } } catch (_) { }
  return null;
}
const hasContent = o => !!o && (o.entries.length > 0 || Object.keys(o.days).length > 0 || Object.keys(o.weeks).length > 0);

let base = null, data = null, problem = null;
const subs = new Set();
const emit = () => { for (const f of subs) f(); };

// ---------- the local copy ----------
// `mirror` is every row this device holds, by id, kept in step with IndexedDB. A change to the document is
// worked out as a patch per row (only the fields that changed), written locally at once and queued for the pool.
const OWNED = ['years', 'weeks', 'days', 'entries'];
let local = null, syncer = null, remote = null, device = '', moved = true, flying = 0, stale = false, syncState = { on: false, waiting: 0, stuck: false, at: null };
const mirror = new Map();
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
function write(table, id, patch, ms) {
  const stamp = { written_at: new Date(ms).toISOString(), device }, was = mirror.get(id);
  mirror.set(id, { table, row: { deleted: false, ...(was ? was.row : {}), ...patch, id, ...stamp } });
  flying++;
  local.write(table, id, patch, stamp).then(() => { problem = local.durable ? null : NOSAVE; }, () => { problem = NOSAVE; })
    .then(() => { flying--; if (syncer) syncer.changed(); if (!flying && stale) rebuild(); });
}
const NOSAVE = 'This browser would not save. Download your data to keep it.';
function persist() {
  if (store.mode !== 'private' || data !== base || !local) return;
  const rows = toRows(base), seen = new Set(), now = Date.now(); let i = 0;
  for (const table of OWNED) for (const r of rows[table]) {
    seen.add(r.id); const was = mirror.get(r.id)?.row, patch = {};
    for (const f in r) if (f !== 'id' && !same(r[f], was?.[f])) patch[f] = r[f];
    if (was?.deleted) patch.deleted = false;
    if (!was && table !== 'entries' && !r.anchor && !r.small && r.tide == null && !Object.keys(r.extra || {}).length) continue;   // an empty day or week isn't worth a row
    if (Object.keys(patch).length) write(table, r.id, patch, now + i++);
  }
  for (const [id, m] of mirror) if (OWNED.includes(m.table) && !m.row.deleted && !seen.has(id)) write(m.table, id, { deleted: true }, now + i++);
}
// ---------- the pool ----------
/** Start (or restart) syncing: against the pool when signed in, against nothing when not. */
async function connect() {
  if (syncer) syncer.stop();
  remote = configured() && auth.signedIn ? restRemote({ token: () => auth.token() }) : null;
  syncer = createSync({ local, remote, onRows: absorb, onState: s => { syncState = s; emit(); } });
  if (remote) try { await wipedElsewhere(); } catch (_) { }
  syncer.start(); emit();
}
const forgetPulls = async () => { for (const t of TABLES) await local.setMeta('pulled:' + t, null); };
/** "Delete everything" on one device leaves a dated note on the account. A device that sees a newer note
    than its own clears its local copy too, so deleted entries don't linger there. */
async function wipedElsewhere() {
  const note = (await auth.meta()).wiped_at || '', mine = await local.meta('wiped'), first = (await local.meta('user')) !== auth.user.id;
  if (first) { await local.setMeta('user', auth.user.id); await local.setMeta('wiped', note); return; }   // a device signing in for the first time keeps what it has
  if (note && note > (mine || '')) { await local.clear(); await forgetPulls(); await local.setMeta('wiped', note); mirror.clear(); rebuild(); }
}
/** Rows came in from the pool: take them into the mirror and rebuild the document from it. */
function absorb(changed) { for (const c of changed) mirror.set(c.row.id, c); if (flying) stale = true; else rebuild(); }
function rebuild() {
  stale = false; const boxed = data !== base;
  base = fromRows(mirror.values()); if (!boxed) data = base; emit();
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
  /** Open the local copy (or the sample year) and start syncing. Resolves when the pool can be drawn. */
  async load() {
    if (DEMO) { base = sampleActs(sampleYear()); if (!base.born) base.born = '2026-11-29'; data = base; return; }
    local = await openLocal('tidepool');
    device = await local.meta('device');
    if (!device) { device = (/iPhone|iPad|Android/i.test(navigator.userAgent) ? 'phone' : 'laptop') + '-' + Math.random().toString(36).slice(2, 6); await local.setMeta('device', device); }
    const all = await local.everything(); mirror.clear();
    for (const table in all) for (const row of all[table]) mirror.set(row.id, { table, row });
    moved = !!(await local.meta('moved'));
    base = fromRows(mirror.values()); data = base;
    // A device that kept its pool in localStorage and has nothing here yet: its own entries move house, unasked.
    // Where there is a pool to sign in to, or this device already holds rows, the move is offered in the data menu instead.
    if (!moved) {
      const old = readOld(), auto = hasContent(old) && !mirror.size && !configured();
      if (auto) { base = { ...old, version: 1 }; data = base; persist(); }
      if (auto || !hasContent(old)) { moved = true; await local.setMeta('moved', true); }
    }
    if (!local.durable) problem = NOSAVE;
    await connect();
    auth.on(() => connect());
    document.addEventListener('visibilitychange', () => { if (!document.hidden && remote) wipedElsewhere().catch(() => { }); });
  },
  /** Signing in: is there a pool to sign in to, is this device signed in, and as whom. */
  get canSignIn() { return !DEMO && configured(); },
  get signedIn() { return !DEMO && auth.signedIn; },
  get email() { return auth.user ? auth.user.email : ''; },
  sendCode: email => auth.sendCode(email),
  verify: (email, code) => auth.verify(email, code),
  signOut: () => auth.signOut(),
  /** 'phone' or 'laptop', for "Saved on this phone". */
  get deviceKind() { return device.startsWith('phone') ? 'phone' : 'laptop'; },
  /** Where saving stands, for the save line: { on (there is a pool), waiting (writes not yet there), stuck }. */
  get sync() { return syncState; },
  /** Entries an earlier version left in this browser and that haven't been added to the pool: { from, to } (dates) or null. */
  old() { if (DEMO || moved) return null; const o = readOld(); if (!hasContent(o)) return null; const d = o.entries.map(e => e.d).concat(Object.keys(o.days)).sort(); return { from: d[0], to: d[d.length - 1] }; },
  /** Add them: entries get new ids and join the list; a day or week the pool already has keeps the pool's version. */
  async moveOld() {
    const o = readOld(); if (!hasContent(o) || !local) return false;
    for (const e of o.entries) { const { id, ...rest } = e; base.entries.push(rest); }
    base.entries.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
    for (const k in o.days) if (!base.days[k]) base.days[k] = o.days[k];
    for (const k in o.weeks) if (!base.weeks[k]) base.weeks[k] = o.weeks[k];
    if (o.born && (!base.born || o.born < base.born)) base.born = o.born;
    moved = true; await local.setMeta('moved', true); persist(); emit(); return true;
  },
  /** Is the earlier copy still sitting in this browser's localStorage? */
  hasOldCopy() { return OLD_KEYS.some(k => { try { return localStorage.getItem(k) !== null; } catch (_) { return false; } }); },
  forgetOld() { for (const k of OLD_KEYS) try { localStorage.removeItem(k); } catch (_) { } emit(); },
  /** Preview writes to a copy that is dropped when it ends. */
  sandbox(on) { const want = on ? (data === base ? JSON.parse(JSON.stringify(base)) : data) : base; if (want !== data) { data = want; emit(); } },
  get sandboxed() { return data !== base; },

  /** What the surface shows on a given date. */
  today(date) {
    const s = at(date), wk = data.weeks[monday(date)] || {}, A = anchorsOf(wk)[0] || null, st = {};
    for (const p of PILLARS) { const l = latest(p, 'tend', s); st[p] = !l ? 'tucked' : l.d === s ? 'out' : ago(l.d, s) <= 6 ? 'settled' : 'tucked'; }
    return { tide: data.days[s]?.tide ?? 1, st, anchor: A ? { text: A.t, small: A.s || A.t, head: headOf(wk, A), done: !!(fin(A) && fin(A) <= s) } : null };
  },
  /** Care on a given date: each pillar's look and when it was last cared for, and the pool's water level. No numbers leave here except the level. */
  vital(date) { const w = walk(at(date)); return { p: w.p, level: w.level }; },
  /** The activity list: hers once she edits it, the defaults until then. */
  activities() { return data.activities || DEFAULT_ACTIVITIES; },
  /** Log an activity for the day. It feeds each of its pillars. Returns the pillars it fed (none if it was already logged today). */
  log(id, date) {
    const A = this.activities().find(a => a.id === id), s = at(date); if (!A || data.entries.some(e => e.k === 'act' && e.a === id && e.d === s)) return [];
    for (const p of A.feeds) data.entries.push({ d: s, p, k: 'act', a: id, t: A.name }); persist(); emit(); return A.feeds.slice();
  },
  /** Something in her own words, routed to the pillar she confirmed. */
  logFree(text, p, date) { data.entries.push({ d: at(date), p, k: 'act', a: 'free', t: text }); persist(); emit(); },
  /** A ritual answer about one pillar ('wednesday' or 'fullmoon'): one per pillar per day, so going back and rewording replaces it. */
  note(p, kind, text, date) { const s = at(date), e = data.entries.find(x => x.d === s && x.p === p && x.k === kind && x.r); if (e) e.t = text; else data.entries.push({ d: s, p, k: kind, t: text, r: 1 }); data.entries.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0); persist(); emit(); },
  /** Which rituals are finished for the day, and other answers that belong to the day (the full moon's feelings and theme). */
  day(date) { return data.days[at(date)] || {}; },
  setDay(date, key, val) { const s = at(date); (data.days[s] = data.days[s] || {})[key] = val; persist(); emit(); },
  finish(date, id) { const s = at(date), d = data.days[s] = data.days[s] || {}; d.r = { ...(d.r || {}), [id]: true }; persist(); emit(); },
  finished(date, id) { return !!data.days[at(date)]?.r?.[id]; },
  /** The anchors of the week before the card's week, for the Sunday read-back. */
  lastAnchors(date) {
    const s = at(date), prev = prevWeek(cardWeek(date));
    return anchorsOf(data.weeks[prev]).map((A, i) => { const f = fin(A); let where = ''; for (const [d, t] of A.log || []) if (d <= s) where = t; return { i, rank: i + 1, text: A.t, small: A.s || A.t, hasSmall: !!A.s, p: A.p || null, done: !!(f && f <= s), day: f && f <= s ? DAYN[parse(f).getDay()] : '', where }; });
  },
  /** The card's week as the Sunday scene sees it: its ranked priorities, its headline, when it was dropped, and that Sunday's answers. */
  week(date) {
    const s = at(date), w = cardWeek(date), wk = data.weeks[w] || {};
    return { week: w, dropped: droppedAt(wk), headline: wk.headline || '', sunday: wk.sunday ? JSON.parse(JSON.stringify(wk.sunday)) : null,
      priorities: anchorsOf(wk).map((A, i) => ({ i, rank: i + 1, text: A.t, small: A.s || '', p: A.p || null, done: !!(fin(A) && fin(A) <= s) })) };
  },
  /** Sunday's answers so far, kept on the card's week so the scene can be left and picked up. Merges into what is there. */
  setSunday(date, patch) { const w = cardWeek(date), wk = data.weeks[w] = data.weeks[w] || {}; wk.sunday = { ...(wk.sunday || {}), ...patch }; persist(); emit(); },
  /** The look back: one of last week's priorities did happen. Dated today unless it already has a day. */
  doneLast(date, i) { const A = anchorsOf(data.weeks[prevWeek(cardWeek(date))])[i]; if (!A || fin(A)) return; A.done = at(date); persist(); emit(); },
  /** Drop the anchor: set the card's week in one go. priorities: up to three { p, text, small }, ranked, one per pillar
      (a second one for the same pillar is left out). Returns false if there was nothing to set. */
  dropWeek(date, { priorities = [], headline = '', sunday = null } = {}) {
    const L = [], seen = new Set();
    for (const q of priorities) { const t = (q.text || '').trim(); if (!t || !PILLARS.includes(q.p) || seen.has(q.p) || L.length >= 3) continue; seen.add(q.p); const sm = (q.small || '').trim(); L.push(!L.length ? { t, s: sm || t, p: q.p } : sm ? { t, s: sm, p: q.p } : { t, p: q.p }); }
    if (!L.length) return false;
    const w = cardWeek(date), wk = data.weeks[w] = data.weeks[w] || {};
    wk.anchors = L; delete wk.anchor; delete wk.set; delete wk.h; wk.dropped = stamp(date);
    const h = headline.trim(); if (h) wk.headline = h; else delete wk.headline;
    if (sunday) wk.sunday = { ...(wk.sunday || {}), ...sunday };
    persist(); emit(); return true;
  },
  /** Earlier Sundays, oldest first, for the next suggestion: what the anchor was and what she said about that week afterwards. */
  sundays(date, n = 8) {
    const now = cardWeek(date), out = [];
    for (const w of Object.keys(data.weeks).sort()) {
      if (w >= now) break; const wk = data.weeks[w], A = anchorsOf(wk)[0], after = data.weeks[iso(new Date(parse(w).getTime() + 7 * 864e5 + 36e5))]?.sunday;
      if (!A || (!wk.sunday && !after)) continue;
      out.push({ week: w, anchor: A.t, p: A.p || null, done: !!fin(A), look: after?.last?.[0] || null });
    }
    return out.slice(-n);
  },
  logged(date) { const s = at(date); return data.entries.filter(e => e.k === 'act' && e.d === s).map(e => e.a); },
  /** Small day: she has less to give. Suggestions shrink and nothing fades that day. */
  small(date) { return !!data.days[at(date)]?.small; },
  setSmall(date, on) { const s = at(date), d = data.days[s] = data.days[s] || {}; if (on) d.small = true; else delete d.small; persist(); emit(); },
  /** The anchor card on a given date: the week's anchors ('set'), or the invitation with last week's beneath ('invite'). */
  anchors(date) {
    const s = at(date), tw = cardWeek(date), ahead = tw > s, W = data.weeks[tw];
    const shown = W && (!droppedAt(W) || droppedAt(W) <= stamp(date)) ? anchorsOf(W) : [];
    if (shown.length) return { state: 'set', ahead, last: [], items: shown.map((A, i) => {
      const f = fin(A), dr = f && f <= s ? DAYN[parse(f).getDay()] : null; let where = '';
      for (const [d, t] of A.log || []) if (d <= s) where = t;
      return { i, text: A.t, small: A.s || A.t, p: A.p || null, log: (A.log || []).filter(x => x[0] <= s), done: dr, where: dr ? '' : where || (ahead ? 'Starts Monday.' : 'Not started yet.') };
    }) };
    return { state: 'invite', ahead, items: [], last: anchorsOf(data.weeks[prevWeek(tw)]).map(A => ({ text: A.t, p: A.p || null, done: !!(fin(A) && fin(A) <= s) })) };
  },
  /** One pillar's panel on a given date: today's one action, this week, toward, history, and how it stands in the pool. */
  panel(p, date) {
    const s = at(date), mon = monday(date), wk = data.weeks[mon], end = iso(new Date(parse(mon).getTime() + 6 * 864e5)), W = walk(s), V = W.p[p], small = this.small(date);
    // today: one concrete action. The activity for this pillar that has waited longest; the day picks among ties.
    const acts = this.activities().filter(a => a.feeds.includes(p)), done = this.logged(date), lastOf = {};
    for (const e of data.entries) if (e.k === 'act' && e.p === p && e.d <= s) lastOf[e.a] = e.d;
    const dn = parse(s).getDate(), order = acts.map((a, i) => ({ a, i })).sort((x, y) => (y.a.feeds[0] === p) - (x.a.feeds[0] === p) || (lastOf[x.a.id] || '').localeCompare(lastOf[y.a.id] || '') || ((x.i + dn) % acts.length) - ((y.i + dn) % acts.length)).map(x => x.a);
    const pickA = order.find(a => done.includes(a.id) && lastOf[a.id] === s) || order.find(a => lastOf[a.id]) || order[0];
    const plan = data.entries.find(e => e.p === p && e.k === 'workout' && e.d === s);
    const action = pickA ? { id: pickA.id, name: small ? pickA.small || pickA.name : pickA.name, done: done.includes(pickA.id), note: plan ? 'On the plan today: ' + plan.t + '.' : '' } : null;
    const others = order.filter(a => a !== pickA).map(a => ({ id: a.id, name: a.name, done: done.includes(a.id) }));
    // this week
    const did = []; for (const e of data.entries) if (e.p === p && e.k === 'act' && e.d >= mon && e.d <= s) did.push([e.d, e.t]);
    const tended = []; if (!did.length) for (const e of data.entries) if (e.p === p && e.k === 'tend' && e.d >= mon && e.d <= s) { const n = DAYN[parse(e.d).getDay()]; if (!tended.includes(n)) tended.push(n); }
    const C = this.anchors(date), anchors = C.items.filter(a => a.p === p).map(a => ({ ...a, ahead: C.ahead }));
    const workouts = p === 'body' ? data.entries.filter((e, i, a) => e.p === 'body' && e.k === 'workout' && e.d >= mon && e.d <= end && a.findIndex(x => x.k === 'workout' && x.d === e.d && x.t === e.t) === i) : null;
    // the week as seven days, Monday first: was this pillar cared for (a gesture or an activity)? No totals are kept.
    const days = [0, 0, 0, 0, 0, 0, 0].map(() => false); for (const e of data.entries) if (e.p === p && (e.k === 'act' || e.k === 'tend') && e.d >= mon && e.d <= s) days[(parse(e.d).getDay() + 6) % 7] = true;
    const week = { days, todayIx: (parse(s).getDay() + 6) % 7, note: wk?.notes?.[p] || '', did, tended: tended.length ? WEEKLINE[p](list(tended)) : '', anchors, next: latest(p, 'next', s)?.t || '',
      plan: workouts && workouts.length ? { title: "This week's workouts", note: workouts.some(e => e.x === 'reset') ? 'From the weekly reset' : null, items: workouts.map(e => [e.d, e.t]) } : null };
    // toward
    let linked = null;
    if (p === 'lead') linked = { title: 'Moves made this month', items: mine('lead', ['move'], s).filter(e => e.d.slice(0, 7) === s.slice(0, 7)).map(e => [e.d, e.t]), none: 'None logged this month yet.' };
    else if (p === 'voice') { const st = staged('voice', 'stage', s); linked = { title: 'Ideas by stage', note: st.length ? 'From the Notion Content database' : null, stages: st, none: 'Idea stages show up here once the Notion link is on.' }; }
    else if (p === 'wealth') linked = { title: null, note: 'Nothing else lives here. No balances, ever.' };
    else if (p === 'play') linked = { title: 'Recent outings and builds', items: mine('play', ['outing'], s).slice(-4).reverse().map(e => [e.d, e.t]), none: 'Nothing logged yet.' };
    else if (p === 'home') linked = { title: 'Move steps, in order', stages: staged('home', 'step', s), none: 'No move steps yet.' };
    // history: her own lines, the times it rested and came back, and what has not been started
    const traces = mine(p, Object.keys(TRACE), s).map(e => ({ d: e.d, kind: TRACE[e.k], t: e.t, ritual: e.k === 'wednesday' || e.k === 'fullmoon' }));
    for (const r of W.drifts[p]) traces.push({ d: r.to, kind: 'Came back', t: `Back after resting since ${longDay(r.from)}.`, drift: true });
    traces.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0);
    const ever = new Set(data.entries.filter(e => e.k === 'act' && e.d <= s).map(e => e.a));
    return { look: V.look, since: V.since, today: V.today, back: W.drifts[p].some(r => r.to === s), small, action, others, week, compass: latest(p, 'compass', s)?.t || '', next: week.next, linked,
      traces: traces.slice(0, 80), seeds: acts.filter(a => !ever.has(a.id)).map(a => a.name) };
  },

  /** What one pillar was fed between two dates (inclusive), newest first: her activities (kind ''), her own lines
      (saved, ink, Wednesday, full moon) and the days it came back from a rest. Each is { d, kind, t }. Words and dates only. */
  traces(p, from, to) {
    const a = at(from), b = at(to), out = [];
    data.entries.forEach((e, n) => { if (e.p === p && e.t && e.d >= a && e.d <= b && (e.k === 'act' || e.k in TRACE)) out.push({ d: e.d, kind: e.k === 'act' ? '' : TRACE[e.k], t: e.t, n }); });
    for (const r of walk(b).drifts[p]) if (r.to >= a && r.to <= b) out.push({ d: r.to, kind: 'Came back', t: `Back after resting since ${longDay(r.from)}.`, n: -1 });
    return out.sort((x, y) => x.d < y.d ? 1 : x.d > y.d ? -1 : y.n - x.n).map(({ d, kind, t }) => ({ d, kind, t }));
  },

  // ---------- writes: dated by the clock, saved unless this is the demo or a preview ----------
  tend(p, date) { const s = at(date); if (data.entries.some(e => e.p === p && e.k === 'tend' && e.d === s)) return; data.entries.push({ d: s, p, k: 'tend' }); persist(); emit(); },
  /** The day's tide check is done. */
  checked(date) { return !!data.days[at(date)]?.check; },
  check(date) { const s = at(date); (data.days[s] = data.days[s] || {}).check = true; persist(); emit(); },
  setTide(date, t) { const s = at(date); (data.days[s] = data.days[s] || {}).tide = t; persist(); emit(); },
  /** Add a priority to the card's week by hand (three at most; the first is the anchor). */
  setAnchor(date, text, small, pillar) {
    const w = cardWeek(date), wk = data.weeks[w] = data.weeks[w] || {}, L = droppedAt(wk) && droppedAt(wk) > stamp(date) ? [] : anchorsOf(wk).slice(); if (L.length >= 3) return;
    L.push({ t: text, s: small || text, ...(pillar ? { p: pillar } : {}) }); delete wk.anchor; if (L.length === 1) { delete wk.h; delete wk.headline; } wk.anchors = L; delete wk.set; delete wk.dropped; persist(); emit();
  },
  /** A priority on the card is finished. (This was called "dropped" before the Sunday scene took that word.) */
  markDone(date, i = 0) { const A = anchorsOf(data.weeks[cardWeek(date)])[i]; if (!A) return; A.done = at(date); delete A.dropped; persist(); emit(); },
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
  /** Delete everything: the local copy, its outbox and any earlier copy in localStorage; and, when signed in,
      every row in the pool, for good. Signed in, it needs a signal: it throws and deletes nothing without one. */
  async wipe() {
    if (remote) { await remote.deleteEverything(); const at = new Date().toISOString(); await auth.setMeta({ wiped_at: at }); await local.setMeta('wiped', at); }
    base = empty(); base.born = iso(new Date()); data = base; mirror.clear(); emit();
    for (const k of OLD_KEYS) try { localStorage.removeItem(k); } catch (_) { }
    if (local) { await local.clear(); await forgetPulls(); moved = true; await local.setMeta('moved', true); persist(); }
  },
};
