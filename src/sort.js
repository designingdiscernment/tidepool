// Which of the six a line tends, and the seven things she is likeliest to add today.
// Plain rules, on this device: nothing she writes leaves it. A trace keeps her words whole. She can change any guess.
const KEYS = ['lead', 'body', 'voice', 'wealth', 'play', 'home'];
const RANK = { dormant: 1, resting: .7, steady: 0, thriving: 0 };
// a word matches what begins with it ("mentor", "mentored"); one that ends in ! must match exactly
const WORDS = {
  lead: 'lead led! team mentor crit critique review manager present deck strategy case hire hiring interview feedback meeting stakeholder coach report roadmap delegate decision',
  body: 'gym run running ran strength pilates walk lift yoga workout weights stretch sleep slept nap napped swim swam hike hiking train mat squat snowboard climb dive ski skied skiing surf barre class bike biking cycling tennis dance physio bath! rest! rested massage sauna',
  voice: 'write wrote written writing essay draft publish post newsletter idea blog article edit outline sentence substack podcast',
  wealth: 'money budget invest save saved saving spend spending spent tax taxes bank account bill bills pay paid retire finances',
  play: 'friend dinner lunch brunch game climb party family sister brother mom dad niece nephew trip concert museum movie coffee picnic silly laughed',
  home: 'unpack packed packing tidy tidied clean cook kitchen apartment house lease furniture desk box boxes laundry drawer closet movers garden plants',
};
// words that point somewhere only when nothing clearer is in the line: "moved the essay along" is not about moving house
const WEAK = { voice: 'talk', play: 'call phone date play', home: 'home move moving' };
const L = o => Object.fromEntries(Object.entries(o).map(([k, s]) => [k, s.split(' ')])), STRONG = L(WORDS), SOFT = L(WEAK);
const words = s => String(s).toLowerCase().replace(/’/g, "'").match(/[a-z']+/g) || [];
const is = (x, l) => l.endsWith('!') ? x === l.slice(0, -1) : x === l || (l.length > 3 && x.startsWith(l)) || (l.length > 4 && l.endsWith('e') && x === l.slice(0, -1) + 'ing');
const hits = (w, T) => KEYS.map(k => [k, T[k] ? w.filter(x => T[k].some(l => is(x, l))).length : 0]).filter(x => x[1]);

/** Every creature the words point at (one line can tend several), likeliest first. */
export function guessAll(text) {
  const w = words(text); let h = hits(w, STRONG);
  // "ran the meeting": running something is not a run
  if (h.length > 1 && /\b(ran|run|running) (the|a|an|my|our) /i.test(text)) { const b = w.filter(x => STRONG.body.some(l => is(x, l))); if (b.every(x => /^r[au]n/.test(x))) h = h.filter(x => x[0] !== 'body'); }
  if (!h.length) h = hits(w, SOFT);
  return h.sort((a, b) => b[1] - a[1]).map(x => x[0]);
}
export const guess = text => guessAll(text)[0] || null;

const low = s => words(s).join(' ');
/** Does this line already say that one? */
export const has = (line, name) => (' ' + low(line) + ' ').includes(' ' + low(name) + ' ');
const uniq = a => [...new Set(a)];
/** What she already has words for: her plan's touches, the activity list, and lines she has written before. { t, ps, a? } */
function known(store, date, past) {
  const m = new Map(), put = (t, ps, a, src) => { const k = t.trim().toLowerCase(); if (!k || !ps.length) return; const x = m.get(k); if (x) { x.ps = uniq([...x.ps, ...ps]); x.a = x.a || a; x[src] = true; } else m.set(k, { t: t.trim(), ps: uniq(ps), a, [src]: true }); };
  for (const A of store.activities()) put(A.name, A.feeds, A.id, 'list');
  for (const p of KEYS) for (const x of store.plan(p, date).touches) { put(x.t, [p], undefined, 'plan'); const k = m.get(x.t.trim().toLowerCase()); k.r = k.r || (x.r != null ? [p, x.r] : null); }
  for (const e of past) put(e.t, e.ps, undefined, 'past');
  return m;
}

/** One line, read as one trace: { t, ps, a? }. ps is every pillar it seems to tend, from her own habits and lines first, then plain words. */
export function readTrace(text, store, date) {
  const K = known(store, date, store.recent(date, 120)), t0 = String(text).replace(/\s+/g, ' ').trim().replace(/\.$/, ''), t = t0 ? t0[0].toUpperCase() + t0.slice(1) : '', same = K.get(t.toLowerCase());
  if (same) return { t: same.t, ps: same.ps.slice(), ...(same.a ? { a: same.a } : {}) };
  const said = [...K.values()].filter(x => low(x.t) && has(t, x.t)), g = guessAll(t), sure = hits(words(t), STRONG).length > 0;
  return { t, ps: uniq([...said.flatMap(x => x.ps), ...(sure || !said.length ? g : [])]) };
}

/** The likeliest things to add today, best first: { t, ps, a }. What she plans to do often and has not reached this week, what she
    has written more than once (more so on this weekday), then whoever has waited longest. Two a pillar at most, so the six stay in view.
    skip: lines already left today. It reads up to yesterday, so ticking one never reshuffles the list under her finger. */
export function likely(store, date, skip = [], n = 7) {
  const y = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1, 12), past = store.recent(date, 56), V = store.vital(y).p, monday = date.getDay() === 1;
  const all = [...known(store, date, past).values()], planned = all.some(x => x.plan), rh = {};
  const C = all.map((x, i) => {
    const l = x.t.toLowerCase(), was = past.filter(e => e.t.toLowerCase() === l), same = was.filter(e => new Date(e.d + 'T12:00').getDay() === date.getDay()).length;
    if ((!(planned ? x.plan : x.list) && was.length < 2) || skip.some(t => has(t, x.t))) return null;
    let s = Math.min(3, was.length * .5) + Math.min(1.5, same * .5) + Math.max(...x.ps.map(p => RANK[V[p].look] ?? 0));
    if (x.r) { const [p, j] = x.r, w = monday ? null : (rh[p] = rh[p] || store.rhythm(p, y))[j]; s += !w || !w.n || w.did < w.n ? 1.5 : -1; }
    return { x, s, i };
  }).filter(Boolean).sort((a, b) => b.s - a.s || a.i - b.i);
  const cap = store.small(date) ? 1 : 2, per = {}, pick = [];
  // every pillar gets its likeliest one first, then the rest by likelihood
  for (const p of KEYS) { const c = C.find(c => c.x.ps[0] === p); if (c) { pick.push(c); per[p] = 1; } }
  for (const c of C) { const p = c.x.ps[0]; if (pick.length >= n) break; if (pick.includes(c) || per[p] >= cap) continue; pick.push(c); per[p] = (per[p] || 0) + 1; }
  return pick.slice(0, n).sort((a, b) => b.s - a.s || a.i - b.i).map(c => ({ t: c.x.t, ps: c.x.ps, a: c.x.a }));
}
