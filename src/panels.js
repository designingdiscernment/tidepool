// Glass pillar panels: the pane that rises beside a creature in focus.
// Order (PRD): name and state, 2027 compass, this week, traces (newest first), one small next step, linked items.
// Words and dates only. Never counts, streaks, scores or percentages.

// Sample content. Phase 4 moves this into src/data.js with saving, export and import.
export const SAMPLE = {
  lead: {
    compass: "Lead the way I'd want to be led: clear, unhurried, generous with credit.",
    week: 'Asked to run the design review on Tuesday. That was the deliberate move.',
    traces: [
      ['2027-01-06', 'Wednesday note', 'On course. The review went well because I prepared the questions, not the answers.'],
      ['2027-01-04', 'Saved line', 'Said no to the extra steering group. It felt like leading.'],
      ['2026-12-27', 'Full moon answer', 'Appetite: mentoring the new designers. Proving: the late-night deck.'],
      ['2026-12-16', 'Wednesday note', "Drifting. Too many meetings I didn't need to be in."],
      ['2026-12-09', 'Saved line', 'Wrote the team principles draft before anyone asked.'],
      ['2026-11-29', 'Full moon answer', 'The most energy came from the crit I ran without slides.'],
    ],
    next: 'Block an hour Friday to write up the review notes for the team.',
    linked: { title: 'Moves made this month', items: [['2027-01-05', 'Asked to run the January design review']] },
  },
  body: {
    compass: 'Trust my body more each month. Strength first, and the rest follows.',
    week: 'Strength on Monday and Thursday. Reformer Pilates on Saturday.',
    traces: [
      ['2027-01-04', 'Saved line', 'Heavier deadlifts than December. Slept like a stone.'],
      ['2026-12-30', 'Wednesday note', 'Holiday week. Ten-minute sessions still counted.'],
      ['2026-12-27', 'Full moon answer', 'Yes. I carried the tree up the stairs on my own.'],
      ['2026-12-14', 'Saved line', 'Skin care is just part of the evening now.'],
      ['2026-11-29', 'Full moon answer', 'More than last month. My back stopped complaining.'],
    ],
    next: 'Pack the gym bag on Wednesday night.',
    linked: { title: "This week's workouts", note: 'From the weekly reset', items: [['2027-01-04', 'Lower body strength'], ['2027-01-07', 'Upper body and carries'], ['2027-01-09', 'Reformer Pilates']] },
  },
  voice: {
    compass: 'Turn Designing Discernment into a body of work people can find.',
    week: 'Moved the retreat essay from draft to edit.',
    traces: [
      ['2027-01-05', 'Ink line', "The essay's real subject is taste as a practice, not a gift."],
      ['2027-01-03', 'Saved line', 'Fifteen minutes on Designing Discernment before email.'],
      ['2026-12-27', 'Full moon answer', 'The crit essays are starting to talk to each other.'],
      ['2026-12-16', 'Wednesday note', 'Stuck on the opening. Wrote it badly on purpose.'],
      ['2026-12-02', 'Ink line', 'Discernment is choosing what to leave out.'],
    ],
    next: 'Send the draft to one reader.',
    linked: { title: 'Ideas by stage', note: 'From the Notion Content database', stages: [['Retreat essay', 'Edit'], ['Critique as care', 'Draft'], ['Small days still count', 'Seed'], ['Discernment talk outline', 'Seed']] },
  },
  wealth: {
    compass: 'Money that runs quietly, so it never runs my week.',
    week: 'Money ritual done on Sunday. On course.',
    traces: [
      ['2027-01-03', 'Saved line', 'Ritual done with coffee. On course.'],
      ['2026-12-27', 'Full moon answer', 'It made the trip to see family easy to say yes to.'],
      ['2026-11-29', 'Saved line', 'Drifting a little. Named it, moved one thing, done.'],
    ],
    next: 'Look at the move fund on Sunday, then close the tab.',
    linked: { title: null, note: 'Nothing else lives here. No balances, ever.' },
  },
  play: {
    compass: 'Play outside and build silly things with people I like.',
    week: 'Pickleball on Saturday morning. A dinner plan for Friday.',
    traces: [
      ['2027-01-02', 'Saved line', 'Built a tiny generative tide pool sketch. Laughed out loud.'],
      ['2026-12-30', 'Wednesday note', 'Reached out to an old studio friend. Felt lighter all day.'],
      ['2026-12-27', 'Full moon answer', 'Energy came from the climbing gym and the coding night.'],
      ['2026-12-12', 'Saved line', 'Said yes to the last-minute hike.'],
    ],
    next: 'Book the court for Saturday.',
    linked: { title: 'Recent outings and builds', items: [['2027-01-02', 'Generative tide pool sketch'], ['2026-12-29', 'Climbing gym'], ['2026-12-19', 'Holiday market walk']] },
  },
  home: {
    compass: 'Live here fully while the Bay Area move takes shape for summer.',
    week: 'Shortlisted neighborhoods for the move. Hung the prints in the hall.',
    traces: [
      ['2027-01-05', 'Saved line', 'The hall finally looks like someone lives here.'],
      ['2026-12-30', 'Wednesday note', 'On course. Ten-minute tidies are enough.'],
      ['2026-12-27', 'Full moon answer', 'An ordinary Tuesday there: walk to coffee, light in the kitchen, a desk by a window.'],
    ],
    next: 'Ask friends in the Bay Area what they love about their neighborhoods.',
    linked: { title: 'Move steps, in order', stages: [['Pick the move window', 'Done'], ['Shortlist neighborhoods', 'Now'], ['Visit in March', 'Next'], ['Sort the storage unit', 'Later'], ['Book movers', 'Later']] },
  },
};

