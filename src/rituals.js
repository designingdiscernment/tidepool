// The check-in: "Did any of these happen today?" Beth picks activities, never pillars; the app routes each one
// to its pillar (or two), and the creature responds on the spot. Its entry point is a button in the nav bar.
// It opens in the left column (under the title zone), so the pool stays in view while she answers.
// The guided rituals (Sunday, Wednesday, full moon) will be built on this in redesign phase 4.
import { clock } from './time.js';

const CREATURE = { lead: 'the sea star', body: 'the sea palm', voice: 'the octopus', wealth: 'the abalone', play: 'the anemone', home: 'the hermit crab' };
const RANK = { dormant: 0, resting: 1, steady: 2, thriving: 3 };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const both = a => a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
let api = null, btn = null, strip = null, open = false, order = [], all = false;
const SHORT = 8;   // the likeliest few first; the rest are one tap away

export function initCheckin(a) {
  api = a;
  const root = document.getElementById('chrome'), nav = root.querySelector('.nav');
  btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'checkb'; btn.textContent = 'Check in'; btn.setAttribute('aria-expanded', 'false');
  nav.insertBefore(btn, nav.querySelector('.stillb,.databtn'));
  strip = document.createElement('div');
  strip.className = 'rstrip glass'; strip.hidden = true; strip.setAttribute('role', 'region'); strip.setAttribute('aria-label', 'Check in');
  strip.innerHTML = `<p class="r-step" tabindex="-1">Did any of these happen today?</p><div class="r-chips"></div><p class="r-hint" aria-live="polite"></p>
    <div class="r-acts"><button type="button" class="r-done">Done</button></div>`;
  root.append(strip);
  btn.onclick = () => set(!open);
  strip.querySelector('.r-done').onclick = () => set(false);
  strip.querySelector('.r-chips').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.matches('.r-more')) { all = !all; paint(); strip.querySelector('.r-more').focus(); return; }
    if (b.getAttribute('aria-pressed') === 'true') return;
    const fed = api.store.log(b.dataset.id, clock.date); if (!fed.length) return;
    for (const p of fed) api.revive(p);
    strip.querySelector('.r-hint').textContent = `${b.textContent} feeds ${both(fed.map(p => CREATURE[p]))}.`;
    paint();
  });
  addEventListener('keydown', e => { if (open && e.key === 'Escape' && !e.defaultPrevented) { set(false); btn.focus(); e.preventDefault(); } });
  clock.on(() => { if (open) { sort(); paint(); } }); api.store.on(() => open && paint());
  const rect = () => open ? strip.getBoundingClientRect() : null;
  new MutationObserver(() => { if (open && document.body.classList.contains('in-focus')) set(false); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  return rect;
}

/** Activities whose pillar is furthest from care come first. The order is set when the list opens and then holds still. */
function sort() { order = api.store.activities().map((a, i) => ({ a, i, r: Math.min(...a.feeds.map(p => RANK[api.look(p)])) })).sort((x, y) => x.r - y.r || x.i - y.i).map(x => x.a); }
function paint() {
  const done = api.store.logged(clock.date), list = all ? order : order.slice(0, SHORT);
  strip.querySelector('.r-chips').innerHTML = list.map(a => `<button type="button" data-id="${esc(a.id)}" aria-pressed="${done.includes(a.id)}">${esc(a.name)}</button>`).join('') +
    (order.length > SHORT ? `<button type="button" class="r-more" aria-expanded="${all}">${all ? 'Fewer' : 'Something else'}</button>` : '');
  api.dirty();
}
function set(on) {
  open = on; strip.hidden = !on; btn.setAttribute('aria-expanded', String(on)); document.body.classList.toggle('in-ritual', on); api.dirty();
  if (on) { strip.querySelector('.r-hint').textContent = ''; all = false; sort(); paint(); strip.querySelector('.r-step').focus({ preventScroll: true }); }
}
