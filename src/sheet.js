// Sheets that ride over the pool on phones (home, the pillar view, looking back). Each is a full-height scroller with an empty
// stretch on top, so scrolling lifts the sheet over the pool. Two things iOS needs, both found in the simulator on December 28:
// 1. It will not scroll a box that ignores touches. So the scroller takes them, and any that land on the empty stretch are handed
//    to what is underneath: the pool gets the whole gesture (tap, drag, draw), a creature's label gets its tap.
// 2. With the keyboard up the page keeps its full height behind the keys, and a swipe drags the whole page into empty space. So the
//    scroller ends where the keys begin. innerHeight can't be trusted for this (see the iOS keyboard trap in CLAUDE.md).
const phone = () => document.body.dataset.layout === 'phone';

/** sc: the scroller. head(): how much to leave above a field being written in. closed(): the keyboard has gone. */
export function phoneSheet(sc, { head = () => 60, closed } = {}) {
  let tap = null, pool = null;
  const under = e => document.elementsFromPoint(e.clientX, e.clientY).find(n => !sc.contains(n)), hand = (e, to) => to.dispatchEvent(new PointerEvent(e.type, e));
  sc.addEventListener('touchstart', e => { if (e.target === sc && phone()) e.preventDefault(); }, { passive: false });
  sc.addEventListener('pointerdown', e => {
    tap = pool = null; if (e.target !== sc || !phone()) return; const u = under(e); if (!u) return;
    if (u.matches('.gl')) { e.stopPropagation(); pool = u; hand(e, u); }   // the pool captures the pointer; what iOS still sends here (the end of a still tap) is passed on below
    else { const b = u.closest('button'); if (b) tap = { b, x: e.clientX, y: e.clientY }; }
  });
  for (const t of ['pointerup', 'pointercancel']) sc.addEventListener(t, e => { if (pool && e.target === sc) { const g = pool; pool = null; e.stopPropagation(); hand(e, g); } });
  sc.addEventListener('pointerup', e => { const t = tap; tap = null; if (t && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 10) t.b.click(); });
  sc.addEventListener('pointermove', e => { if (e.target !== sc || !phone()) return; if (e.buttons) { if (pool) hand(e, pool); return; } const u = under(e); if (u && u.matches('.gl')) hand(e, u); });

  let keys = 0, tall = 0, on = false;
  const field = () => { const t = document.activeElement; return t && t.matches('textarea,input') && sc.contains(t) ? t.closest('.sd-field') || t : null; };
  function look() {
    const f = field(), v = window.visualViewport, h = f && phone() && v ? Math.round(document.documentElement.clientHeight - v.height * v.scale) : 0, k = h > 120 ? h : 0;
    if (k !== keys) {
      keys = k; document.body.classList.toggle('sheet-kb', !!k); sc.style.bottom = k ? k + 'px' : '';
      if (phone()) scrollTo(0, 0);
      if (k) { tall = f.offsetHeight; sc.scrollTop += f.getBoundingClientRect().top - sc.getBoundingClientRect().top - head(); } else if (closed) closed();
    } else if (k && f.offsetHeight !== tall) { tall = f.offsetHeight; const over = f.getBoundingClientRect().bottom + 12 - sc.getBoundingClientRect().bottom; if (over > 0) sc.scrollTop += over; }
    on = !!f || !!keys; if (on) requestAnimationFrame(look);
  }
  sc.addEventListener('focusin', () => { if (!on && phone() && field()) { on = true; look(); } });
}
