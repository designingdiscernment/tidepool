// Today, the home surface (docs/today-and-nav.md, section 1). It replaced the anchor card.
// Three parts, top to bottom: Next (the one thing to do now), This week (the three, with check circles; left out when
// nothing is set, so home never shows an empty state), The six (a quiet row of marks that open their creature; each mark's
// look carries its state, and the words show only while it is pointed at). The daily check-in is not here: it lives in the + (src/nav.js).
// Wide screens: a column under the headline. Phones: a bottom sheet with one scroll area. Words only, never a count.
import { store, PILLARS } from './data.js';
import { clock, rituals } from './time.js';
import { markSrc } from './marks.js';

const WORD = { thriving: 'Thriving', steady: 'Steady', resting: 'Resting', dormant: 'Asleep' };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = (k, s = 22) => `<img class="td-mk" src="${markSrc(k)}" alt="" width="${s}" height="${s}">`;
const CHECK = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 12.5l3.4 3.4L17 8.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const D = () => clock.date;
let el = null, rise = null, api = null, last = '';

/** What to do next: one thing, in this order. Rituals in their window first, then the first open priority, then rest. */
export function nextUp() {
  const d = D(), w = rituals(d), fin = id => store.finished(d, id), A = store.anchors(d);
  if (w.moon && !fin('moon')) return { kind: 'moon', kick: 'Tonight', title: 'Full moon', why: 'Once a month: how each pillar felt, and a word for next month.', cta: 'Start' };
  if (w.anchor && !fin('anchor') && A.state !== 'set') return { kind: 'anchor', kick: 'Sunday', title: 'Drop the anchor', why: 'A quick look back, then one move that makes next week count.', cta: 'Start' };
  if (w.drift && !fin('drift')) return { kind: 'drift', kick: 'Midweek', title: 'Check the line', why: 'What is going well, and what has drifted. Two minutes.', cta: 'Start' };
  const open = A.state === 'set' && !A.ahead ? A.items.find(x => !x.done && !x.defer) : null;
  if (open) return { kind: 'step', kick: `Next step · No. ${open.i + 1}${open.i === 0 ? ', the anchor' : ''}`, title: open.small || open.text, why: open.where || '', cta: 'Mark done', p: open.p, i: open.i };
  // nothing planned and nothing asked: say what would help, never "all done" on an empty day
  const fed = Object.values(store.vital(d).p).some(v => v.today);
  if (w.tide && A.state !== 'set' && !fed) return { kind: 'check', kick: 'Today', title: 'What did you tend today?', why: store.isEmpty() ? 'One line is enough. Say it or tap it, and the pool sorts it to the right creature.' : 'One line is enough. No week is set, and that is allowed.', cta: 'Check in', alt: 'Set the week' };
  if (w.tide && !fed && A.ahead) return { kind: 'check', kick: 'Today', title: 'What did you tend today?', why: 'Next week is set and starts Monday. One line keeps today.', cta: 'Check in' };
  if (w.tide && !fed) return { kind: 'check', kick: 'Today', title: 'Anything to add?', why: 'The week\u2019s three are done or set down. One line keeps the day.', cta: 'Check in' };
  if (!w.tide) return { kind: 'early', kick: 'Early', title: 'Nothing yet.', why: 'The day opens at 7. Let the pool wake up first.' };
  return { kind: 'rest', kick: 'Today', title: 'That’s the day.', why: store.small(d) ? 'A small day still counts.' : A.ahead && A.state === 'set' ? 'Next week is set. It starts Monday.' : 'The pool is tended. Nothing else is asked of you.', alt: A.state === 'set' || store.small(d) ? '' : 'Set the week' };
}

function html() {
  const d = D(), n = nextUp(), A = store.anchors(d), V = store.vital(d), N = api.names;
  const pri = A.state === 'set' ? A.items : [];
  return `<article class="td-next td-k-${n.kind}" ${n.p ? `data-p="${n.p}"` : ''}>
      <p class="td-kick">${n.p ? img(n.p, 18) : ''}${esc(n.kick)}</p>
      <h2 class="td-title">${esc(n.title)}</h2>${n.why ? `<p class="td-why">${esc(n.why)}</p>` : ''}
      ${n.cta || n.alt ? `<div class="td-row">${n.cta ? `<button type="button" class="td-cta" data-k="${n.kind}"${n.kind === 'step' ? ` data-i="${n.i}"` : ''}>${n.kind === 'step' ? CHECK : ''}${esc(n.cta)}</button>` : ''}
        ${n.kind === 'step' && n.p ? `<button type="button" class="td-quiet td-open" data-p="${n.p}">Open ${esc(N[n.p])}</button>` : ''}${n.alt ? `<button type="button" class="td-quiet td-setweek">${esc(n.alt)}</button>` : ''}</div>` : ''}</article>
    ${pri.length ? `<section class="td-sec" aria-labelledby="td-h1"><h3 class="td-h" id="td-h1">${A.ahead ? 'Next week' : 'This week'}</h3><ol class="td-pri">${pri.map(x => `<li class="${x.done ? 'is-done' : ''}" data-p="${x.p || ''}">
      ${x.p ? `<button type="button" class="td-go" data-p="${x.p}" aria-label="${esc(x.text)}. Open ${esc(N[x.p])}">` : '<span class="td-go">'}<span class="td-no" aria-hidden="true">${x.i + 1}</span><span class="td-tx"><b>${esc(x.text)}</b>${x.done || x.where ? `<small>${x.done ? `Done ${esc(x.done)}` : esc(x.where)}</small>` : ''}</span>${x.p ? '</button>' : '</span>'}
      ${A.ahead ? '' : `<button type="button" class="td-ck" data-i="${x.i}" aria-pressed="${!!x.done}" aria-label="${x.done ? 'Done' : 'Mark done'}: ${esc(x.text)}">${CHECK}</button>`}</li>`).join('')}</ol></section>` : ''}
    <nav class="td-six" aria-label="The six">${PILLARS.map(k => { const v = V.p[k], say = `${N[k]}, ${WORD[v.look].toLowerCase()}${v.today ? ', tended today' : ''}`;
      return `<button type="button" class="td-tend${v.today ? ' is-out' : ''}" data-p="${k}" data-state="${v.look}" data-say="${esc(say)}" aria-label="${esc(say)}. Open it">${img(k, 26)}<i aria-hidden="true"></i></button>`; }).join('')}<p class="td-say" aria-hidden="true"></p>${store.isEmpty() ? '<p class="td-hint">Six parts of your year. Tap one to open it.</p>' : ''}</nav>`;
}

