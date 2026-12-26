// Today: one clear next action, then the week's three, then the six to tend. The pool stays the stage.
// A prototype layer over the live site: it reads and writes the same store and opens the same rituals.
import { store, PILLARS } from './data.js';
import { clock, rituals, fmtDay, DEMO } from './time.js';
import { openRitual } from './rituals.js';
import { openSunday } from './sunday.js';
import { focus } from './focus.js';
import { markSrc } from './marks.js';

const NAME = { lead: 'Leadership', body: 'Strong body', voice: 'My voice', wealth: 'Quiet wealth', play: 'Connection and play', home: 'Home and harbor' };
const CRE = { lead: 'sea star', body: 'sea palm', voice: 'octopus', wealth: 'abalone', play: 'anemone', home: 'hermit crab' };
const WORD = { thriving: 'Thriving', steady: 'Steady', resting: 'Resting', dormant: 'Asleep' };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const D = () => clock.date;
const TP = () => window.__tidepool;
const img = (k, s = 22) => `<img class="td-mk" src="${markSrc(k)}" alt="" width="${s}" height="${s}">`;
const CHECK = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 12.5l3.4 3.4L17 8.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// ---------- what to do next: one thing, in this order ----------
function next() {
  const d = D(), w = rituals(d), fin = id => store.finished(d, id), A = store.anchors(d);
  if (w.moon && !fin('moon')) return { kind: 'moon', kick: 'Tonight', title: 'Full moon', why: 'Once a month: how each pillar felt, and a word for next month.', cta: 'Start', go: () => openRitual('moon') };
  if (w.anchor && !fin('anchor') && A.state !== 'set') return { kind: 'anchor', kick: 'Sunday', title: 'Drop the anchor', why: 'A quick look back, then one move that makes next week count.', cta: 'Start', go: () => openSunday() };
  if (w.drift && !fin('drift')) return { kind: 'drift', kick: 'Midweek', title: 'Check the line', why: 'What is going well, and what has drifted. Two minutes.', cta: 'Start', go: () => openRitual('drift') };
  if (false && w.tide && !fin('check')) return { kind: 'check', kick: 'Today', title: 'What did you do today?', why: 'Tap what happened. The creatures it feeds wake up.', cta: 'Check in', go: () => openRitual('check') };
  const open = A.state === 'set' && !A.ahead ? A.items.find(x => !x.done) : null;
  if (open) return { kind: 'step', kick: `Next step · No. ${open.i + 1}${open.i === 0 ? ', the anchor' : ''}`, title: open.small, why: open.where || '', cta: 'Mark done', p: open.p, go: () => store.markDone(d, open.i) };
  if (!w.tide) return { kind: 'early', kick: 'Early', title: 'Nothing yet.', why: 'The day opens at 7. Let the pool wake up first.' };
  return { kind: 'rest', kick: 'Today', title: "That's the day.", why: store.small(d) ? 'A small day still counts.' : 'The pool is tended. Nothing else is asked of you.' };
}

