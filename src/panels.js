// Glass pillar panels: the left column beside the pool on wide screens, a grid of cards below it on narrow ones.
// The page scrolls through them; the pool is the landscape behind.
// Each panel answers, in order: Today (one action, one tap), This week, Toward, History, How this tends the pool.
// Words and dates only. Never counts, streaks, scores or percentages.

// Content comes from the store (data.js) through cb.model(k): what was true on the clock's date.
import { tendsLine } from './tends.js';
import { mark } from './marks.js';

const TEND = { lead: 'Hold the sea star', body: 'Send a wave', voice: 'Ink a line', wealth: 'Catch the shine', play: 'Brush the anemone', home: 'Offer the spare shell' };
const SHOW = 5;   // traces shown before "Show earlier"
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const date = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const day = iso => date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const wday = iso => date(iso).toLocaleDateString('en-US', { weekday: 'long' });

let el = null, cb = null, shown = null, editing = false, earlier = false;
const root = document.documentElement;

function body(k) {
  const P = cb.model(k), L = P.linked, W = P.week, A = P.action;
  const field = (f, label, text, emptyText, big) => `<div class="p-field">${label ? `<h4>${label}</h4>` : ''}${text ? `<p class="${big ? 'p-big' : ''}" data-field="${f}">${esc(text)}</p>` : `<p class="p-note" data-field="${f}">${emptyText}</p>`}<button type="button" class="p-edit" data-edit="${f}">${text ? 'Change' : 'Write it'}</button></div>`;
  const items = it => `<ul class="p-list">${it.map(([d, t]) => `<li><time datetime="${d}">${day(d)}</time><span>${esc(t)}</span></li>`).join('')}</ul>`;

  // Today: one concrete action, one tap to mark it done
  const today = A ? `<p class="p-big p-act">${esc(A.name)}</p>${P.small ? '<p class="p-note">Small day. Still counts.</p>' : ''}${A.note ? `<p class="p-note">${esc(A.note)}</p>` : ''}
      ${A.done ? '<p class="p-did">Done today.</p>' : `<button type="button" class="p-do" data-log="${esc(A.id)}">Mark it done</button>`}
      ${P.others.length ? `<div class="p-or"><span>${A.done ? 'Also today' : 'Or this happened'}</span>${P.others.map(o => `<button type="button" data-log="${esc(o.id)}" aria-pressed="${o.done}">${esc(o.name)}</button>`).join('')}</div>` : ''}`
    : '<p class="p-note">No activities set for this pillar yet.</p>';

  // This week: what has happened, the anchor in full, the plan, one small next step
  const happened = W.did.length ? `<ul class="p-list p-days">${W.did.map(([d, t]) => `<li><time datetime="${d}">${wday(d)}</time><span>${esc(t)}</span></li>`).join('')}</ul>` : `<p>${esc(W.tended || 'Not yet this week.')}</p>`;
  const anchors = W.anchors.map(a => `<div class="p-anchor paper"><p class="lab">${a.ahead ? "Next week's anchor" : "This week's anchor"}</p><p class="p-atext">${esc(a.text)}</p>
      ${a.small && a.small !== a.text ? `<p class="p-asmall">Smallest version: ${esc(a.small)}</p>` : ''}
      ${a.log.length ? `<ul>${a.log.map(([d, t]) => `<li>${esc(t)}</li>`).join('')}</ul>` : `<p class="p-awhere">${esc(a.where)}</p>`}${a.dropped ? `<p class="p-awhere">Dropped ${a.dropped}.</p>` : ''}</div>`).join('');
  const week = (W.note ? `<p>${esc(W.note)}</p>` : '') + happened + anchors + (W.plan ? `<div class="p-field"><h4>${esc(W.plan.title)}</h4>${W.plan.note ? `<p class="p-note">${esc(W.plan.note)}</p>` : ''}${items(W.plan.items)}</div>` : '') + field('next', 'One small next step', P.next, 'Not set yet.');

  // Toward: the 2027 compass, and what is linked to it
  let linked = '';
  if (L) {
    if (L.items) linked = L.items.length ? items(L.items) : `<p class="p-note">${esc(L.none)}</p>`;
    else if (L.stages) linked = L.stages.length ? `<ul class="p-list p-stages">${L.stages.map(([t, s]) => `<li><span>${esc(t)}</span><em>${esc(s)}</em></li>`).join('')}</ul>` : `<p class="p-note">${esc(L.none)}</p>`;
    linked = `<div class="p-field">${L.title ? `<h4>${esc(L.title)}</h4>` : ''}${L.note ? `<p class="p-note">${esc(L.note)}</p>` : ''}${linked}</div>`;
  }

  // History: her lines, the times it rested and came back (said gently), and what has not been started
  const T = P.traces, vis = earlier ? T : T.slice(0, SHOW);
  const traces = T.length ? `<ol class="p-traces">${vis.map(({ d, kind, t, drift }) => `<li${drift ? ' class="p-drift"' : ''}><p class="p-meta"><time datetime="${d}">${day(d)}</time> · ${esc(kind)}</p><p>${esc(t)}</p></li>`).join('')}</ol>${T.length > SHOW ? `<button type="button" class="p-edit p-more" aria-expanded="${earlier}">${earlier ? 'Show less' : 'Show earlier'}</button>` : ''}`
    : '<p class="p-note">Traces show up here as you tend, write and answer.</p>';
  const seeds = P.seeds.length ? `<div class="p-field"><h4>Not started yet</h4><p class="p-seeds">${P.seeds.map(esc).join(' · ')}</p></div>` : '';

  return `<section class="p-today"><h3>Today</h3>${today}</section>
    <section><h3>This week</h3>${week}</section>
    <section><h3>Toward</h3>${field('compass', '', P.compass, 'One sentence for the year. Write it once, change it any time.', true)}${linked}</section>
    <section><h3>History</h3><button type="button" class="p-edit p-add" data-edit="line">Add a line</button>${traces}${seeds}</section>
    <section class="p-tends"><h3>How this tends the pool</h3><p class="p-big">${mark(k)}${esc(tendsLine(k, P))}</p></section>`;
}

