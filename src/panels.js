// Glass pillar panels: the pane that rises beside a creature in focus.
// Order (PRD): name and state, 2027 compass, this week, traces (newest first), one small next step, linked items.
// Words and dates only. Never counts, streaks, scores or percentages.

// Content comes from the store (data.js) through cb.model(k): what was true on the clock's date.

const TEND = { lead: 'Hold the sea star', body: 'Send a wave', voice: 'Ink a line', wealth: 'Catch the shine', play: 'Brush the anemone', home: 'Offer the spare shell' };
const STATE = { out: 'out today', settled: 'settled', tucked: 'tucked away' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const day = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };

let el = null, cb = null, shown = null, sheet = 'peek', editing = false;
const phone = () => document.body.dataset.layout === 'phone';

function body(k) {
  const P = cb.model(k), L = P.linked;
  const traces = P.traces.length ? `<ol class="p-traces">${P.traces.map(({ d, kind, t }) => `<li><p class="p-meta"><time datetime="${d}">${day(d)}</time> · ${esc(kind)}</p><p>${esc(t)}</p></li>`).join('')}</ol>`
    : '<p class="p-note">Traces show up here as you tend, write and answer.</p>';
  let linked = '';
  if (L.items) linked = L.items.length ? `<ul class="p-list">${L.items.map(([d, t]) => `<li><time datetime="${d}">${day(d)}</time><span>${esc(t)}</span></li>`).join('')}</ul>` : `<p class="p-note">${esc(L.none)}</p>`;
  else if (L.stages) linked = L.stages.length ? `<ul class="p-list p-stages">${L.stages.map(([t, s]) => `<li><span>${esc(t)}</span><em>${esc(s)}</em></li>`).join('')}</ul>` : `<p class="p-note">${esc(L.none)}</p>`;
  const field = (f, label, text, emptyText) => `<section><h3>${label}</h3>${text ? `<p class="p-big" data-field="${f}">${esc(text)}</p>` : `<p class="p-note" data-field="${f}">${emptyText}</p>`}<button type="button" class="p-edit" data-edit="${f}">${text ? 'Change' : 'Write it'}</button></section>`;
  return field('compass', '2027 compass', P.compass, 'One sentence for the year. Write it once, change it any time.') + `
    <section><h3>This week</h3><p>${esc(P.week)}</p></section>
    <section><h3>Traces</h3><button type="button" class="p-edit p-add" data-edit="line">Add a line</button>${traces}</section>` +
    field('next', 'One small next step', P.next, 'Not set yet.') + `
    <section>${L.title ? `<h3>${esc(L.title)}</h3>` : ''}${L.note ? `<p class="p-note">${esc(L.note)}</p>` : ''}${linked}</section>`;
}

/** Write in place: the compass, the next step, or a new saved line. The store dates it by the clock. */
function edit(k, f) {
  const b = el.querySelector(`[data-edit="${f}"]`), sec = b.parentElement, p = sec.querySelector('[data-field]');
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
  if (!el || el.hidden || !shown || editing) return;
  const sc = el.querySelector('.p-scroll'), top = sc.scrollTop;
  el.querySelector('.p-content').innerHTML = body(shown); sc.scrollTop = top;
}

function setSheet(s) { sheet = s; el.dataset.sheet = s; const g = el.querySelector('.p-grab'); g.setAttribute('aria-expanded', String(s === 'full')); g.setAttribute('aria-label', s === 'full' ? 'Show less' : 'Show more'); el.style.removeProperty('--drag'); }