// ---------- the panel ----------
const el = document.createElement('section'); el.id = 'today'; el.setAttribute('aria-label', 'Today');
let ready = false;
function render() {
  if (!ready) return;
  const d = D(), n = next(), A = store.anchors(d), V = store.vital(d), T = store.today(d), small = store.small(d);
  const pri = A.state === 'set' ? A.items : [];
  const nextCard = `<article class="td-next td-k-${n.kind}" ${n.p ? `data-p="${n.p}"` : ''}>
      <p class="td-kick">${n.p ? img(n.p, 16) : ''}${esc(n.kick)}</p>
      <h2 class="td-title">${esc(n.title)}</h2>${n.why ? `<p class="td-why">${esc(n.why)}</p>` : ''}
      <div class="td-row">${n.cta ? `<button type="button" class="td-cta">${n.kind === 'step' ? CHECK : ''}${esc(n.cta)}</button>` : ''}
        ${n.kind === 'step' && n.p ? `<button type="button" class="td-quiet td-open" data-p="${n.p}">Open ${esc(NAME[n.p])}</button>` : ''}
        <button type="button" class="td-quiet td-small" aria-pressed="${small}">${small ? 'Small day, on' : 'Small day?'}</button></div></article>`;
  const week = pri.length ? `<section class="td-sec"><h3 class="td-h">This week</h3><ol class="td-pri">${pri.map(x => `<li class="${x.done ? 'is-done' : ''}" data-p="${x.p || ''}">
      <button type="button" class="td-go" data-p="${x.p || ''}" aria-label="Open ${esc(NAME[x.p] || 'pillar')}"><span class="td-no">${x.i + 1}</span><span class="td-tx"><b>${esc(x.text)}</b><small>${x.done ? `Done ${esc(x.done)}` : esc(x.where)}</small></span></button>
      <button type="button" class="td-ck" data-i="${x.i}" aria-pressed="${!!x.done}" aria-label="${x.done ? 'Done' : 'Mark done'}: ${esc(x.text)}">${CHECK}</button></li>`).join('')}</ol></section>`
    : `<section class="td-sec"><h3 class="td-h">This week</h3><p class="td-empty">No anchor yet. Sunday, drop one.</p></section>`;
  const tended = PILLARS.filter(k => T.st[k] === 'out').length;
  const tend = `<section class="td-sec"><h3 class="td-h">The six <span>${tended ? `${tended} tended today` : 'Tap one to tend it'}</span></h3><div class="td-grid">${PILLARS.map(k => {
      const look = V.p[k].look, out = T.st[k] === 'out';
      return `<button type="button" class="td-tend${out ? ' is-out' : ''}" data-p="${k}" aria-pressed="${out}" aria-label="${esc(NAME[k])}, ${WORD[look]}${out ? ', tended today' : ''}. Open">
        ${img(k, 26)}<span class="td-tn">${esc(NAME[k])}</span><span class="td-st" data-state="${look}"><i></i>${out ? 'Tended' : WORD[look]}</span></button>`; }).join('')}</div></section>`;
  el.innerHTML = nextCard + week + tend;
  const due = rituals(d).tide && !store.finished(d, 'check'); fab.classList.toggle('due', due); fab.setAttribute('aria-label', due ? 'Check in across all six. Not done today yet' : 'Check in across all six');
  // wire
  const cta = el.querySelector('.td-cta'); if (cta) cta.onclick = () => { n.go(); if (n.kind === 'step' && n.p) TP().scene.revive(n.p); };
  el.querySelectorAll('.td-open,.td-go').forEach(b => b.onclick = () => b.dataset.p && openPillar(b.dataset.p));
  el.querySelector('.td-small').onclick = () => store.setSmall(D(), !store.small(D()));
  el.querySelectorAll('.td-ck').forEach(b => b.onclick = () => { if (b.getAttribute('aria-pressed') === 'true') return; const li = b.closest('li'); store.markDone(D(), +b.dataset.i); li.dataset.p && TP().scene.revive(li.dataset.p); });
  el.querySelectorAll('.td-tend').forEach(b => b.onclick = () => openPillar(b.dataset.p));
  el.querySelectorAll('.td-tend').forEach(b => { b.onmouseenter = () => hover(b.dataset.p); b.onmouseleave = () => hover(null); });
}
// open a pillar the way tapping its creature does
function openPillar(k) { import('./focus.js').then(m => (m.enter || m.tap)(k)); }
// a tile hovered: its creature's paper tag shows on the pool
function hover(k) { document.querySelectorAll('.ui .tag').forEach(t => t.classList.toggle('td-lit', !!k && t.classList.contains('k-' + k))); }