/** Write in place: the compass, the next step, or a new saved line. The store dates it by the clock. */
function edit(k, f) {
  const b = el.querySelector(`[data-edit="${f}"]`), sec = b.parentElement, p = f === 'line' ? null : sec.querySelector('[data-field]');
  const ta = document.createElement('textarea'); ta.value = f === 'line' ? '' : (cb.model(k)[f] || ''); ta.rows = 3; ta.className = 'p-ta';
  ta.setAttribute('aria-label', f === 'compass' ? '2027 compass' : f === 'next' ? 'One small next step' : 'A line for today');
  const row = document.createElement('div'); row.className = 'p-row'; row.innerHTML = '<button type="button" class="p-save">Save</button><button type="button" class="p-cancel">Cancel</button>';
  if (p) p.hidden = true; b.hidden = true; b.after(ta, row); ta.focus(); editing = true;
  const done = save => {
    editing = false; const v = ta.value.trim();
    ta.remove(); row.remove(); if (p) p.hidden = false; b.hidden = false;
    if (save && v) { if (f === 'line') cb.addLine(k, v); else if (v !== cb.model(k)[f]) cb.edit(k, f, v); }
    refreshPanel(); const nb = el.querySelector(`[data-edit="${f}"]`); nb && nb.focus();
  };
  row.querySelector('.p-save').onclick = () => done(true); row.querySelector('.p-cancel').onclick = () => done(false);
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); done(true); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(false); } });
}
/** Re-read the open panel (data or clock changed). Leaves it alone while something is being written. */
export function refreshPanel() {
  if (!el || el.hidden || !shown) return;
  const st = el.querySelector('.p-strip'), h = cb.strip(); st.innerHTML = h; st.hidden = !h;
  if (!editing) el.querySelector('.p-content').innerHTML = body(shown);
}
const onScroll = () => { if (!shown) return; const m = root.scrollHeight - innerHeight; root.style.setProperty('--sy', scrollY + 'px'); cb.drift(m > 4 ? scrollY / m : 0, scrollY); };

