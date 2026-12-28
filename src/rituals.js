// Guided rituals: short walkthroughs in one glass card, one question at a time.
// The entry point is one button in the nav bar. It reads "Check in" on an ordinary day, and names the bigger
// ritual while its window is open and it has not been done: the Sunday refresh, the Wednesday check, the full moon.
// Every ritual opens with the daily check-in ("Did any of these happen today?"), then goes on.
// Rules: Beth picks activities and creatures, never has to sort her life into pillars. Prompts name the creature.
// Every answer shows in the pool on the spot (the creature's label lights and the water moves). No counts, anywhere.
// The card sits in the left column (a bottom sheet on phones) and the whole pool steps aside so it all stays in view.
import { fieldHTML, wireFields, stopSpeaking } from './speak.js';
import { clock, rituals as windows } from './time.js';
import { mark } from './marks.js';
import { MONTH_ASK, REVIEW } from './week.js';

const KEYS = ['lead', 'body', 'voice', 'wealth', 'play', 'home'];
const CREATURE = { lead: 'the sea star', body: 'the sea palm', voice: 'the octopus', wealth: 'the abalone', play: 'the anemone', home: 'the hermit crab' };
const RANK = { dormant: 0, resting: 1, steady: 2, thriving: 3 };
const TITLE = { check: 'Check in', anchor: 'Drop the anchor', drift: 'Wednesday check', moon: 'Full moon' };
const BTN = { check: 'Check in', anchor: 'Drop<span class="dl"> the anchor</span>', drift: 'Midweek<span class="dl"> check</span>', moon: 'Full moon' };
const SHORT = 8;   // the likeliest few activities first; the rest are one tap away
// Free text gets a suggested creature from plain keyword matching. She confirms or changes it in one tap.
const WORDS = {
  lead: 'lead team mentor crit review manager present deck strategy case hire feedback meeting stakeholder coach report roadmap',
  body: 'gym run ran strength pilates walk lift yoga workout weights stretch sleep swim hike train mat squat snowboard climb dive ski surf barre class',
  voice: 'write wrote writing essay draft publish post newsletter talk idea blog article edit outline sentence',
  wealth: 'money budget invest save saving spend spending tax bank account bill pay retire',
  play: 'friend dinner game climb date party call phone family sister brother mom dad niece nephew play trip concert coffee picnic silly',
  home: 'home move moving unpack tidy clean cook kitchen apartment house lease furniture desk box laundry drawer',
};
export function guess(text) {
  const w = String(text).toLowerCase().match(/[a-z']+/g) || []; let best = null, top = 0;
  for (const k of KEYS) { const L = WORDS[k].split(' '); let n = 0; for (const x of w) if (L.some(l => x === l || (l.length > 3 && x.startsWith(l)))) n++; if (n > top) { top = n; best = k; } }
  return best;
}

/** Every creature the words point at (an activity can tend several), likeliest first. */
export function guessAll(text) {
  const w = String(text).toLowerCase().match(/[a-z']+/g) || [], hit = [];
  for (const k of KEYS) { const L = WORDS[k].split(' '); let n = 0; for (const x of w) if (L.some(l => x === l || (l.length > 3 && x.startsWith(l)))) n++; if (n) hit.push([k, n]); }
  return hit.sort((a, b) => b[1] - a[1]).map(x => x[0]);
}

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const both = a => a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const cap = s => s[0].toUpperCase() + s.slice(1);
const The = k => cap(CREATURE[k]);
const X = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
let api = null, btn = null, card = null, wrap = null, R = null;   // R: the running ritual { id, steps, i, c }
const st = () => api.store, D = () => clock.date;
const V = k => api.vital(k);
const how = k => { const v = V(k); return (v.look === 'dormant' ? 'asleep' : v.look) + ((v.look === 'resting' || v.look === 'dormant') && v.since ? ' since ' + v.since : ''); };
const worstFirst = () => KEYS.slice().sort((a, b) => RANK[V(a).look] - RANK[V(b).look] || (V(a).last || '').localeCompare(V(b).last || ''));
const who = (sel, a = 'who') => `<div class="r-chips r-who">${KEYS.map(k => `<button type="button" data-a="${a}" data-v="${k}" aria-pressed="${sel === k}">${mark(k)}${esc(The(k))}</button>`).join('')}</div>`;
const input = (key, c, ph, label, enter) => `<input class="r-in" data-in="${key}" value="${esc(c.in[key] || '')}" placeholder="${esc(ph)}" aria-label="${esc(label || ph)}"${enter ? ` data-enter="${enter}"` : ''} autocomplete="off">`;
const touch = k => { api.lit(k); api.revive(k); };

// ---------- steps ----------
// A step: { name, lit(c): creature to light, view(c): html, act(c, a, v): handle a tap (return a selector to focus), typing(c, root), leave(c): save on Next }

// The daily touch: "What did you tend today?" One tap is enough, and nothing asks for all six.
// In order: this week's anchors (done, or a step), the quick taps (her plan's daily touches, the pillars that have
// waited longest first; the activity list until she writes a plan), something else in her own words for one creature
// or several, and today so far, where any touch can be taken back.
const activities = {
  name: 'Today',
  enter(c) {
    c.sel = c.sel || [];
    const S = st(), d = D(), quick = [];
    for (const p of worstFirst()) for (const x of S.plan(p, d).touches.slice(0, S.small(d) ? 1 : 3)) quick.push({ t: x.t, p });
    c.quick = quick.length ? quick : null;
    c.order = S.activities().map((a, i) => ({ a, i, r: Math.min(...a.feeds.map(p => RANK[V(p).look])) })).sort((x, y) => x.r - y.r || x.i - y.i).map(x => x.a);
  },
  view(c) {
    const S = st(), d = D(), today = S.touches(d), names = today.map(e => e.t.toLowerCase()), ids = today.map(e => e.a);
    const A = S.anchors(d), open = A.state === 'set' && !A.ahead ? A.items.filter(x => !x.done) : [];
    const anchors = open.length ? `<p class="r-lab">This week’s anchors</p><ul class="r-anch">${open.map(x => `<li${x.p ? ` data-p="${x.p}"` : ''}>${x.p ? mark(x.p) : ''}<span>${esc(x.text)}</span>${c.stepFor === x.i
      ? `<div class="r-row r-stepin">${input('step', c, 'What moved?', 'A step on ' + x.text, 'stepok')}<button type="button" class="r-quiet" data-a="stepok">Save</button></div>`
      : `<span class="r-row"><button type="button" class="r-quiet" data-a="step" data-v="${x.i}">A step</button><button type="button" class="td-ck" data-a="adone" data-v="${x.i}" aria-label="Mark done: ${esc(x.text)}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 12.5l3.4 3.4L17 8.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></span>`}</li>`).join('')}</ul>` : '';
    const src = c.quick ? c.quick.map((q, n) => ({ n, name: q.t, p: q.p, on: names.includes(q.t.toLowerCase()) })) : c.order.map(a => ({ id: a.id, name: a.name, on: ids.includes(a.id) }));
    const list = c.all ? src : src.slice(0, SHORT);
    const chips = list.map(q => `<button type="button" data-a="${q.id ? 'log' : 'quick'}" data-v="${esc(q.id || q.n)}"${q.p ? ` data-p="${q.p}"` : ''} aria-pressed="${q.on}">${q.p ? mark(q.p) : ''}${esc(q.name)}</button>`).join('') + (src.length > SHORT ? `<button type="button" class="r-more" data-a="more" aria-expanded="${!!c.all}">${c.all ? 'Fewer' : 'More'}</button>` : '');
    const free = c.pending ? `<p class="r-q">Who did “${esc(c.pending)}” tend? One or several.</p><div class="r-chips r-who">${KEYS.map(k => `<button type="button" data-a="sel" data-v="${k}" aria-pressed="${c.sel.includes(k)}">${mark(k)}${esc(The(k))}</button>`).join('')}</div><div class="r-row"><button type="button" class="r-quiet" data-a="freeno">Cancel</button></div>`
      : `<div class="r-row r-say">${fieldHTML('r-free', 'Type or say it', c.in.free || '', '')}<button type="button" class="r-quiet" data-a="free">Add</button></div>`;
    const sofar = today.length ? `<p class="r-lab">Today so far</p><ul class="r-sofar">${today.map((e, n) => `<li><span>${e.ps.map(p => mark(p)).join('')}${esc(e.t)}</span><button type="button" class="r-quiet" data-a="undo" data-v="${n}" aria-label="Take back: ${esc(e.t)}">Undo</button></li>`).join('')}</ul>` : '';
    return `<p class="r-step" tabindex="-1">What did you tend today?</p><p class="r-q">One is plenty. Skip it if today was for living.</p>${free}<p class="r-hint" aria-live="polite">${esc(c.hint || '')}</p>${sofar}${anchors}${c.pending ? '' : `<p class="r-lab">Or tap one</p><div class="r-chips">${chips}</div>`}`;
  },
  main: c => c.pending ? { t: 'Add it', a: 'freeok', off: !c.sel.length } : null,   // while it asks who, the one main button answers that
  held: c => !c.pending && !!(c.in.free || '').trim(),   // words typed but not added yet: Done asks who they are for instead of dropping them
  act(c, a, v) {
    const S = st(), d = D();
    if (a === 'more') { c.all = !c.all; return '.r-more'; }
    if (a === 'adone') { const it = S.anchors(d).items[+v]; S.markDone(d, +v); if (it && it.p) touch(it.p); c.hint = 'Done. Marked on the week.'; return '.r-step'; }
    if (a === 'step') { c.stepFor = +v; c.in.step = ''; return '[data-in=step]'; }
    if (a === 'stepok') { const t = (c.in.step || '').trim(); if (!t) return '[data-in=step]'; const it = S.anchors(d).items[c.stepFor]; S.step(d, c.stepFor, t); if (it && it.p) { S.touch(t, [it.p], d); touch(it.p); } c.stepFor = null; c.in.step = ''; c.hint = 'A step, kept. The anchor stays open.'; return '.r-step'; }
    if (a === 'quick') { const q = c.quick[+v], was = S.touches(d).find(e => e.t.toLowerCase() === q.t.toLowerCase()); if (was) { S.removeTouch(d, was.key); c.hint = 'Taken back.'; } else { S.touch(q.t, [q.p], d); touch(q.p); c.hint = `${q.t} tends ${CREATURE[q.p]}.`; } return `[data-a=quick][data-v="${v}"]`; }
    if (a === 'log') { const A = S.activities().find(x => x.id === v), was = S.touches(d).find(e => e.a === v); if (was) { S.removeTouch(d, was.key); c.hint = 'Taken back.'; return `[data-v="${v}"]`; } const fed = S.log(v, d); if (!fed.length) return; fed.forEach(touch); c.hint = `${A.name} tends ${both(fed.map(p => CREATURE[p]))}.`; return `[data-v="${v}"]`; }
    if (a === 'free') { const t = (c.in.free || '').trim(); if (!t) return '[data-in=free]'; c.pending = t; const g = guessAll(t); c.sel = g; return g.length ? '.r-next' : '.r-who button'; }
    if (a === 'sel') { const n = c.sel.indexOf(v); if (n < 0) c.sel.push(v); else c.sel.splice(n, 1); return `.r-who [data-v="${v}"]`; }
    if (a === 'freeno') { c.pending = null; c.sel = []; return '[data-in=free]'; }
    if (a === 'freeok') { if (!c.sel.length) return '.r-who button'; S.touch(c.pending, c.sel, d); c.sel.forEach(touch); c.hint = `${c.pending} tends ${both(c.sel.map(p => CREATURE[p]))}.`; c.pending = null; c.sel = []; c.in.free = ''; return '[data-in=free]'; }
    if (a === 'undo') { const e = S.touches(d)[+v]; if (e) { S.removeTouch(d, e.key); c.hint = 'Taken back.'; } return '.r-step'; }
  },
};

// ----- Sunday refresh -----
const lastWeek = {
  name: 'Last week',
  enter(c) { c.last = st().lastAnchors(D()); c.rev = c.rev || {}; },
  view(c) {
    if (!c.last.length) return `<p class="r-step" tabindex="-1">Last week had no anchor.</p><p class="r-q">A clean start. Nothing to carry.</p>`;
    return `<p class="r-step" tabindex="-1">Last week, read back.</p>` + c.last.map((A, i) => {
      const r = c.rev[i], line = A.done ? `Done. Dropped ${A.day}.` : r === 'carry' ? 'Carried into this week.' : r === 'shrink' ? `Shrunk to: ${A.small}` : r === 'go' ? 'Let go.' : A.where || 'Still open.';
      return `<div class="r-paper"><p class="r-at">${A.p ? mark(A.p) : ''}${esc(A.text)}</p><p class="r-aw">${esc(line)}</p></div>` +
        (A.done || r ? '' : `<div class="r-row"><button type="button" data-a="rev" data-v="${i}:carry">Carry over</button><button type="button" data-a="rev" data-v="${i}:shrink">Shrink it</button><button type="button" data-a="rev" data-v="${i}:go">Let go</button></div>`);
    }).join('') + `<p class="r-hint" aria-live="polite">${esc(c.hint || '')}</p>`;
  },
  act(c, a, v) {
    const [i, what] = v.split(':'), A = c.last[+i]; c.rev[+i] = what;
    if (what === 'carry') st().setAnchor(D(), A.text, A.small, A.p); else if (what === 'shrink') st().setAnchor(D(), A.small, A.small, A.p);
    if (A.p) what === 'go' ? api.lit(A.p) : touch(A.p);
    c.hint = what === 'go' ? 'Let go. Nothing owed.' : A.p ? `${The(A.p)} keeps it for the week ahead.` : 'It comes with you.';
  },
};
const chooseAnchor = {
  name: 'This week',
  lit: c => c.ap || null,
  enter(c) { c.sugs = worstFirst().slice(0, 3).map(k => { const A = st().activities().find(a => a.feeds[0] === k); return A ? { k, t: A.name, s: A.small || A.name } : null; }).filter(Boolean); },
  view(c) {
    const M = st().anchors(D()), items = M.state === 'set' ? M.items.filter(a => !a.done) : [];
    const have = items.length ? `<div class="r-paper">${items.map(a => `<p class="r-at">${a.p ? mark(a.p) : ''}${esc(a.text)}</p><p class="r-aw">Smallest version: ${esc(a.small)}</p>`).join('')}</div>` : '';
    if (items.length >= 3) return `<p class="r-step" tabindex="-1">Three. That is the week.</p>${have}`;
    const smallPh = c.ap ? (st().activities().find(a => a.feeds[0] === c.ap) || {}).small || 'The version for a small day' : 'The version for a small day';
    return `<p class="r-step" tabindex="-1">${items.length ? 'One more, or leave it at one?' : 'What does a successful and realistic week look like?'}</p>${have}
      ${input('at', c, items.length ? 'A second big thing' : 'One big thing for the week', 'Anchor', 'set')}
      ${!c.in.at ? `<div class="r-chips r-sug">${c.sugs.map((s, i) => `<button type="button" data-a="sug" data-v="${i}">For ${CREATURE[s.k]}: ${esc(s.t)}</button>`).join('')}</div>` : ''}
      <p class="r-q r-whoq">${c.ap ? `It belongs to ${CREATURE[c.ap]}.` : 'Whose is it?'}</p>${who(c.ap)}
      ${input('as', c, smallPh, 'Its smallest version', 'set')}
      <div class="r-row"><button type="button" class="r-yes" data-a="set">Set this anchor</button></div><p class="r-hint" aria-live="polite">${esc(c.hint || '')}</p>`;
  },
  typing(c, root) {   // suggest the creature as she types, without redrawing the field
    const sug = root.querySelector('.r-sug'); if (sug) sug.hidden = !!c.in.at;
    if (c.apPicked) return; const g = guess(c.in.at || ''); if (g === c.ap) return; c.ap = g;
    root.querySelectorAll('.r-who button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === g)));
    const q = root.querySelector('.r-whoq'); if (q) q.textContent = g ? `It sounds like ${CREATURE[g]}.` : 'Whose is it?'; api.lit(g);
  },
  act(c, a, v) {
    if (a === 'sug') { const s = c.sugs[+v]; c.in.at = s.t; c.in.as = s.s; c.ap = s.k; c.apPicked = true; return '[data-in=at]'; }
    if (a === 'who') { c.ap = v; c.apPicked = true; return `.r-who [data-v="${v}"]`; }
    if (a === 'set') {
      const t = (c.in.at || '').trim(); if (!t) { c.hint = 'Name the one big thing first.'; return '[data-in=at]'; }
      if (!c.ap) { c.hint = 'Pick who it belongs to.'; return '.r-who button'; }
      const small = (c.in.as || '').trim() || (st().activities().find(x => x.feeds[0] === c.ap) || {}).small || t;
      st().setAnchor(D(), t, small, c.ap); touch(c.ap); c.hint = `Set. ${The(c.ap)} holds it.`; c.in.at = c.in.as = ''; c.ap = null; c.apPicked = false;
    }
  },
};
const weekSet = {
  name: 'Set',
  view() {
    const M = st().anchors(D()), items = M.state === 'set' ? M.items.filter(a => !a.done) : [];
    return items.length ? `<p class="r-step" tabindex="-1">The week is set.</p><div class="r-paper">${items.map(a => `<p class="r-at">${a.p ? mark(a.p) : ''}${esc(a.text)}</p>`).join('')}</div><p class="r-q">Everything else can float.</p>`
      : `<p class="r-step" tabindex="-1">No anchor this week.</p><p class="r-q">That is allowed. The pool can wait.</p>`;
  },
};

// ----- Wednesday check -----
const goingWell = {
  name: 'Going well', lit: c => c.well || null,
  view(c) {
    const ks = worstFirst().reverse();
    return `<p class="r-step" tabindex="-1">What's moving?</p><div class="r-chips r-who r-col">${ks.map(k => `<button type="button" data-a="well" data-v="${k}" aria-pressed="${c.well === k}">${mark(k)}${esc(The(k))}<i>${V(k).look}</i></button>`).join('')}</div>
      ${c.well ? input('well', c, `A line about ${CREATURE[c.well]}, if you like`, 'What is going well', 'next') : ''}`;
  },
  act(c, a, v) { c.well = v; return '[data-in=well]'; },
  leave(c) { if (c.well) { st().note(c.well, 'wednesday', (c.in.well || '').trim() || 'Going well.', D()); st().tend(c.well, D()); touch(c.well); } },
};
const drifting = {
  name: 'Drifting', lit: c => c.drift && c.drift !== 'none' ? c.drift : null,
  view(c) {
    const ks = worstFirst().filter(k => k !== c.well);
    return `<p class="r-step" tabindex="-1">What's drifting?</p><div class="r-chips r-who r-col">${ks.map(k => `<button type="button" data-a="drift" data-v="${k}" aria-pressed="${c.drift === k}">${mark(k)}${esc(The(k))}<i>${esc(how(k))}</i></button>`).join('')}<button type="button" class="r-more" data-a="drift" data-v="none" aria-pressed="${c.drift === 'none'}">Nothing is drifting</button></div>
      ${c.drift && c.drift !== 'none' ? input('drift', c, `What pulled you away from ${CREATURE[c.drift]}?`, 'What is drifting', 'next') : ''}`;
  },
  act(c, a, v) { c.drift = v; return v === 'none' ? '.r-next' : '[data-in=drift]'; },
  leave(c) { if (c.drift && c.drift !== 'none') st().note(c.drift, 'wednesday', (c.in.drift || '').trim() || 'Drifting.', D()); },
};
const reset = {
  name: 'Reset', lit: c => c.drift && c.drift !== 'none' ? c.drift : null,
  skip: c => !c.drift || c.drift === 'none',
  view(c) {
    const k = c.drift, acts = st().activities().filter(a => a.feeds.includes(k)), done = st().logged(D());
    const opt = (v, t) => `<button type="button" data-a="way" data-v="${v}" aria-pressed="${c.way === v}">${t}</button>`;
    let more = '';
    if (c.way === 'now') more = `<p class="r-q">Pick one. It counts in full.</p><div class="r-chips">${acts.map(a => `<button type="button" data-a="log" data-v="${esc(a.id)}" aria-pressed="${done.includes(a.id)}">${esc(a.small || a.name)}</button>`).join('')}</div>`;
    else if (c.way === 'thu') more = `<div class="r-row">${input('thu', c, 'One thing for Thursday to Saturday', 'One adjustment for Thursday to Saturday', 'thu')}<button type="button" class="r-quiet" data-a="thu">Save</button></div>`;
    return `<p class="r-step" tabindex="-1">Where does ${CREATURE[k]} need a reset?</p><div class="r-chips r-col">${opt('now', 'Its smallest version, today')}${opt('thu', 'One thing for Thursday to Saturday')}${opt('rest', 'Let it rest this week')}</div>${more}<p class="r-hint" aria-live="polite">${esc(c.hint || '')}</p>`;
  },
  act(c, a, v) {
    const k = c.drift;
    if (a === 'way') { c.way = v; c.hint = ''; if (v === 'thu' && !c.in.thu) c.in.thu = (st().activities().find(x => x.feeds[0] === k) || {}).small || ''; if (v === 'rest') { st().note(k, 'wednesday', ((c.in.drift || '').trim() || 'Drifting.') + ' Letting it rest this week.', D()); api.lit(k); c.hint = `${The(k)} rests. It will be whole when you come back.`; } return v === 'thu' ? '[data-in=thu]' : `[data-v="${v}"]`; }
    if (a === 'log') { const A = st().activities().find(x => x.id === v), fed = st().log(v, D()); if (!fed.length) return; fed.forEach(touch); c.hint = `${A.small || A.name} feeds ${both(fed.map(p => CREATURE[p]))}.`; return `[data-v="${v}"]`; }
    if (a === 'thu') { const t = (c.in.thu || '').trim(); if (!t) return '[data-in=thu]'; st().edit(k, 'next', t, D()); api.lit(k); c.hint = `Saved as ${CREATURE[k]}'s next step.`; return '.r-next'; }
  },
};

// Midweek, after the creatures: has the room changed, and one change to the plan before Sunday.
// Every change is recorded on the week (store.changeWeek) and the first wording is kept, so the decision can be read later.
const CAPW = { more: 'A lot', usual: 'A usual week', low: 'Not much' };
const capNow = {
  name: 'Capacity',
  enter(c) { c.cap0 = c.cap0 ?? (st().week(D()).sunday?.capacity || ''); c.cap = c.cap || ''; },
  view(c) {
    return `<p class="r-step" tabindex="-1">Has your capacity changed?</p>${c.cap0 ? `<p class="r-q">On Sunday: ${CAPW[c.cap0].toLowerCase()}.</p>` : ''}
      <div class="r-chips r-col"><button type="button" data-a="cap" data-v="same" aria-pressed="${c.cap === 'same'}">About the same</button><button type="button" data-a="cap" data-v="low" aria-pressed="${c.cap === 'low'}">Less than I thought</button><button type="button" data-a="cap" data-v="more" aria-pressed="${c.cap === 'more'}">More than I thought</button></div>
      ${c.cap && c.cap !== 'same' ? input('capnote', c, 'What changed, if you want to say', 'What changed', 'next') : ''}`;
  },
  act(c, a, v) { c.cap = v; return v === 'same' ? '.r-next' : '[data-in=capnote]'; },
  leave(c) { if (c.cap && c.cap !== 'same' && !c.capSaved) { st().changeWeek(D(), { kind: 'capacity', text: c.cap, note: c.in.capnote || '' }); c.capSaved = true; } },
};
const oneChange = {
  name: 'One change', lit: c => c.chP || null,
  skip: () => { const A = st().anchors(D()); return A.state !== 'set' || A.ahead; },
  view(c) {
    const A = st().anchors(D()), items = A.items, x = c.chI != null ? items[c.chI] : null;
    const rows = items.map(it => `<li${it.p ? ` data-p="${it.p}"` : ''}>${it.p ? mark(it.p) : ''}<span>${esc(it.text)}<small>${esc(it.done ? 'Done ' + it.done + '.' : it.where)}</small></span>${it.done ? '' : `<span class="r-row"><button type="button" class="r-quiet" data-a="pick" data-v="${it.i}" aria-expanded="${c.chI === it.i}">Change</button></span>`}</li>`).join('');
    let more = '';
    if (x && !x.done) {
      const opt = (v, t) => `<button type="button" data-a="how" data-v="${v}" aria-pressed="${c.how === v}">${t}</button>`;
      more = `<p class="r-q">${esc(x.text)}</p><div class="r-chips r-col">${opt('reduce', 'Make it smaller')}${opt('replace', 'Swap it for something else')}${opt('defer', 'Set it down for now')}</div>
        ${c.how === 'reduce' || c.how === 'replace' ? `<div class="r-row r-stepin">${input('chg', c, c.how === 'reduce' ? 'The smaller version' : 'What takes its place', 'The new wording', 'chgok')}<button type="button" class="r-quiet" data-a="chgok">Save</button></div>` : ''}`;
    }
    return `<p class="r-step" tabindex="-1">One change before Sunday.</p><p class="r-q">Or keep the plan. Both are fine.</p><ul class="r-anch r-plan">${rows}</ul>${more}
      ${input('wnote', c, 'A note for later, if you like', 'A note about this week', 'next')}<p class="r-hint" aria-live="polite">${esc(c.hint || '')}</p>`;
  },
  act(c, a, v) {
    const S = st(), d = D(), items = S.anchors(d).items;
    if (a === 'pick') { c.chI = c.chI === +v ? null : +v; c.how = null; c.chP = c.chI != null ? items[c.chI].p : null; return c.chI != null ? '[data-a=how]' : `[data-a=pick][data-v="${v}"]`; }
    if (a === 'how') { const x = items[c.chI]; c.how = v; if (v === 'defer') { S.changeWeek(d, { kind: 'defer', i: c.chI }); c.changed = true; c.hint = 'Set down for now, on purpose. Sunday will ask about it.'; c.chI = null; c.how = null; return '.r-step'; } c.in.chg = v === 'reduce' && x.small !== x.text ? x.small : ''; return '[data-in=chg]'; }
    if (a === 'chgok') { const t = (c.in.chg || '').trim(); if (!t) return '[data-in=chg]'; S.changeWeek(d, { kind: c.how, i: c.chI, text: t }); c.changed = true; c.hint = c.how === 'reduce' ? 'Smaller now. The first version is kept on the week.' : 'Swapped. The first version is kept on the week.'; c.chI = null; c.how = null; c.in.chg = ''; return '.r-step'; }
  },
  leave(c) { if (c.planSaved) return; const n = (c.in.wnote || '').trim(); if (n) st().changeWeek(D(), { kind: 'note', note: n }); else if (!c.changed) st().changeWeek(D(), { kind: 'keep' }); c.planSaved = true; },
};

// ----- Full moon -----
const FEEL = ['playful', 'peaceful', 'inspired'], OFTEN = ['Most days', 'Some days', 'Rarely'];
// one feeling a screen; the answers are rows, like the Sunday scene's
const feeling = f => ({
  name: cap(f),
  enter(c) { c.feel = c.feel || { ...(st().day(D()).feel || {}) }; },
  view(c) { return `<p class="r-step" tabindex="-1">How often did you feel ${f} this month?</p><div class="r-chips r-col">${OFTEN.map(o => `<button type="button" data-a="feel" data-v="${o}" aria-pressed="${c.feel[f] === o}">${o}</button>`).join('')}</div>`; },
  act(c, a, v) { c.feel[f] = v; st().setDay(D(), 'feel', { ...c.feel }); return `[data-v="${v}"]`; },
});
// The month at a glance before any question: what was written for each pillar, and how the weeks' anchors ended.
// The monthly review is a place she digs, so plain counts of days are allowed here. Nothing is scored.
const ym = () => { const d = D(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const monthGlance = {
  name: 'The month',
  view() {
    const d = D(), R = st().range(new Date(d.getFullYear(), d.getMonth(), 1), d, d), ends = R.weeks.flatMap(w => w.priorities.map(x => x.end)), n = e => ends.filter(x => x === e).length;
    const parts = [['done', 'done'], ['partly', 'partly'], ['later', 'set down on purpose'], ['gone', 'let go'], ['open', 'left open'], ['now', 'still open']].filter(([e]) => n(e)).map(([e, t]) => `${n(e)} ${t}`);
    return `<p class="r-step" tabindex="-1">First, the month as it was written.</p><ul class="r-anch r-plan">${KEYS.map(k => `<li data-p="${k}">${mark(k)}<span>${esc(api.names[k])}<small>${R.per[k].days ? `Something written on ${R.per[k].days} ${R.per[k].days === 1 ? 'day' : 'days'}.` : 'Nothing written. That may just mean unlogged.'}</small></span></li>`).join('')}</ul>
      ${ends.length ? `<p class="r-q">Anchors: ${parts.join(', ')}.</p>` : ''}${R.milestones.length ? `<p class="r-q">Milestones: ${R.milestones.map(m => esc(m.t)).join('; ')}.</p>` : ''}`;
  },
};
// The seven questions, all on one screen. Tap one to answer it; every one can be skipped. Saved as the month's review.
const reviewQs = {
  name: 'Looking back',
  enter(c) { if (!c.revIn) { c.revIn = true; const V = st().review(ym()); for (const [q] of REVIEW) if (c.in['q_' + q] == null) c.in['q_' + q] = V?.answers?.[q] || ''; } },
  view(c) {
    return `<p class="r-step" tabindex="-1">Looking back on the month.</p><p class="r-q">Answer any. Skip the rest.</p><div class="r-chips r-col r-qs">${REVIEW.map(([q, t]) => c.q === q
      ? `<div class="r-qopen"><p class="r-lab">${t}</p><textarea class="r-in r-ta" data-in="q_${q}" rows="3" aria-label="${esc(t)}">${esc(c.in['q_' + q] || '')}</textarea></div>`
      : `<button type="button" data-a="q" data-v="${q}">${t}${(c.in['q_' + q] || '').trim() ? '<i>answered</i>' : ''}</button>`).join('')}</div>`;
  },
  act(c, a, v) { c.q = v; return `[data-in="q_${v}"]`; },
  leave(c) { const answers = {}; for (const [q] of REVIEW) answers[q] = (c.in['q_' + q] || '').trim(); st().setReview(ym(), { answers }, D()); },
};
const moonPillar = k => ({
  name: api.names[k], lit: () => k,
  enter(c) { c.next0 = c.next0 || {}; if (!(k in c.next0)) { c.next0[k] = st().panel(k, D()).next || ''; if (c.in['m_' + k] == null) c.in['m_' + k] = st().review(ym())?.pillars?.[k] || ''; } },
  view(c) {
    const nx = c.next0[k], ch = c['ch_' + k] || (nx ? 'keep' : ''), opt = (v, t) => `<button type="button" data-a="ch" data-v="${v}" aria-pressed="${ch === v}">${t}</button>`;
    return `<p class="r-step" tabindex="-1">${esc(MONTH_ASK[k])}</p><p class="r-q">${esc(api.names[k])}, ${CREATURE[k]}: ${esc(how(k))}.</p>
      ${input('m_' + k, c, 'A sentence is enough', `${api.names[k]}: ${MONTH_ASK[k]}`, 'next')}
      ${nx ? `<p class="r-q">Its next step: “${esc(nx)}”</p><div class="r-chips">${opt('keep', 'Keep')}${opt('shift', 'Shift')}${opt('go', 'Let go')}</div>` : `<p class="r-q">No next step set.</p>`}
      ${!nx || ch === 'shift' ? input('n_' + k, c, 'One small next step', `Next step for ${api.names[k]}`, 'next') : ''}`;
  },
  act(c, a, v) { c['ch_' + k] = v; return v === 'shift' ? `[data-in="n_${k}"]` : `[data-v="${v}"]`; },
  leave(c) {
    const t = (c.in['m_' + k] || '').trim(), n = (c.in['n_' + k] || '').trim(), ch = c['ch_' + k], nx = c.next0[k];
    if (t) { st().note(k, 'fullmoon', t, D()); st().tend(k, D()); touch(k); }
    st().setReview(ym(), { pillars: { [k]: t } }, D());
    if ((ch === 'shift' || !nx) && n && n !== nx) { st().edit(k, 'next', n, D()); c.next0[k] = n; }
    else if (ch === 'go' && nx) { st().edit(k, 'next', '', D()); c.next0[k] = ''; }
  },
});
const theme = {
  name: 'Next month',
  enter(c) { if (c.in.theme == null) c.in.theme = st().day(D()).theme || ''; },
  view(c) { return `<p class="r-step" tabindex="-1">One find from this month, and a word for the next.</p>${input('find', c, 'One thing worth keeping', 'One find for the month')}${input('theme', c, "Next month's theme", "Next month's theme", 'next')}<p class="r-q">It settles into the pool when you finish.</p>`; },
  leave(c) { const f = (c.in.find || '').trim(), t = (c.in.theme || '').trim(); if (f) st().setDay(D(), 'find', f); if (t) st().setDay(D(), 'theme', t); },
};

const FLOW = {
  check: () => [activities],
  anchor: () => [activities, lastWeek, chooseAnchor, weekSet],
  drift: () => [activities, goingWell, drifting, reset, capNow, oneChange],
  moon: () => [activities, monthGlance, reviewQs, ...FEEL.map(feeling), ...KEYS.map(moonPillar), theme],
};

// ---------- the card ----------
/** Which ritual the nav button offers now: the biggest open one that is not done, else the daily check-in. */
function due() { const w = windows(D()), f = id => st().finished(D(), id); return w.moon && !f('moon') ? 'moon' : w.anchor && !f('anchor') ? 'anchor' : w.drift && !f('drift') ? 'drift' : 'check'; }
function label() { if (!btn) return; const id = due(); btn.innerHTML = BTN[id]; btn.setAttribute('aria-label', TITLE[id]); btn.classList.toggle('due', id !== 'check'); document.querySelectorAll('.anchor .a-rit.main').forEach(b => { b.textContent = TITLE[id]; }); }
/** What the ritual entry reads now (the anchor card carries the same button). */
export const ritualLabel = () => api ? TITLE[due()] : TITLE.check;

function render(focus) {
  if (!R) return; const s = R.steps[R.i], c = R.c, last = !R.steps.slice(R.i + 1).some(x => !x.skip || !x.skip(c)), many = R.steps.length > 1;
  // the same parts as the Sunday scene: a head tile (where you are, the way out), one question, and a pinned row with Back left and the main button right
  const live = R.steps.map((x, i) => ({ x, i })).filter(o => o.i === R.i || !o.x.skip || !o.x.skip(c)), lit = s.lit ? s.lit(c) : null;
  const dots = many ? `<ol class="r-where" aria-label="Step ${live.findIndex(o => o.i === R.i) + 1} of the ritual: ${esc(s.name)}"${lit ? ` data-p="${lit}"` : ''}>${live.map(o => `<li class="${o.i < R.i ? 'done' : o.i === R.i ? 'now' : ''}"${o.i === R.i ? ' aria-current="step"' : ''}><i></i></li>`).join('')}</ol>` : '';
  const m = s.main && s.main(c);
  card.innerHTML = `<div class="tp-tile r-head"><p class="r-kick">${R.title || TITLE[R.id] + (many ? ` · ${esc(s.name)}` : '')}</p>${dots}<button type="button" class="r-x r-close" aria-label="${many ? 'Finish later. It keeps your answers.' : 'Close'}" title="${many ? 'Finish later' : 'Close'}">${X}</button></div>
    <div class="tp-tile r-tile">${s.view(c)}</div>
    <div class="r-acts">${R.i > 0 ? '<button type="button" class="r-back">Back</button>' : ''}<button type="button" class="r-next r-done"${m && m.off ? ' disabled' : ''}>${m ? m.t : last ? 'Done' : 'Next'}<kbd aria-hidden="true">↵</kbd></button></div>`;
  const say = card.querySelector('#r-free'); if (say) { say.dataset.in = 'free'; wireFields(card, () => { if (R && R.steps[R.i] === s) render(s.act(c, 'free')); }); }
  api.lit(s.lit ? s.lit(c) : null); api.dirty();
  const f = focus && card.querySelector(focus) || card.querySelector('.r-step'); f && f.focus({ preventScroll: true });
}
function go(d) {
  const c = R.c, s = R.steps[R.i]; stopSpeaking(); const m = s.main && s.main(c); if (d > 0 && m) return m.off ? undefined : render(s.act(c, m.a)); if (d > 0 && s.held && s.held(c)) return render(s.act(c, 'free')); if (d > 0 && s.leave) s.leave(c);
  let i = R.i + d; while (R.steps[i] && R.steps[i].skip && R.steps[i].skip(c)) i += d;
  if (i < 0) return;
  if (i >= R.steps.length) { const id = R.id; if (!R.part) st().finish(D(), id); if (id === 'moon' && !api.still()) KEYS.forEach((k, n) => setTimeout(() => api.revive(k), n * 160)); close(); back(); return; }
  R.i = i; c.hint = ''; const n = R.steps[i]; n.enter && n.enter(c); card.scrollTop = 0; render();
}
/** Open a ritual. from: a step name to start at (the anchor card opens the Sunday refresh at "This week"). */
export function openRitual(id, from) {
  id = id || due();
  if (id === 'anchor' && !from && api.sunday) return api.sunday();   // Sunday is its own scene on the pool (src/sunday.js)
  R = { id, day: D().toDateString(), steps: FLOW[id](), i: 0, c: { in: {} } };
  if (from) { R.steps = R.steps.slice(Math.max(0, R.steps.findIndex(s => s.name === from))); R.title = "This week's anchor"; R.part = true; }
  const s = R.steps[R.i]; s.enter && s.enter(R.c);
  wrap.hidden = false; card.setAttribute('aria-label', TITLE[id]); btn.setAttribute('aria-expanded', 'true'); document.body.classList.add('in-ritual'); render();
}
const back = () => { const f = document.querySelector('#chrome .fab'); f && f.focus({ preventScroll: true }); };
export function closeRitual() { if (R) close(); }
function close() { stopSpeaking(); R = null; wrap.hidden = true; btn.setAttribute('aria-expanded', 'false'); document.body.classList.remove('in-ritual'); api.lit(null); api.dirty(); label(); }

export function initCheckin(a) {
  api = a;
  const root = document.getElementById('chrome'), nav = root.querySelector('.nav');
  btn = document.createElement('button'); btn.type = 'button'; btn.className = 'checkb tp-nb'; btn.setAttribute('aria-expanded', 'false');
  // the entry button is no longer shown: the + (src/nav.js) opens the check-in and the Next card opens the bigger rituals. It is kept, unattached, as the holder of the entry's label.
  // the glass card and the caustic light it throws are siblings in one wrapper (design system: GlassPanel)
  wrap = document.createElement('div'); wrap.className = 'rwrap tp-glass-wrap'; wrap.hidden = true;
  wrap.innerHTML = '<div class="tp-caustic" aria-hidden="true"></div>';
  card = document.createElement('div'); card.className = 'rstrip tp-glass'; card.setAttribute('role', 'region');
  wrap.append(card); root.append(wrap);
  btn.onclick = () => R ? close() : openRitual();
  card.addEventListener('click', e => {
    if (!R) return; const b = e.target.closest('button'); if (!b) return;
    if (b.matches('.r-next')) return go(1); if (b.matches('.r-back')) return go(-1); if (b.matches('.r-close')) { close(); back(); return; }
    const a = b.dataset.a; if (!a) return; stopSpeaking(); const s = R.steps[R.i];
    if (b.getAttribute('aria-pressed') === 'true' && a === 'log') return;
    const f = s.act && s.act(R.c, a, b.dataset.v); render(f);
  });
  card.addEventListener('input', e => { const k = e.target.dataset.in; if (!R || !k) return; R.c.in[k] = e.target.value; const s = R.steps[R.i]; s.typing && s.typing(R.c, card); });
  card.addEventListener('keydown', e => {
    if (!R || e.key !== 'Enter' || !e.target.dataset.enter) return; e.preventDefault(); const a = e.target.dataset.enter;
    if (a === 'next') return go(1); const s = R.steps[R.i]; const f = s.act && s.act(R.c, a); render(f);
  });
  addEventListener('keydown', e => {
    if (!R || e.defaultPrevented) return;
    if (e.key === 'Escape') { close(); back(); e.preventDefault(); }
    // Enter goes on, from anywhere that has no Enter of its own (a button presses itself; a field may add or save first)
    else if (e.key === 'Enter' && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const t = e.target, inCard = card.contains(t);
      if (t.closest && t.closest('button,a,textarea,select,[contenteditable]')) return;
      if (t.matches && t.matches('input') && (!inCard || t.dataset.enter)) return;
      if (!inCard && t !== document.body && !(t.matches && t.matches('.r-step'))) return;
      e.preventDefault(); go(1);
    }
  });
  clock.on((c, tick) => { if (R && !(tick && (R.day === c.date.toDateString() || Object.values(R.c.in).some(x => String(x || '').trim()) || R.c.pending))) close(); label(); });   // a minute passing never closes what she is in the middle of st().on(label);
  new MutationObserver(() => { if (R && document.body.classList.contains('in-focus')) close(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  label();
  return () => R ? card.getBoundingClientRect() : null;
}
