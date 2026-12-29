// Next week's three, worked out from the store with plain rules (docs/sunday-scene.md, "The suggestion").
// This is what the Sunday scene offers with no AI, in the demo, and whenever the AI is slow or wrong.
// No numbers about her, no streaks: it only reads which creatures need water and what she said.
const KEYS = ['lead', 'body', 'voice', 'wealth', 'play', 'home'];
const RANK = { dormant: 0, resting: 1, steady: 2, thriving: 3 };
const CRE = { lead: 'The sea star', body: 'The sea palm', voice: 'The octopus', wealth: 'The abalone', play: 'The anemone', home: 'The hermit crab' };
// the check-in's activities are worded as done; a suggestion for the week ahead says the same thing as something to do
const TODO = { 'moved an idea forward': 'Move one idea forward', 'published something': 'Publish something', 'made a deliberate move': 'Make one deliberate move', 'mentored someone': 'Mentor someone', 'asked for what i need': 'Ask for what I need', 'looked at spending': 'Look at spending', 'built something silly': 'Build something silly', 'tidied one space': 'Tidy one space', 'cooked at home': 'Cook at home' };
const todo = s => TODO[String(s || '').trim().toLowerCase()] || s;
const bare = s => String(s || '').trim().replace(/[.!]+$/, '');
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** A suggestion is usable when it has an anchor and two more, in three different pillars. */
export function valid(g) {
  return !!(g && g.anchor && KEYS.includes(g.anchor.pillar) && g.anchor.text && Array.isArray(g.pulls) && g.pulls.length >= 2
    && g.pulls.slice(0, 2).every(p => p && KEYS.includes(p.pillar) && p.text) && new Set([g.anchor.pillar, ...g.pulls.slice(0, 2).map(p => p.pillar)]).size === 3);
}
/** Trim a suggestion from anywhere to the shape the scene uses. */
export function tidy(g) {
  return { anchor: { pillar: g.anchor.pillar, text: bare(g.anchor.text), smallest: bare(g.anchor.smallest), why: String(g.anchor.why || '').trim() },
    pulls: g.pulls.slice(0, 2).map(p => ({ pillar: p.pillar, text: bare(p.text), ...(p.off ? { off: true } : {}) })),
    moved: (Array.isArray(g.moved) ? g.moved : []).filter(m => m && KEYS.includes(m.pillar) && m.line).slice(0, 3).map(m => ({ pillar: m.pillar, line: String(m.line).trim() })),
    headline: String(g.headline || '').trim() };
}

/** A starting line for one pillar: its next step, something from its activities, or its compass. */
export function freshFor(store, date, k) {
  const acts = store.activities(), a = acts.find(x => x.feeds[0] === k) || acts.find(x => x.feeds.includes(k)) || {}, P = store.panel(k, date);
  const text = todo(bare(P.next)) || todo(a.name) || bare(P.compass) || 'One small thing';
  return { text, smallest: bare(a.small) || text };
}

/** last: last week's priorities from store.lastAnchors(date). answers: her look-back answers, in the same order
    ({ result, next }). Returns { anchor, pulls, moved, headline }. */
export function suggestWeek(store, date, last = [], answers = []) {
  const V = store.vital(date).p, acts = store.activities();
  const act = k => acts.find(a => a.feeds[0] === k) || acts.find(a => a.feeds.includes(k)) || {};
  const panel = {}, P = k => panel[k] || (panel[k] = store.panel(k, date));
  // who needs water most: the driest look first, then the one cared for longest ago
  // (a pillar she just let go of waits at the back: letting go is respected, not undone by the next suggestion)
  const letGo = new Set(last.filter((L, i) => answers[i] && answers[i].next === 'let').map(L => L.p));
  const need = KEYS.slice().sort((a, b) => letGo.has(a) - letGo.has(b) || RANK[V[a].own] - RANK[V[b].own] || (V[a].last || '').localeCompare(V[b].last || ''));
  const slipped = i => { const A = answers[i]; return last[i] && A && (A.result === 'partly' || A.result === 'not' || A.result === 'later') && (A.next === 'carry' || A.next === 'shrink' || (A.next === 'change' && A.to)) ? A.next : null; };
  const piece = (L, how, A) => how === 'change' ? bare(A.to) : how === 'shrink' && L.hasSmall ? bare(L.small) : bare(L.text);
  const fresh = k => freshFor(store, date, k).text;
  const used = new Set(); let anchor;
  const how0 = slipped(0);
  if (how0) {
    const L = last[0]; anchor = { pillar: L.p, text: piece(L, how0, answers[0]), smallest: how0 === 'change' ? '' : bare(how0 === 'shrink' ? act(L.p).small || L.small : L.small), why: how0 === 'change' ? 'Reworded for this week.' : answers[0].result === 'later' ? (how0 === 'shrink' ? 'You set it down on purpose. This is a smaller piece of it.' : 'You set it down on purpose, and chose to bring it back.') : how0 === 'shrink' ? 'It slipped, so this is a smaller piece of it.' : 'It slipped, and you chose to carry it. Same thing, one more week.' };
  } else {
    const k = need[0], dry = V[k].own === 'dormant' || V[k].own === 'resting';
    anchor = { pillar: k, text: fresh(k), smallest: bare(act(k).small) || fresh(k), why: !V[k].last ? 'A place to start. Change it to whatever would make the week count.' : dry ? `${CRE[k]} has gone longest without water.` : `${CRE[k]} had the least of you lately.` };
  }
  used.add(anchor.pillar);
  const pulls = [];
  for (const i of [1, 2]) { const how = slipped(i), L = last[i]; if (how && !used.has(L.p) && pulls.length < 2) { pulls.push({ pillar: L.p, text: piece(L, how, answers[i]) }); used.add(L.p); } }
  for (const k of need) { if (pulls.length >= 2) break; if (used.has(k)) continue; pulls.push({ pillar: k, text: pulls.length ? bare(act(k).small) || fresh(k) : fresh(k) }); used.add(k); }   // at most one heavy thing
  // what else moved this week, in her own lines, from pillars outside the three
  const end = iso(date), from = iso(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 7)), moved = [];
  for (const k of KEYS) {
    if (used.has(k) || moved.length >= 3) continue;
    const t = P(k).traces.find(x => !x.drift && x.d > from && x.d <= end && x.t);
    if (t) moved.push({ pillar: k, line: t.t });
  }
  return { anchor, pulls, moved, headline: anchor.text + '.' };
}