export function initPanels(callbacks) {
  cb = callbacks;
  el = document.createElement('aside');
  el.className = 'panel'; el.hidden = true; el.setAttribute('role', 'region');
  el.innerHTML = `<div class="p-glass glass" aria-hidden="true"></div>
    <div class="p-body">
      <button type="button" class="p-grab" aria-expanded="false" aria-label="Show more"><span></span></button>
      <header class="p-head">
        <button type="button" class="p-prev" aria-label="Previous pillar">‹</button>
        <div class="p-name"><h2 tabindex="-1"></h2><p class="p-state"></p></div>
        <button type="button" class="p-next" aria-label="Next pillar">›</button>
      </header>
      <div class="p-acts"><button type="button" class="p-tend"></button><button type="button" class="p-back">Back to the pool</button></div>
      <div class="p-scroll"><div class="p-content"></div></div>
    </div>`;
  document.getElementById('chrome').appendChild(el);
  el.querySelector('.p-prev').onclick = () => cb.step(-1);
  el.querySelector('.p-next').onclick = () => cb.step(1);
  el.querySelector('.p-back').onclick = () => cb.leave();
  el.querySelector('.p-tend').onclick = () => shown && cb.tend(shown);
  el.querySelector('.p-content').addEventListener('click', e => { const b = e.target.closest('.p-edit'); if (b && shown) edit(shown, b.dataset.edit); });
  const sc = el.querySelector('.p-scroll');
  sc.addEventListener('scroll', () => { const m = sc.scrollHeight - sc.clientHeight; cb.drift(m > 4 ? sc.scrollTop / m : 0); }, { passive: true });
  // phone: the sheet rests at half height; pull up to open it fully, pull down to go back to the pool
  const grab = el.querySelector('.p-grab');
  grab.onclick = () => { if (!grab.dataset.dragged) setSheet(sheet === 'full' ? 'peek' : 'full'); delete grab.dataset.dragged; };
  let d0 = null;
  for (const h of [grab, el.querySelector('.p-head')]) {
    h.addEventListener('pointerdown', e => { if (!phone() || e.target.closest('.p-prev,.p-next')) return; d0 = { y: e.clientY, t: performance.now() }; h.setPointerCapture(e.pointerId); el.classList.add('dragging'); });
    h.addEventListener('pointermove', e => { if (d0) el.style.setProperty('--drag', (e.clientY - d0.y) + 'px'); });
    const end = e => {
      if (!d0) return; const dy = e.clientY - d0.y; d0 = null; el.classList.remove('dragging');
      if (Math.abs(dy) > 8) grab.dataset.dragged = '1';
      if (dy < -40) setSheet('full'); else if (dy > 60) { if (sheet === 'full') setSheet('peek'); else { el.style.removeProperty('--drag'); cb.leave(); } } else el.style.removeProperty('--drag');
    };
    h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
  }
}

/** Show the panel for pillar k (or hide it when k is null). rise: the pane comes up out of the water. */
export function showPanel(k, state, tips, names, rise) {
  if (!k) {
    if (el.hidden) return;
    el.classList.add('leaving'); el.classList.remove('rise');
    clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; el.classList.remove('leaving'); shown = null; }, 260);
    cb.drift(0); return;
  }
  clearTimeout(el._t); el.classList.remove('leaving');
  const first = el.hidden || !shown;
  el.hidden = false;
  if (first) { setSheet('peek'); el.classList.remove('rise'); void el.offsetWidth; if (rise) el.classList.add('rise'); }
  if (k !== shown) {
    const swap = () => {
      shown = k; el.setAttribute('aria-label', names[k]);
      el.querySelector('h2').textContent = names[k];
      el.querySelector('.p-content').innerHTML = body(k);
      el.querySelector('.p-scroll').scrollTop = 0; cb.drift(0);
      paintState(k, state, tips); el.classList.remove('swap');
    };
    if (first) swap(); else { el.classList.add('swap'); clearTimeout(el._s); el._s = setTimeout(swap, 180); }
  } else paintState(k, state, tips);
}
function paintState(k, state, tips) {
  el.querySelector('.p-state').textContent = STATE[state];
  const b = el.querySelector('.p-tend'); b.textContent = TEND[k]; b.title = tips[k];
}
export const panelHeading = () => el && el.querySelector('h2');