/** Redraw if anything changed. Focus stays where it was. */
export function paintToday() {
  if (!el) return; const h = html(); if (h === last) return; last = h;
  const a = document.activeElement, sel = el.contains(a) ? (a.matches('.td-ck') ? `.td-ck[data-i="${a.dataset.i}"]` : a.matches('.td-tend') ? `.td-tend[data-p="${a.dataset.p}"]` : a.matches('.td-go') ? `.td-go[data-p="${a.dataset.p}"]` : '.td-cta') : null, top = el.scrollTop;
  el.innerHTML = h; el.scrollTop = top;
  if (sel) { const f = el.querySelector(sel) || el.querySelector('.td-title'); if (f) { if (f.matches('.td-title')) f.tabIndex = -1; f.focus({ preventScroll: true }); } }
}
// pointing at a mark says its name and state in words, under the row and on the pool; otherwise the mark alone carries it
const light = k => { for (const q of PILLARS) { const t = api.tag(q); t && t.classList.toggle('td-lit', q === k); } const b = k && el.querySelector(`.td-tend[data-p="${k}"]`), say = el.querySelector('.td-say'); if (say) { say.textContent = b ? b.dataset.say : ''; say.classList.toggle('on', !!b); } };

export function initToday(a) {
  api = a;
  el = document.createElement('section'); el.id = 'today'; el.setAttribute('aria-label', 'Today');
  rise = document.createElement('div'); rise.id = 'td-rise'; rise.appendChild(el); document.getElementById('page').appendChild(rise);
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.matches('.td-cta')) { const k = b.dataset.k; if (k === 'anchor') api.sunday(); else if (k === 'step') done(+b.dataset.i); else api.ritual(k); }
    else if (b.matches('.td-setweek')) api.sunday();
    else if (b.matches('.td-ck')) { if (b.getAttribute('aria-pressed') !== 'true') done(+b.dataset.i); }
    else if (b.dataset.p) { light(null); api.enter(b.dataset.p); }
  });
  // a creature's label on the pool shows only while its tile is pointed at or focused
  el.addEventListener('pointerover', e => { const t = e.target.closest('.td-tend'); light(t && e.pointerType !== 'touch' ? t.dataset.p : null); });
  el.addEventListener('pointerleave', () => light(null));
  el.addEventListener('focusin', e => { const t = e.target.closest('.td-tend'); light(t && t.matches(':focus-visible') ? t.dataset.p : null); });
  el.addEventListener('focusout', () => light(null));
  // the + sits just above the sheet on phones: measured when the sheet or the window changes size, never on a timer
  // On phones #td-rise is a scroller over the pool: the sheet rests low, and when it holds more than fits, scrolling lifts it over the pool.
  const lift = () => { const ph = document.body.dataset.layout === 'phone'; if (!ph) rise.scrollTop = 0; document.documentElement.style.setProperty('--fab-lift', ph ? Math.max(0, innerHeight - el.getBoundingClientRect().top - rise.scrollTop - 6) + 'px' : '0px'); };
  // Labels on, wide screens: a name that would sit under the Today column slides out to its right edge
  const clear = () => { for (const k of PILLARS) { const t = api.tag(k); if (!t) continue; t.style.marginLeft = ''; if (!document.body.matches('.labels-on[data-layout=desk]') || document.body.classList.contains('in-focus')) continue;
    const a = t.getBoundingClientRect(), b = el.getBoundingClientRect(); if (a.width && a.left < b.right + 10 && a.top < b.bottom && a.bottom > b.top) t.style.marginLeft = b.right + 10 - a.left + 'px'; } };
  if (window.ResizeObserver) new ResizeObserver(clear).observe(el); addEventListener('resize', clear);
  new MutationObserver(clear).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-layout'] });
  rise.addEventListener('scroll', () => document.body.classList.toggle('td-up', rise.scrollTop > 8), { passive: true });
  if (window.ResizeObserver) new ResizeObserver(lift).observe(el); addEventListener('resize', lift);
  new MutationObserver(lift).observe(document.body, { attributes: true, attributeFilter: ['data-layout'] });
  store.on && store.on(paintToday);
  paintToday(); lift();
}
function done(i) { const it = store.anchors(D()).items[i]; store.markDone(D(), i); if (it && it.p) api.revive(it.p); paintToday(); }
