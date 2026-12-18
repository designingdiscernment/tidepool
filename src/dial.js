// The time dial: a round glass control that previews any moment in 2027.
// Inner ring: 24 hours, noon at the top. Outer ring: the days of the month, with marks on ritual days.
// It opens as a popover from the nav bar (top right) and closes once a time is chosen.
// The nav bar is the one home for everything that floats: the time, the ritual entry, the still toggle and the data menu.
import { clock, YEAR, daysIn, dayMark, moments, markMoment, monthName, fmtMoment, fmtTime, lightAt, rituals } from './time.js';

const TAU = Math.PI * 2;
const R = { dayOut: 106, dayIn: 80, dayNum: 90, mark: 101, hourOut: 76, hourIn: 52, hourMid: 64 };
const pt = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];            // angle 0 at the top, clockwise
const xy = (r, a) => pt(r, a).map(v => v.toFixed(2)).join(' ');
const hourAngle = h => ((h - 12) / 24) * TAU;                         // noon at the top
const css = c => `rgb(${c.map(v => Math.round(Math.min(1, v) * 255)).join(',')})`;
const RITUAL_WORDS = { anchor: 'Set the anchor', drift: 'Drift check', moon: 'Full moon', tide: 'Tide check' };

// Small marks drawn at the origin, about 7 units across.
const GLYPH = {
  anchor: '<circle cy="-2.6" r="1"/><path d="M0-1.6V3M-2.6.6C-2.4 2.6-1 3 0 3s2.4-.4 2.6-2.4M-1.4-.4h2.8"/>',
  wave: '<path d="M-3.2.6C-2.2-1.2-1-1.2 0 .2s2.2 1.4 3.2-.4"/>',
  moon: '<path d="M1.4-2.8A3 3 0 1 0 1.4 2.8 2.3 2.3 0 0 1 1.4-2.8Z" fill="currentColor" stroke="none"/>',
};

