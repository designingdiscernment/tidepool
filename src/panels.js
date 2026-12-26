// The pillar panel (design system: PillarPanel). One sea glass panel in the left column beside the pool on wide screens,
// rising from below the creature on phones. The page scrolls through it; the pool is the landscape behind.
// Order, always: header (name, close, then the status: one word and one sentence about the creature), the pillar switcher, Today, This week beside Compass,
// Traces, Seed for later. Every piece of text sits on a tile, never on the clear glass.
// Words and dates only. Never counts, streaks, scores or percentages.

// Content comes from the store (data.js) through cb.model(k): what was true on the clock's date.
import { tendsLine, status } from './tends.js';
import { reminder } from './meet.js';
import { mark, markSrc } from './marks.js';

const TEND = { lead: 'Hold the sea star', body: 'Send a wave', voice: 'Ink a line', wealth: 'Catch the shine', play: 'Brush the anemone', home: 'Offer the spare shell' };
const ORDER = ['lead', 'body', 'voice', 'wealth', 'play', 'home'];
const SHOW = 5;   // traces shown before "Show earlier"
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const date = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const day = iso => date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const wday = iso => date(iso).toLocaleDateString('en-US', { weekday: 'long' });
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// Label icons: 14px, 1.8px stroke, beside each tile's label.
const ico = d => `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  sun: ico('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>'),
  calendar: ico('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  compass: ico('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
  wave: ico('<path d="M2.5 9c2.2-2.6 4.2-2.6 6.3 0s4.2 2.6 6.4 0 4.1-2.6 6.3 0M2.5 16c2.2-2.6 4.2-2.6 6.3 0s4.2 2.6 6.4 0 4.1-2.6 6.3 0"/>'),
  sprout: ico('<path d="M12 21v-9M12 12c0-3.6-2.4-6-6.5-6 0 3.8 2.4 6 6.5 6zM12 15c0-3 2-5 5.5-5 0 3.2-2 5-5.5 5z"/>'),
};
const CHECK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const CLOSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

// ShardWeek: seven pieces of broken sea glass, Monday to Sunday. Each day keeps its own shape and tilt,
// so the row reads as found glass, not a chart. Shapes sit in a 20 by 24 box.
const SHARD = ['3,2 16,1 19,13 12,23 2,18', '5,1 18,4 17,19 8,23 1,12', '2,5 12,1 19,8 16,22 4,20', '6,1 17,3 19,16 10,23 2,14', '1,3 14,1 19,10 15,22 5,21', '4,2 15,2 19,12 13,22 3,19 1,9', '7,1 18,6 16,20 6,23 1,11'];
const TILT = [-7, 5, -3, 9, -10, 4, -5], LETTER = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
function shards(days, today) {
  const on = DAYS.filter((_, i) => days[i]);
  // the label says it in words; no count, here or anywhere
  const label = on.length ? `This week: tended ${list(on)}.` : 'This week: not tended yet.';
  return `<div class="tp-shards" role="img" aria-label="${label}">${SHARD.map((pts, i) => {
    const P = pts.split(' '), edge = P.slice(0, 3).join(' '), facet = `${P[0]} ${P[1]} ${P[P.length - 1]}`;
    const body = days[i]
      ? `<polygon points="${pts}" fill="var(--c)" fill-opacity=".82"/><polygon points="${facet}" fill="#fff" fill-opacity=".22"/><polyline points="${edge}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.1" stroke-linejoin="round"/>${i === today ? `<polygon points="${pts}" fill="none" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/>` : ''}`
      : `<polygon points="${pts}" fill="none" stroke="${i === today ? 'var(--ink)' : 'rgba(190,230,215,.3)'}" stroke-width="1.2" stroke-linejoin="round"${i === today ? ' stroke-dasharray="2.6 2.4"' : ''}/>`;
    return `<span${days[i] ? ' data-on' : ''}${i === today ? ' data-today' : ''} aria-hidden="true"><svg width="20" height="24" viewBox="0 0 20 24" style="transform:rotate(${TILT[i]}deg)">${body}</svg>${LETTER[i]}</span>`;
  }).join('')}</div>`;
}

let el = null, cb = null, shown = null, editing = false, earlier = false, tipsNow = {}, tab = 'today';
const TABS = [['today', 'Today'], ['week', 'This week'], ['compass', 'Compass'], ['traces', 'Traces']];
const root = document.documentElement;

function body(k) {
  const P = cb.model(k), L = P.linked, W = P.week, A = P.action;
  const field = (f, label, text, emptyText, cls) => `<div class="p-field">${label ? `<h4>${label}</h4>` : ''}${text ? `<p class="${cls || ''}" data-field="${f}">${esc(text)}</p>` : `<p class="p-note" data-field="${f}">${emptyText}</p>`}<button type="button" class="p-edit" data-edit="${f}">${text ? 'Change' : 'Write it'}</button></div>`;
  const items = it => `<ul class="p-list">${it.map(([d, t]) => `<li><time datetime="${d}">${day(d)}</time><span>${esc(t)}</span></li>`).join('')}</ul>`;
  const label = (icon, text) => `<h3 class="tp-label">${ICON[icon]}${text}</h3>`;

  // Today: one concrete action, one check, and the line that says how it tends the creature
  const tends = `<p class="tp-tends"><img src="${markSrc(k)}" alt="" width="18" height="18"><span><span class="vh">How this tends the pool: </span>${esc(tendsLine(k, P))}</span></p>`;
  const today = (A ? `<div class="tp-today"><p>${esc(A.name)}</p><button type="button" class="tp-check" data-log="${esc(A.id)}" aria-pressed="${A.done}" aria-label="${A.done ? 'Done today' : 'Mark it done'}: ${esc(A.name)}" title="${A.done ? 'Done today' : 'Mark it done'}">${CHECK}</button></div>
      ${P.small ? '<p class="p-note">Small day. Still counts.</p>' : ''}${A.note ? `<p class="p-note">${esc(A.note)}</p>` : ''}
      ${P.others.length ? `<div class="p-or"><span>${A.done ? 'Also today' : 'Or this happened'}</span>${P.others.map(o => `<button type="button" data-log="${esc(o.id)}" aria-pressed="${o.done}">${esc(o.name)}</button>`).join('')}</div>` : ''}`
    : '<p class="p-note">No activities set for this pillar yet.</p>')
    + tends + `<button type="button" class="p-tend" title="${esc(tipsNow[k] || '')}">Or tend it by hand: ${TEND[k].charAt(0).toLowerCase() + TEND[k].slice(1)}</button>`;

  // This week: the shards, what happened in words, the anchor in full, the plan, one small next step
  const happened = W.did.length ? `<ul class="p-list p-days">${W.did.map(([d, t]) => `<li><time datetime="${d}">${wday(d)}</time><span>${esc(t)}</span></li>`).join('')}</ul>` : `<p>${esc(W.tended || 'Not yet this week.')}</p>`;
  const anchors = W.anchors.map(a => `<div class="p-anchor"><p class="lab">${a.ahead ? "Next week's anchor" : "This week's anchor"}</p><p class="p-atext">${esc(a.text)}</p>
      ${a.small && a.small !== a.text ? `<p class="p-asmall">Smallest version: ${esc(a.small)}</p>` : ''}
      ${a.log.length ? `<ul>${a.log.map(([d, t]) => `<li>${esc(t)}</li>`).join('')}</ul>` : `<p class="p-awhere">${esc(a.where)}</p>`}${a.done ? `<p class="p-awhere">Done ${a.done}.</p>` : ''}</div>`).join('');
  const week = shards(W.days, W.todayIx) + (W.note ? `<p>${esc(W.note)}</p>` : '') + happened + anchors + (W.plan ? `<div class="p-field"><h4>${esc(W.plan.title)}</h4>${W.plan.note ? `<p class="p-note">${esc(W.plan.note)}</p>` : ''}${items(W.plan.items)}</div>` : '') + field('next', 'One small next step', P.next, 'Not set yet.');

  // Compass: the 2027 sentence, and what is linked to it
  let linked = '';
  if (L) {
    if (L.items) linked = L.items.length ? items(L.items) : `<p class="p-note">${esc(L.none)}</p>`;
    else if (L.stages) linked = L.stages.length ? `<ul class="p-list p-stages">${L.stages.map(([t, s]) => `<li><span>${esc(t)}</span><em>${esc(s)}</em></li>`).join('')}</ul>` : `<p class="p-note">${esc(L.none)}</p>`;
    linked = `<div class="p-field">${L.title ? `<h4>${esc(L.title)}</h4>` : ''}${L.note ? `<p class="p-note">${esc(L.note)}</p>` : ''}${linked}</div>`;
  }

  // Traces: her lines (filled dot), ritual answers (open ring), and the times it rested and came back, said in words
  const T = P.traces, vis = earlier ? T : T.slice(0, SHOW);
  const traces = T.length ? `<ol class="tp-traces">${vis.map(({ d, kind, t, drift, ritual }) => `<li${ritual || drift ? ' data-kind="ritual"' : ''}><small><time datetime="${d}">${day(d)}</time> · ${esc(kind)}</small><p>${esc(t)}</p></li>`).join('')}</ol>${T.length > SHOW ? `<button type="button" class="p-edit p-more" aria-expanded="${earlier}">${earlier ? 'Show less' : 'Show earlier'}</button>` : ''}`
    : '<p class="p-note">Traces show up here as you tend, write and answer.</p>';
  const seeds = P.seeds.length ? `<section class="tp-tile p-seed">${label('sprout', 'Seed for later')}<p>${P.seeds.map(esc).join(' · ')}</p><p class="p-note">Not started yet.</p></section>` : '';

  // one section at a time (the tabs above choose); Seed for later sits under the compass it grows toward
  if (tab === 'week') return `<section class="tp-tile p-week" role="tabpanel">${label('calendar', 'This week')}${week}</section>`;
  if (tab === 'compass') return `<section class="tp-tile p-compass" role="tabpanel">${label('compass', 'Compass')}${field('compass', '', P.compass, 'One sentence for the year. Write it once, change it any time.', 'tp-compass')}${linked}</section>${seeds}`;
  if (tab === 'traces') return `<section class="tp-tile p-hist" role="tabpanel">${label('wave', 'Traces')}<button type="button" class="p-edit p-add" data-edit="line">Add a line</button>${traces}</section>`;
  return `<section class="tp-tile p-today" role="tabpanel">${label('sun', 'Today')}${today}</section>`;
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
/** Choose the section shown. */
function setTab(t) {
  if (editing || !shown) return; tab = t; earlier = false;
  el.querySelectorAll('.p-tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === t)));
  const c = el.querySelector('.p-content'); c.innerHTML = body(shown); c.scrollTop = 0;
}
/** Phones: the panel is a bottom sheet with two heights. Peek leaves the creature in view; full is for reading. */
function setFull(on) {
  el.classList.toggle('full', !!on); const g = el.querySelector('.p-grab');
  g.setAttribute('aria-expanded', String(!!on)); g.setAttribute('aria-label', on ? 'Show the pool again' : 'Show more of the panel');
}

export function initPanels(callbacks) {
  cb = callbacks;
  el = document.createElement('aside');
  el.className = 'panel'; el.hidden = true; el.setAttribute('role', 'region');
  // the caustic and the glass are siblings: the glass throws its light on the pool beside it, never under the text
  el.innerHTML = `<div class="p-main tp-glass-wrap">
    <div class="p-strip" hidden></div>
    <div class="tp-caustic" aria-hidden="true"></div>
    <div class="p-glass tp-glass" aria-hidden="true"></div>
    <div class="p-body">
      <button type="button" class="p-grab" aria-expanded="false" aria-label="Show more of the panel"><i></i></button>
      <div class="p-top tp-tile">
        <header class="tp-head">
          <h2 tabindex="-1"></h2>
          <button type="button" class="tp-close p-back" aria-label="Back to the pool" title="Back to the pool">${CLOSE}</button>
        </header>
        <p class="p-state"><span class="tp-chip"><i></i><span class="p-look"></span></span></p>
        <p class="p-since"></p>
        <p class="p-rem" hidden></p>
        <div class="p-sw">
        <nav class="tp-switcher" aria-label="Pillars"></nav></div>
      </div>
      <div class="p-tabs" role="tablist" aria-label="Sections">${TABS.map(([t, n]) => `<button type="button" role="tab" data-tab="${t}" aria-selected="${t === tab}">${n}</button>`).join('')}</div>
      <div class="p-content"></div>
    </div></div>`;
  document.getElementById('page').appendChild(el);
  el.querySelector('.p-back').onclick = () => cb.leave();
  el.querySelector('.tp-switcher').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.k !== shown) cb.go(b.dataset.k); });
  el.querySelector('.p-content').addEventListener('click', e => {
    if (!shown) return; const g = e.target.closest('[data-log]'), b = e.target.closest('.p-edit');
    if (e.target.closest('.p-tend')) { cb.tend(shown); return; }
    if (g) { if (g.getAttribute('aria-pressed') !== 'true') { const id = g.dataset.log; cb.log(id); refreshPanel(); const n = el.querySelector(`[data-log="${id}"]`); n && n.focus && n.focus({ preventScroll: true }); } }
    else if (b && b.matches('.p-more')) { earlier = !earlier; refreshPanel(); el.querySelector('.p-more').focus({ preventScroll: true }); }
    else if (b) edit(shown, b.dataset.edit);
  });
  const sw = el.querySelector('.tp-switcher'); sw.addEventListener('scroll', fades, { passive: true }); new ResizeObserver(fades).observe(sw);
  el.querySelector('.p-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.tab); });
  // the sheet's handle: tap it, or drag it up or down. Reading on (scrolling the section) also lifts the sheet; back at the top it settles again.
  const grab = el.querySelector('.p-grab'), content = el.querySelector('.p-content'); let y0 = null, dragged = false;
  grab.addEventListener('pointerdown', e => { y0 = e.clientY; dragged = false; });
  addEventListener('pointerup', e => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; if (Math.abs(dy) > 24) { dragged = true; setFull(dy < 0); } });
  grab.addEventListener('click', () => { if (dragged) { dragged = false; return; } setFull(!el.classList.contains('full')); });
  let was = 0; content.addEventListener('scroll', () => {
    if (document.body.dataset.layout !== 'phone') return; const t = content.scrollTop;
    if (t > 24 && !el.classList.contains('full')) setFull(true); else if (t <= 0 && was > 0 && el.classList.contains('full')) setFull(false);
    was = t;
  }, { passive: true });
}

/** Show the panel for pillar k (or hide it when k is null). rise: the pane comes up out of the water.
    The page never scrolls: the panel has a fixed place (a full-height left panel on wide screens, a bottom sheet on phones)
    and its one open section scrolls inside it. */
export function showPanel(k, state, tips, names, rise) {
  if (!k) {
    if (el.hidden) return;
    el.classList.add('leaving'); el.classList.remove('rise');
    setFull(false);
    clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; el.classList.remove('leaving'); el.style.translate = ''; shown = null; }, 260);
    cb.drift(0, 0); return;
  }
  clearTimeout(el._t); el.classList.remove('leaving'); el.style.translate = '';
  const first = el.hidden || !shown;
  el.hidden = false;
  if (first) { tab = 'today'; el.querySelectorAll('.p-tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab))); setFull(false); el.classList.remove('rise'); void el.offsetWidth; if (rise) el.classList.add('rise'); }
  if (k !== shown) {
    const swap = () => {
      shown = k; earlier = false; tipsNow = tips; el.setAttribute('aria-label', names[k]); el.dataset.p = k;   // data-p sets the pillar's creature color
      el.querySelector('h2').textContent = names[k];
      el.querySelector('.p-content').innerHTML = body(k);
      const st = el.querySelector('.p-strip'), h = cb.strip(); st.innerHTML = h; st.hidden = !h;
      el.querySelector('.p-content').scrollTop = 0; cb.drift(0, 0);
      paintState(k, state, names); el.classList.remove('swap');
    };
    if (first) swap(); else { el.classList.add('swap'); clearTimeout(el._s); el._s = setTimeout(swap, 180); }
  } else paintState(k, state, names);
}
/** The status (the look in the chip, one sentence under it) and the switcher, which dims with each pillar's look.
    The switcher always scrolls sideways: four and a half marks show, so one is cut at the edge, and it fades where there is more. */
function paintState(k, state, names) {
  const V = cb.model(k), S = status(k, V), looks = cb.looks(), sw = el.querySelector('.tp-switcher'), moved = sw.dataset.k !== k;
  el.querySelector('.tp-chip').dataset.state = V.look; el.querySelector('.p-look').textContent = S.word; el.querySelector('.p-since').textContent = S.line;
  // a quiet pillar gets its creature's reminder, in the same words as its card in Meet the six
  const rem = el.querySelector('.p-rem'), quiet = V.look === 'resting' || V.look === 'dormant'; rem.hidden = !quiet; rem.textContent = quiet ? reminder(k) : '';
  sw.innerHTML = ORDER.map(q => `<button type="button" data-k="${q}" data-p="${q}" data-state="${looks[q]}"${q === k ? ' aria-current="true"' : ''} aria-label="${names[q]}, ${looks[q]}" title="${names[q]}"><img src="${markSrc(q)}" alt="" width="20" height="20"></button>`).join('');
  if (moved) { sw.dataset.k = k; const b = sw.querySelector('[aria-current]'); sw.scrollLeft = b.offsetLeft - (sw.clientWidth - b.offsetWidth) / 2; }
  fades();
}
function fades() { const sw = el.querySelector('.tp-switcher'), w = sw.parentElement; w.toggleAttribute('data-l', sw.scrollLeft > 2); w.toggleAttribute('data-r', sw.scrollLeft < sw.scrollWidth - sw.clientWidth - 2); }
export const panelHeading = () => el && el.querySelector('h2');
