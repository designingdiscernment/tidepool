// One sentence about a day, sorted into traces for the six; and the seven things she is likeliest to add today.
// Plain rules, on this device: nothing she writes leaves it. Her own words are kept, only trimmed. She can change any guess.
const KEYS = ['lead', 'body', 'voice', 'wealth', 'play', 'home'];
const RANK = { dormant: 1, resting: .7, steady: 0, thriving: 0 };
const WORDS = {
  lead: 'lead led team mentor crit critique review manager present deck strategy case hire hiring interview feedback meeting stakeholder coach report roadmap delegate decision',
  body: 'gym run running ran strength pilates walk lift yoga workout weights stretch sleep slept nap swim swam hike hiking train mat squat snowboard climb dive ski skied skiing surf barre class bike biking cycling tennis dance physio',
  voice: 'write wrote written writing essay draft publish post newsletter idea blog article edit outline sentence substack podcast',
  wealth: 'money budget invest save saved saving spend spending spent tax taxes bank account bill bills pay paid retire finances',
  play: 'friend dinner lunch brunch game climb party family sister brother mom dad niece nephew trip concert museum movie coffee picnic silly laughed',
  home: 'unpack packed packing tidy tidied clean cook kitchen apartment house lease furniture desk box boxes laundry drawer closet movers garden plants',
};
// words that point somewhere only when nothing clearer is in the line: "moved the essay along" is not about moving house
const WEAK = { voice: 'talk', play: 'call phone date play', home: 'home move moving' };
const L = o => Object.fromEntries(Object.entries(o).map(([k, s]) => [k, s.split(' ')])), STRONG = L(WORDS), SOFT = L(WEAK);
const words = s => String(s).toLowerCase().replace(/’/g, "'").match(/[a-z']+/g) || [];
const is = (x, l) => x === l || (l.length > 3 && x.startsWith(l)) || (l.length > 4 && l.endsWith('e') && x === l.slice(0, -1) + 'ing');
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
const FILL = /^(and|then|also|so|well|um|uh|okay|ok|plus|today|i)(?=[\s,])[\s,]*/i;
const DID = /^(wrote|ran|went|had|made|did|met|gave|took|read|led|saw|sent|cut|got|spent|built|swam|kept|paid|slept|said|told|sat|taught|found|bought|\w+ed)$/;
function clean(s, inList) {
  let t = s.replace(/\s+/g, ' ').trim(), was;
  do { was = t; t = t.replace(FILL, ''); } while (t !== was);
  if (/^did /i.test(t) && inList(t.slice(4))) t = t.slice(4);
  t = t.replace(/[\s,;.]+$/, '').replace(/[\s,]+(and|then|also)$/i, '') || s.trim();
  return t[0].toUpperCase() + t.slice(1);
}

/** Split a sentence (typed or spoken) into traces: [{ t, ps, a? }]. A part that points nowhere stays with the part before it,
    so no words are lost; if nothing points anywhere, there is one trace with no creature, and she is asked. */
export function sortDay(text, store, date) {
  const K = known(store, date, store.recent(date, 120)), names = [...K.values()].map(x => ({ x, l: ' ' + low(x.t) + ' ' })).filter(n => n.l.trim());
  const find = s => { const q = ' ' + low(s) + ' '; return names.filter(n => q.includes(n.l)).sort((a, b) => b.l.length - a.l.length)[0]?.x || null; };
  const read = s => { const k = find(s), g = guessAll(s); return { k, ps: k ? uniq([...k.ps, ...(hits(words(s), STRONG).length ? g : [])]) : g }; };
  const bits = String(text).trim().split(/([.!?;](?=\s|$)|\n|,\s*(?:and\s+)?(?:then\s+)?|\s+(?:and\s+)?then\s+|\s+and\s+(?:also\s+)?|\s+also\s+|\s+plus\s+)/i), out = [];
  let join = '';
  for (let i = 0; i < bits.length; i += 2) {
    const s = bits[i]; if (!s.trim()) { join = bits[i + 1] || join; continue; }
    const R = read(s), cur = out[out.length - 1], hard = /[.!?;\n]|then/i.test(join), w = words(s).filter(x => !/^(and|then|also|i|so|we)$/.test(x))[0] || '';
    const starts = hard || !!R.k || DID.test(w) || hits([w], STRONG).length > 0;   // "Ana and Sam's manager" is one thing; "and wrote a page" is another
    const same = cur && cur.ps.slice().sort().join() === R.ps.slice().sort().join();
    if (cur && !(R.ps.length && cur.ps.length && starts && (!same || hard || R.k || cur.k))) { cur.s += (join || ' ') + s; const N = read(cur.s); cur.ps = N.ps; cur.k = N.k; }
    else out.push({ s, ps: R.ps, k: R.k });
    join = bits[i + 1] || '';
  }
  return out.map(o => { const t = clean(o.s, find), same = K.get(t.toLowerCase()); return { t: same ? same.t : t, ps: o.ps, ...(same && same.a ? { a: same.a } : {}) }; });
}

/** The likeliest things to add today, best first: { t, ps, a }. What she plans to do often and has not reached this week, what she
    has written more than once (more so on this weekday), then whoever has waited longest. Two a pillar at most, so the six stay in view.
    It reads up to yesterday, so ticking one never reshuffles the list under her finger. */
export function likely(store, date, n = 7) {
  const y = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1, 12), past = store.recent(date, 56), V = store.vital(y).p, monday = date.getDay() === 1;
  const all = [...known(store, date, past).values()], planned = all.some(x => x.plan), rh = {};
  const C = all.map((x, i) => {
    const l = x.t.toLowerCase(), was = past.filter(e => e.t.toLowerCase() === l), same = was.filter(e => new Date(e.d + 'T12:00').getDay() === date.getDay()).length;
    if (!(planned ? x.plan : x.list) && was.length < 2) return null;
    let s = Math.min(3, was.length * .5) + Math.min(1.5, same * .5) + Math.max(...x.ps.map(p => RANK[V[p].look] ?? 0));
    if (x.r) { const [p, j] = x.r, w = monday ? null : (rh[p] = rh[p] || store.rhythm(p, y))[j]; s += !w || !w.n || w.did < w.n ? 1.5 : -1; }
    return { x, s, i };
  }).filter(Boolean).sort((a, b) => b.s - a.s || a.i - b.i);
  const cap = store.small(date) ? 1 : 2, per = {}, pick = [];
  // every pillar gets its likeliest one first, then the rest by likelihood
  for (const p of KEYS) { const c = C.find(c => c.x.ps[0] === p); if (c) { pick.push(c); per[p] = 1; } }
  for (const c of C) { const p = c.x.ps[0]; if (pick.length >= n) break; if (pick.includes(c) || per[p] >= cap) continue; pick.push(c); per[p]++; }
  return pick.slice(0, n).sort((a, b) => b.s - a.s || a.i - b.i).map(c => ({ t: c.x.t, ps: c.x.ps, a: c.x.a }));
}