export function initDial() {
  const root = document.getElementById('chrome');
  root.innerHTML = `
    <div class="nav glass" role="group" aria-label="Time, rituals and your data">
      <button type="button" class="clockface" aria-expanded="false" aria-controls="dial"><svg viewBox="-12 -12 24 24" aria-hidden="true"><circle r="9.5" class="cf-ring"/><path class="cf-hand" d="M0 0V-6.5"/><circle class="cf-dot" r="1.6"/></svg><span class="nav-time"><i class="nav-pre">Preview</i><span class="nav-day"></span><span class="nav-clock"></span></span></button>
      <button type="button" class="bnow" hidden>Now</button>
    </div>
    <div id="dial" class="dial glass" hidden>
      <svg class="rings" viewBox="-110 -110 220 220" tabindex="0" role="slider" aria-label="Time dial: arrow keys move by the hour, Shift and arrow keys by the day"></svg>
      <div class="hub">
        <div class="mrow"><button type="button" class="mprev" aria-label="Previous month">‹</button><b class="mname"></b><button type="button" class="mnext" aria-label="Next month">›</button></div>
        <p class="htime"></p>
        <p class="hrit"></p>
        <span class="hbtn"><button type="button" class="hnow">Now</button><button type="button" class="hfold" aria-label="Fold the time dial">Fold</button></span>
      </div>
    </div>`;
  const $ = s => root.querySelector(s), nav = $('.nav'), face = $('.clockface'), dial = $('#dial'), svg = $('.rings');
  let open = false, drag = null, closing = 0;

  const cur = () => clock.base();
  const go = d => clock.preview(d);
  const setHour = (h, snap) => {
    const d = cur();
    if (snap) for (const m of moments(d.getFullYear(), d.getMonth(), d.getDate())) if (Math.abs(h - m.h) < .42) h = m.h;   // gentle pull to ritual moments
    const mins = Math.round(h * 12) * 5;
    d.setHours(Math.floor(mins / 60) % 24, mins % 60, 0, 0); go(d);
  };
  const setDay = day => { const d = cur(); d.setDate(Math.min(day, daysIn(d.getFullYear(), d.getMonth()))); go(d); };
  const stepMonth = n => { const d = cur(), day = d.getDate(), m = Math.min(11, Math.max(0, d.getMonth() + n)); d.setDate(1); d.setMonth(m); d.setDate(Math.min(day, daysIn(YEAR, m))); go(d); };
  const stepHours = n => { const d = cur(); d.setMinutes(0, 0, 0); d.setHours(d.getHours() + n); go(d); };
  const stepDays = n => { const d = cur(); d.setDate(d.getDate() + n); go(d); };

  function draw() {
    const d = clock.date, y = d.getFullYear(), m = d.getMonth(), day = d.getDate(), n = daysIn(y, m), h = d.getHours() + d.getMinutes() / 60;
    const preview = clock.mode === 'preview';
    $('.bnow').hidden = !preview; nav.classList.toggle('is-preview', preview);
    $('.nav-day').textContent = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); $('.nav-clock').textContent = fmtTime(d);
    const ha = hourAngle(h), [fx, fy] = pt(6.5, ha), [dx, dy] = pt(9.5, ha), night = lightAt(d).night > .5;
    face.querySelector('.cf-hand').setAttribute('d', `M0 0L${fx.toFixed(2)} ${fy.toFixed(2)}`);
    const dot = face.querySelector('.cf-dot'); dot.setAttribute('cx', dx.toFixed(2)); dot.setAttribute('cy', dy.toFixed(2)); dot.classList.toggle('moon', night);
    face.setAttribute('aria-label', `${open ? 'Close' : 'Open'} the time dial. ${preview ? 'Previewing' : 'Now'}: ${fmtMoment(d)}`);
    face.title = 'Time dial';
    if (!open) return;

    let g = '';
    // hour ring: each hour takes the colour of its sky
    for (let i = 0; i < 24; i++) {
      const L = lightAt(new Date(y, m, day, i, 30)), c = L.sky.map((v, j) => v * .5 + L.amb[j] * 1.1 + L.sun[j] * .12);
      const a0 = hourAngle(i), a1 = hourAngle(i + 1);
      g += `<path d="M${xy(R.hourOut, a0)}A${R.hourOut} ${R.hourOut} 0 0 1 ${xy(R.hourOut, a1)}L${xy(R.hourIn, a1)}A${R.hourIn} ${R.hourIn} 0 0 0 ${xy(R.hourIn, a0)}Z" fill="${css(c)}" class="hseg"/>`;
      g += `<path d="M${xy(R.hourIn, a0)}L${xy(R.hourIn + (i % 6 ? 3 : 6), a0)}" class="tick"/>`;
    }
    for (const [hh, label] of [[12, 'noon'], [18, '6 pm'], [0, 'midnight'], [6, '6 am']]) g += `<text class="hlab${hh >= 6 && hh <= 18 ? ' day' : ''}" x="${pt(R.hourMid, hourAngle(hh))[0].toFixed(2)}" y="${(pt(R.hourMid, hourAngle(hh))[1] + 2.2).toFixed(2)}">${label}</text>`;
    for (const mo of moments(y, m, day)) g += `<circle class="rmark" cx="${pt(R.hourOut - 3.2, hourAngle(mo.h))[0].toFixed(2)}" cy="${pt(R.hourOut - 3.2, hourAngle(mo.h))[1].toFixed(2)}" r="1.5"/>`;
    // day ring
    for (let i = 1; i <= n; i++) {
      const a = ((i - .5) / n) * TAU, on = i === day, mk = dayMark(y, m, i), [nx, ny] = pt(R.dayNum, a), [mx, my] = pt(R.mark, a);
      if (on) { const a0 = ((i - 1) / n) * TAU, a1 = (i / n) * TAU; g += `<path class="dsel" d="M${xy(R.dayOut, a0)}A${R.dayOut} ${R.dayOut} 0 0 1 ${xy(R.dayOut, a1)}L${xy(R.dayIn, a1)}A${R.dayIn} ${R.dayIn} 0 0 0 ${xy(R.dayIn, a0)}Z"/>`; }
      g += `<text class="dnum${on ? ' on' : ''}${mk ? ' mk' : ''}" x="${nx.toFixed(2)}" y="${(ny + 2.6).toFixed(2)}">${i}</text>`;
      if (mk) g += `<g class="glyph${on ? ' on' : ''}" transform="translate(${mx.toFixed(2)} ${my.toFixed(2)}) scale(.82)">${GLYPH[mk]}</g>`;
    }
    // hour handle
    const [hx, hy] = pt(R.hourMid, ha);
    g += `<circle class="hhandle${night ? ' moon' : ''}" cx="${hx.toFixed(2)}" cy="${hy.toFixed(2)}" r="7.5"/>`;
    svg.innerHTML = `<circle r="${R.dayOut}" class="ringbg"/><circle r="${R.dayIn - 2}" class="gap"/>` + g;
    svg.setAttribute('aria-valuetext', fmtMoment(d));
    $('.mname').textContent = monthName(m); $('.htime').textContent = fmtTime(d);
    const rt = rituals(d), openR = ['moon', 'anchor', 'drift'].filter(k => rt[k]).map(k => RITUAL_WORDS[k]);
    $('.hrit').textContent = openR[0] || '';
    $('.hnow').hidden = !preview; $('.mprev').disabled = m === 0 && y === YEAR; $('.mnext').disabled = m === 11 && y === YEAR;
  }

  function setOpen(on) { clearTimeout(closing); open = on; dial.hidden = !on; face.setAttribute('aria-expanded', String(on)); document.body.classList.toggle('dial-open', on); draw(); if (on) svg.focus({ preventScroll: true }); }

  // pointer: which ring by radius, which value by angle
  const where = e => { const b = svg.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width - .5) * 220, y = ((e.clientY - b.top) / b.height - .5) * 220, a = (Math.atan2(x, -y) + TAU) % TAU; return { r: Math.hypot(x, y), a }; };
  const apply = (ring, a) => { if (ring === 'hour') setHour(((a / TAU) * 24 + 12) % 24, true); else setDay(Math.floor((a / TAU) * daysIn(cur().getFullYear(), cur().getMonth())) + 1); };
  svg.addEventListener('pointerdown', e => {
    const { r, a } = where(e); if (r > R.dayOut + 4 || r < R.hourIn - 4) return;
    drag = { ring: r >= (R.dayIn + R.hourOut) / 2 ? 'day' : 'hour', x: e.clientX, y: e.clientY, moved: false };
    try { svg.setPointerCapture(e.pointerId); } catch (_) {}
    apply(drag.ring, a); e.preventDefault();
  });
  svg.addEventListener('pointermove', e => { if (!drag) return; if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5) drag.moved = true; if (drag.moved) apply(drag.ring, where(e).a); });
  const end = () => {
    if (drag && drag.ring === 'day' && !drag.moved) {   // a tap on a marked day goes straight to its ritual moment
      const d = cur(), mh = markMoment(d.getFullYear(), d.getMonth(), d.getDate());
      if (mh !== null) { d.setHours(mh, 0, 0, 0); go(d); }
    }
    if (drag && drag.ring === 'hour') closing = setTimeout(() => setOpen(false), 600);   // a time is chosen: the popover closes
    drag = null;
  };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);

  svg.addEventListener('keydown', e => {
    const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (dir) { e.shiftKey ? stepDays(dir) : stepHours(dir); e.preventDefault(); }
    else if (e.key === 'PageUp') { stepMonth(-1); e.preventDefault(); }
    else if (e.key === 'PageDown') { stepMonth(1); e.preventDefault(); }
    else if (e.key === 'Home') { clock.now(); e.preventDefault(); }
  });
  dial.addEventListener('keydown', e => { if (e.key === 'Escape') { setOpen(false); face.focus(); } });
  $('.mprev').addEventListener('click', () => stepMonth(-1)); $('.mnext').addEventListener('click', () => stepMonth(1));
  $('.hnow').addEventListener('click', () => clock.now()); $('.bnow').addEventListener('click', () => clock.now());
  face.addEventListener('click', () => setOpen(!open));
  $('.hfold').addEventListener('click', () => { setOpen(false); face.focus(); });

  clock.on(draw);
  const q = new URLSearchParams(location.search);
  document.addEventListener('pointerdown', e => { if (open && !dial.contains(e.target) && !face.contains(e.target)) setOpen(false); });
  svg.addEventListener('pointerdown', () => clearTimeout(closing));
  setOpen(q.has('dial'));
}