const TEND = { lead: 'Hold the sea star', body: 'Send a wave', voice: 'Ink a line', wealth: 'Catch the shine', play: 'Brush the anemone', home: 'Offer the spare shell' };
const STATE = { out: 'out today', settled: 'settled', tucked: 'tucked away' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const day = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };

let el = null, cb = null, shown = null, sheet = 'peek';
const phone = () => document.body.dataset.layout === 'phone';

function body(k) {
  const P = SAMPLE[k], L = P.linked;
  const traces = P.traces.map(([d, kind, t]) => `<li><p class="p-meta"><time datetime="${d}">${day(d)}</time> · ${esc(kind)}</p><p>${esc(t)}</p></li>`).join('');
  let linked = '';
  if (L.items) linked = `<ul class="p-list">${L.items.map(([d, t]) => `<li><time datetime="${d}">${day(d)}</time><span>${esc(t)}</span></li>`).join('')}</ul>`;
  else if (L.stages) linked = `<ul class="p-list p-stages">${L.stages.map(([t, s]) => `<li><span>${esc(t)}</span><em>${esc(s)}</em></li>`).join('')}</ul>`;
  return `
    <section><h3>2027 compass</h3><p class="p-big" data-field="compass">${esc(P.compass)}</p><button type="button" class="p-edit" data-edit="compass">Change</button></section>
    <section><h3>This week</h3><p>${esc(P.week)}</p></section>
    <section><h3>Traces</h3><ol class="p-traces">${traces}</ol></section>
    <section><h3>One small next step</h3><p class="p-big" data-field="next">${esc(P.next)}</p><button type="button" class="p-edit" data-edit="next">Change</button></section>
    <section>${L.title ? `<h3>${esc(L.title)}</h3>` : ''}${L.note ? `<p class="p-note">${esc(L.note)}</p>` : ''}${linked}</section>`;
}

/** Edit the compass or next step in place. Saved in memory until Phase 4 adds storage. */
function edit(k, f) {
  const sec = el.querySelector(`[data-edit="${f}"]`).parentElement, p = sec.querySelector('[data-field]'), b = sec.querySelector('.p-edit');
  const ta = document.createElement('textarea'); ta.value = SAMPLE[k][f]; ta.rows = 3; ta.className = 'p-ta'; ta.setAttribute('aria-label', f === 'compass' ? '2027 compass' : 'One small next step');
  const row = document.createElement('div'); row.className = 'p-row'; row.innerHTML = '<button type="button" class="p-save">Save</button><button type="button" class="p-cancel">Cancel</button>';
  p.hidden = b.hidden = true; sec.append(ta, row); ta.focus();
  const done = save => { if (save && ta.value.trim()) { SAMPLE[k][f] = ta.value.trim(); p.textContent = SAMPLE[k][f]; } ta.remove(); row.remove(); p.hidden = b.hidden = false; b.focus(); };
  row.querySelector('.p-save').onclick = () => done(true); row.querySelector('.p-cancel').onclick = () => done(false);
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); done(true); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(false); } });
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
