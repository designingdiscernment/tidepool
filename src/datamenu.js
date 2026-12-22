// "Your data": a small glass menu beside the clock face. Download everything as a file, load a file
// (a full backup, or a week plan from the weekly-reset skill), move between your pool and the sample year,
// and delete everything on this device. File format: docs/data-format.md.
import { clock } from './time.js';
import { iso } from './data.js';

export function initDataMenu(store) {
  const demo = store.mode === 'demo', root = document.getElementById('chrome');
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'databtn tp-nb' + (demo ? ' is-demo' : '');
  btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = demo ? '<span class="dl2">Sample year</span><span class="dots dl3" aria-hidden="true">⋯</span>' : '<span class="dots" aria-hidden="true">⋯</span>';
  if (!demo) btn.setAttribute('aria-label', 'Your data');
  const m = document.createElement('div');
  m.className = 'dmenu tp-glass'; m.hidden = true; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', demo ? 'Sample year' : 'Your data');
  m.innerHTML = `
    <p class="dm-note tp-tile">${demo ? 'This is a sample 2027. Nothing you do here is saved, and it never touches your own pool.' : 'Saved on this device. Download a copy to keep it safe or move it.'}</p>
    <div class="dm-old tp-tile" hidden><p></p><button type="button"></button></div>
    <button type="button" class="dm-export">${demo ? 'Download the sample year' : 'Download my data'}</button>
    <button type="button" class="dm-import">Load from a file</button>
    <input type="file" accept="application/json,.json" hidden>
    ${demo ? '<a class="dm-link" href="./">Go to my pool</a>' : '<a class="dm-link" href="./?demo">See the sample year</a><button type="button" class="dm-wipe">Delete everything on this device</button>'}
    <div class="dm-confirm tp-tile" hidden><p></p><div class="dm-row"><button type="button" class="dm-yes"></button><button type="button" class="dm-no">Cancel</button></div></div>
    <p class="dm-msg tp-well" role="status"></p>`;
  (root.querySelector('.nav') || root).append(btn); root.append(m);
  const $ = s => m.querySelector(s), msg = t => { $('.dm-msg').textContent = t || ''; };
  const place = () => { const r = btn.getBoundingClientRect(), w = Math.min(300, innerWidth - 24); m.style.width = w + 'px'; m.style.top = (r.bottom + 8) + 'px'; m.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.right - w)) + 'px'; };
  // Entries an earlier version of the app left in this browser: offer to add them, then to clear the old copy.
  const day = k => { const [y, mo, d] = k.split('-').map(Number); return new Date(y, mo - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }); };
  const old = () => {
    const box = $('.dm-old'), o = demo ? null : store.old(), kept = !demo && !o && store.hasOldCopy(); box.hidden = !o && !kept; if (box.hidden) return;
    box.querySelector('p').textContent = o ? (o.from === o.to ? `This browser has entries from ${day(o.from)}.` : `This browser has entries from ${day(o.from)} to ${day(o.to)}.`) : 'An earlier copy of your entries is still in this browser. Your pool has them now.';
    const b = box.querySelector('button'); b.textContent = o ? 'Add them to my pool' : 'Delete the earlier copy';
    b.onclick = o ? async () => { if (previewing()) return; await store.moveOld(); msg('Added.'); old(); } : () => ask('Delete the earlier copy from this browser? Your pool keeps everything.', 'Delete', () => { store.forgetOld(); msg('Deleted the earlier copy.'); old(); });
  };
  const open = on => { m.hidden = !on; btn.setAttribute('aria-expanded', String(on)); if (on) { place(); old(); msg(store.problem); $('.dm-confirm').hidden = true; $('.dm-export').focus(); } };
  btn.onclick = () => open(m.hidden);
  addEventListener('resize', () => { if (!m.hidden) place(); });
  document.addEventListener('pointerdown', e => { if (!m.hidden && !m.contains(e.target) && !btn.contains(e.target)) open(false); });
  m.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); open(false); btn.focus(); } });
  const ask = (text, yes, then) => { const c = $('.dm-confirm'); c.querySelector('p').textContent = text; $('.dm-yes').textContent = yes; c.hidden = false; $('.dm-no').focus(); $('.dm-yes').onclick = () => { c.hidden = true; then(); }; $('.dm-no').onclick = () => { c.hidden = true; msg(''); }; };
  const previewing = () => { if (clock.mode !== 'preview') return false; msg('Go back to Now first. Preview never changes your data.'); return true; };

  $('.dm-export').onclick = () => {
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob([store.exportText()], { type: 'application/json' }));
    a.href = url; a.download = demo ? 'tidepool-sample-2027.json' : `tidepool-${iso(new Date())}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000); msg('Downloaded.');
  };
  const input = m.querySelector('input[type=file]');
  $('.dm-import').onclick = () => { if (!previewing()) input.click(); };
  input.onchange = async () => {
    const f = input.files[0]; input.value = ''; if (!f) return;
    let r; try { r = store.inspect(await f.text()); } catch (e) { msg(e.message); return; }
    if (r.kind === 'backup') ask(demo ? 'Show this backup here? Nothing is saved in the sample year.' : 'Replace everything on this device with this backup?', 'Replace', () => { r.apply(); msg('Loaded.'); });
    else { const added = r.apply(); msg(added ? `Added the workouts for ${r.summary}.` : `Nothing new in ${r.summary}. No workout was added twice.`); }
  };
  if (!demo) $('.dm-wipe').onclick = () => { if (!previewing()) ask('Delete everything on this device? This can\'t be undone. Download a copy first if you want one.', 'Delete', () => { store.wipe(); msg('Deleted.'); }); };
}