export function initPanels(callbacks) {
  cb = callbacks;
  el = document.createElement('aside');
  el.className = 'panel'; el.hidden = true; el.setAttribute('role', 'region');
  el.innerHTML = `<div class="p-strip paper" hidden></div>
    <div class="p-main"><div class="p-glass glass" aria-hidden="true"></div>
    <div class="p-body">
      <div class="p-top">
        <header class="p-head">
          <button type="button" class="p-prev" aria-label="Previous pillar">‹</button>
          <div class="p-name"><h2 tabindex="-1"></h2><p class="p-state"></p></div>
          <button type="button" class="p-next" aria-label="Next pillar">›</button>
        </header>
        <div class="p-acts"><button type="button" class="p-tend"></button><button type="button" class="p-back">Back to the pool</button></div>
      </div>
      <div class="p-content"></div>
    </div></div>`;
  document.getElementById('page').appendChild(el);
  el.querySelector('.p-prev').onclick = () => cb.step(-1);
  el.querySelector('.p-next').onclick = () => cb.step(1);
  el.querySelector('.p-back').onclick = () => cb.leave();
  el.querySelector('.p-tend').onclick = () => shown && cb.tend(shown);
  el.querySelector('.p-content').addEventListener('click', e => {
    if (!shown) return; const g = e.target.closest('[data-log]'), b = e.target.closest('.p-edit');
    if (g) { if (g.getAttribute('aria-pressed') !== 'true') { const id = g.dataset.log; cb.log(id); refreshPanel(); const n = el.querySelector(`.p-or [data-log="${id}"]`) || el.querySelector('.p-did'); n && n.focus && n.focus({ preventScroll: true }); } }
    else if (b && b.matches('.p-more')) { earlier = !earlier; refreshPanel(); el.querySelector('.p-more').focus({ preventScroll: true }); }
    else if (b) edit(shown, b.dataset.edit);
  });
  addEventListener('scroll', onScroll, { passive: true });
}

/** Show the panel for pillar k (or hide it when k is null). rise: the pane comes up out of the water.
    While it is shown the page scrolls: the panel runs past the bottom of the window and the pool stays put behind it. */
export function showPanel(k, state, tips, names, rise) {
  if (!k) {
    if (el.hidden) return;
    el.classList.add('leaving'); el.classList.remove('rise');
    el.style.translate = `0 ${-scrollY}px`; root.classList.remove('scrolls'); scrollTo(0, 0); root.style.setProperty('--sy', '0px');
    clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; el.classList.remove('leaving'); el.style.translate = ''; shown = null; }, 260);
    cb.drift(0, 0); return;
  }
  clearTimeout(el._t); el.classList.remove('leaving'); el.style.translate = '';
  const first = el.hidden || !shown;
  el.hidden = false; root.classList.add('scrolls');
  if (first) { scrollTo(0, 0); el.classList.remove('rise'); void el.offsetWidth; if (rise) el.classList.add('rise'); }
  if (k !== shown) {
    const swap = () => {
      shown = k; earlier = false; el.setAttribute('aria-label', names[k]);
      el.querySelector('h2').textContent = names[k];
      el.querySelector('.p-content').innerHTML = body(k);
      const st = el.querySelector('.p-strip'), h = cb.strip(); st.innerHTML = h; st.hidden = !h;
      scrollTo(0, 0); cb.drift(0, 0);
      paintState(k, state, tips); el.classList.remove('swap');
    };
    if (first) swap(); else { el.classList.add('swap'); clearTimeout(el._s); el._s = setTimeout(swap, 180); }
  } else paintState(k, state, tips);
}
function paintState(k, state, tips) {
  el.querySelector('.p-state').textContent = state;
  const b = el.querySelector('.p-tend'); b.textContent = TEND[k]; b.title = tips[k];
}
export const panelHeading = () => el && el.querySelector('h2');