// ---------- the light, for the demo: four moments in one tap ----------
const LIGHTS = [['morning', 'Morning', 7, 30], ['noon', 'Noon', 12, 30], ['golden', 'Golden', 17, 30], ['night', 'Night', 21, 30]];
function lightBar() {
  const nav = document.querySelector('#chrome .nav'); if (!nav || nav.querySelector('.td-light')) return;
  const g = document.createElement('div'); g.className = 'td-light'; g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', 'Light');
  g.innerHTML = LIGHTS.map(([id, t]) => `<button type="button" role="radio" data-l="${id}" aria-checked="false"><i class="td-sw td-sw-${id}"></i><span>${t}</span></button>`).join('');
  const when = document.createElement('div'); when.className = 'td-when'; const cf = nav.querySelector('.clockface');
  cf.before(when); when.append(cf, g);
  g.querySelectorAll('button').forEach(b => b.onclick = () => { const [, , h, m] = LIGHTS.find(x => x[0] === b.dataset.l), d = new Date(D()); d.setHours(h, m, 0, 0); clock.preview(d); });
  const sync = () => { const h = D().getHours() + D().getMinutes() / 60, th = h < 5 || h >= 19 ? 'night' : h < 8 ? 'morning' : h < 16 ? 'noon' : 'golden';
    g.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.l === th))); };
  clock.on(sync); sync();
}

// ---------- the week's three stay in view on desktop while a creature is open ----------
const bar = document.createElement('nav'); bar.id = 'td-strip'; bar.setAttribute('aria-label', "This week's three");
function strip() {
  const A = store.anchors(D()), pri = A.state === 'set' ? A.items : [], k = focus.key;
  bar.innerHTML = pri.length ? pri.map(x => `<button type="button" data-p="${x.p || ''}" aria-current="${x.p === k}" class="${x.done ? 'is-done' : ''}"><span class="td-no">${x.i + 1}</span>${x.p ? img(x.p, 16) : ''}<span class="td-st2">${esc(x.text)}</span>${x.done ? CHECK : ''}</button>`).join('') : '';
  bar.querySelectorAll('button').forEach(b => b.onclick = () => b.dataset.p && openPillar(b.dataset.p));
  requestAnimationFrame(() => document.documentElement.style.setProperty('--strip-h', (bar.offsetHeight ? bar.offsetHeight + 8 : 0) + 'px'));
}
let lastK;
// ---------- check in across all six: always one tap away ----------
const fab = document.createElement('button'); fab.type = 'button'; fab.id = 'td-fab';
fab.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span>Check in</span>';
fab.setAttribute('aria-label', 'Check in across all six'); fab.onclick = () => openRitual('check');

// ---------- the camera on phones: the open water between the nav bar and what is docked below ----------
function room() {
  if (focus.key !== lastK) { lastK = focus.key; strip(); }
  document.documentElement.style.setProperty('--strip-h', (bar.offsetHeight ? bar.offsetHeight + 8 : 0) + 'px');
  const sh = [...document.querySelectorAll('#pl:not([hidden]), #today')].map(e => e.getBoundingClientRect()).filter(r => r.height > 40 && r.top > 0 && r.top < innerHeight);
  document.documentElement.style.setProperty('--sheet-top', (sh.length ? Math.min(...sh.map(r => r.top)) : innerHeight) + 'px');
  if (!focus.key || document.body.dataset.layout !== 'phone') { focus.room = null; return; }
  const nav = document.querySelector('#chrome .nav'), top = nav ? nav.getBoundingClientRect().bottom + 10 : 70;
  let bottom = innerHeight;
  document.querySelectorAll('#pl:not([hidden])').forEach(e => { const r = e.getBoundingClientRect(); if (r.height > 30 && r.width > innerWidth * .6 && r.top > top + 40 && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > .05) bottom = Math.min(bottom, r.top - 10); });
  focus.room = { top, bottom: Math.max(top + 120, bottom) };
}

(async function start() {
  while (!(TP() && TP().views && TP().views[0] && document.querySelector('#chrome .nav'))) await new Promise(r => setTimeout(r, 100));
  document.querySelector('.ui').appendChild(el); document.body.classList.add('td-on'); ready = true;
  document.body.append(bar, fab);
  lightBar(); render(); strip(); store.on(() => { render(); strip(); }); clock.on(() => { render(); strip(); });
  setInterval(room, 120);
})();
