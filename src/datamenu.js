// "Your data": a small glass menu beside the clock face. Download everything as a file, load a file
// (a full backup, or a week plan from the weekly-reset skill), move between your pool and the sample year,
// and delete everything on this device. File format: docs/data-format.md.
import { clock } from './time.js';
import { iso } from './data.js';
import { saveLine, lastSynced } from './saveline.js';
import { openRitual, closeRitual } from './rituals.js';
import { SHORT } from './marks.js';
import { openSunday, closeSunday } from './sunday.js';
import { openMeet, closeMeet } from './meet.js';
import { leave, tendIn } from './focus.js';
import { openWhen, closeNav } from './nav.js';
import { openLook, closeWeek } from './week.js';

// The demo guide: the main parts of the experience, in three short groups. Each row sets a moment in the sample year
// and opens one part, and the row you are on stays marked.
const TOUR = [
  { g: 'Every day' },
  { t: 'Today', s: 'One next thing, the week’s three, and the six.', at: '2027-01-06T12:00' },
  { t: 'Tend a creature', s: 'Open one and say what you did. It wakes up.', at: '2027-01-06T12:00', go: () => tendIn('voice') },
  { t: 'Leave a trace', s: 'Say the day in a sentence, or tap what you did.', at: '2027-01-06T12:00', go: () => openRitual('check') },
  { g: 'The week and the month' },
  { t: 'Drop the anchor', w: 'Sunday', s: 'Look back, then set the week on the pool.', at: '2027-01-10T10:00', go: () => openSunday(true) },
  { t: 'Check the line', w: 'Wednesday', s: 'What is going well, and what has drifted.', at: '2027-01-13T12:30', go: () => openRitual('drift') },
  { t: 'Full moon', w: 'Monthly', s: 'How each pillar felt, and a word for next month.', at: '2027-01-31T19:00', go: () => openRitual('moon') },
  { g: 'Looking back' },
  { t: 'The week', w: 'Any time', s: 'The anchor, the six, and what you tended, day by day.', at: '2027-03-17T12:00', go: () => openLook('week') },
  { t: 'The month', w: 'Any time', s: 'Rhythms, anchors and a calendar. The pool steps back.', at: '2027-03-30T12:00', go: () => openLook('month') },
  { t: 'History', w: 'Any time', s: 'Any stretch of days, read back in charts and in words.', at: '2027-06-18T12:00', go: () => openLook('history') },
  { t: 'Ahead', w: 'Any time', s: 'Dates, forecasts from your own figures, and how the six connect.', at: '2027-06-18T12:00', go: () => openLook('ahead') },
  { g: 'The pool' },
  { t: 'Meet the six', s: 'A sea glass card for each creature.', at: '2027-01-06T12:00', go: () => openMeet() },
  { t: 'Change the light', s: 'Drag the sun through the day.', at: '2027-06-18T18:30', go: () => openWhen() },
  { t: 'Night', s: 'A glow where pillars were tended.', at: '2027-03-09T22:00' },
];

export function initDataMenu(store) {
  const demo = store.mode === 'demo', root = document.getElementById('chrome');
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'databtn tp-nb' + (demo ? ' is-demo' : '');
  btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = demo ? '<span class="dl2">Demo guide</span><span class="dl3">Guide</span>' : '<svg class="dots" width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="4" cy="10" r="1.7"/><circle cx="10" cy="10" r="1.7"/><circle cx="16" cy="10" r="1.7"/></svg>';
  if (!demo) btn.setAttribute('aria-label', 'Your data');
  const m = document.createElement('div');
  m.className = 'dmenu tp-glass' + (demo ? ' is-demo' : ''); m.hidden = true; m.setAttribute('role', 'dialog'); m.tabIndex = -1; m.setAttribute('aria-label', demo ? 'Sample year' : 'Your data');
  m.innerHTML = `
    ${demo ? `<div class="dm-tour"><p class="dm-title">A look around</p><p class="dm-note">A sample 2027. Nothing here is saved.</p>${TOUR.map((x, i) => x.g ? `<p class="dm-group">${x.g}</p>` : `<button type="button" data-tour="${i}"><b>${x.t}</b>${x.w ? `<em>${x.w}</em>` : ''}<span>${x.s}</span></button>`).join('')}</div>` : ''}
    ${demo ? '' : `<div class="dm-pool tp-tile">
      <p class="dm-save" role="status"></p>
      <button type="button" class="dm-open" hidden>Open my pool</button>
      <form class="dm-sign" hidden novalidate>
        <label class="dm-f dm-f-email"><span>Your email</span><input type="email" name="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" required></label>
        <label class="dm-f dm-f-code" hidden><span>The code from the email</span><input type="text" name="code" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]*" maxlength="10"></label>
        <p class="dm-said" role="status"></p>
        <div class="dm-row"><button type="submit" class="dm-go">Send a code</button><button type="button" class="dm-again" hidden>Send a new one</button></div>
      </form>
    </div>`}
    <button type="button" class="dm-small" aria-pressed="false">Small day</button>
    ${demo ? '' : `<button type="button" class="dm-export">Download my data</button>
`}
    ${demo ? '<a class="dm-link" href="./">Leave the demo</a>' : '<a class="dm-link" href="./?demo" target="_blank" rel="noopener" aria-label="See the sample year, opens in a new tab">See the sample year</a><button type="button" class="dm-out" hidden>Sign out on this device</button><button type="button" class="dm-more"><span>Manage my data<small></small></span><i aria-hidden="true">›</i></button>'}
    ${demo ? '' : `<section class="dm-manage" aria-label="Manage my data" hidden>
      <button type="button" class="dm-back"><i aria-hidden="true">‹</i>Back</button>
      <div class="dm-old tp-tile" hidden><h3>Entries from before your pool</h3><p></p><ul></ul><div class="dm-row"><button type="button" class="dm-oldadd">Add to my pool</button><button type="button" class="dm-oldno">Discard</button></div></div>
      <button type="button" class="dm-import"><span>Restore from a file<small>Put back a downloaded copy, or load a year plan.</small></span></button>
      <input type="file" accept="application/json,.json" hidden>
      <button type="button" class="dm-wipe"><span>Delete everything<small></small></span></button>
      <form class="dm-del tp-tile" hidden novalidate><h3>Delete everything?</h3><p></p><label class="dm-f"><span>Type delete to confirm</span><input type="text" name="word" autocomplete="off" autocapitalize="off" spellcheck="false"></label><div class="dm-row"><button type="submit" class="dm-delgo" disabled>Delete for good</button><button type="button" class="dm-delno">Keep everything</button></div></form>
    </section>`}
    <div class="dm-confirm tp-tile" hidden><p></p><div class="dm-row"><button type="button" class="dm-yes"></button><button type="button" class="dm-alt" hidden></button><button type="button" class="dm-no">Cancel</button></div></div>
    <p class="dm-msg tp-well" role="status"></p>`;
  (root.querySelector('.nav') || root).append(btn); root.append(m);
  const $ = s => m.querySelector(s), msg = t => { $('.dm-msg').textContent = t || ''; };
  const place = () => { const r = btn.getBoundingClientRect(), w = Math.min(demo ? 340 : 300, innerWidth - 24); m.style.width = w + 'px'; m.style.top = (r.bottom + 8) + 'px'; m.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.right - w)) + 'px'; };
  // Entries an earlier version of the app left in this browser: offer to add them, then to clear the old copy.
  const day = k => { const [y, mo, d] = k.split('-').map(Number); return new Date(y, mo - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }); };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const old = () => {
    if (demo) return; const box = $('.dm-old'), o = store.old(), kept = !o && store.hasOldCopy(), sub = $('.dm-more small'); box.hidden = !o && !kept; sub.textContent = o ? 'Some earlier entries to look at.' : ''; if (box.hidden) return;
    const when = o && (o.from === o.to ? `on ${day(o.from)}` : `from ${day(o.from)} to ${day(o.to)}`), L = o ? store.oldLines() : [];
    box.querySelector('p').textContent = o ? `You wrote these ${when}, before you first signed in. They are only in this browser, not in your pool. They did not come from the sample year.` : 'This browser still holds the original copy of entries that are already in your pool.';
    box.querySelector('ul').innerHTML = L.map(x => `<li><b>${day(x.d)} · ${x.ps.filter(p => SHORT[p]).map(p => SHORT[p]).join(', ')}</b>${esc(x.t)}</li>`).join(''); box.querySelector('ul').hidden = !L.length;
    $('.dm-oldadd').hidden = !o; $('.dm-oldadd').onclick = async () => { if (previewing()) return; await store.moveOld(); msg('Added to your pool.'); old(); };
    $('.dm-oldno').textContent = o ? 'Discard' : 'Remove the extra copy';
    $('.dm-oldno').onclick = () => !previewing() && ask(o ? 'Discard these earlier entries? They will be gone for good. Your pool stays as it is.' : 'Remove the extra copy from this browser? Your pool keeps everything.', o ? 'Discard' : 'Remove', () => { store.forgetOld(); msg(o ? 'Discarded. Your pool was not touched.' : 'Removed the extra copy.'); old(); });
  };
  // Manage my data: the rare things, a step away from the everyday ones. Deleting is the last of them and asks for a typed word.
  const manage = (on, focus) => { if (demo) return; m.classList.toggle('managing', on); $('.dm-manage').hidden = !on; $('.dm-confirm').hidden = true; $('.dm-del').hidden = true; $('.dm-manage').classList.remove('deleting'); msg(''); m.scrollTop = 0; if (focus) $(on ? '.dm-back' : '.dm-more').focus({ preventScroll: true }); };
  // The pool: the save line, and signing in with an emailed code (docs/ux-patterns.md, patterns 12 and 15).
  let step = 'closed', sentTo = '', lastLine = 0, lineT = 0;
  const pool = () => {
    if (demo) return; const on = store.signedIn, s = store.sync, kind = store.deviceKind;
    const paint = () => { lastLine = Date.now(); $('.dm-save').textContent = on ? [saveLine(s, kind), lastSynced(s)].filter(Boolean).join(' ') : store.canSignIn ? `Saved on this ${kind}. Open your pool to keep your phone and laptop in step.` : `Saved on this ${kind}. Download a copy to keep it safe or move it.`; };
    clearTimeout(lineT); if (Date.now() - lastLine > 1000) paint(); else lineT = setTimeout(paint, 1000);   // at most one change a second
    if (on) step = 'closed';
    $('.dm-open').hidden = on || !store.canSignIn || step !== 'closed'; $('.dm-sign').hidden = on || step === 'closed';
    $('.dm-f-code').hidden = step !== 'code'; $('.dm-again').hidden = step !== 'code'; $('.dm-go').textContent = step === 'code' ? 'Open' : 'Send a code';
    $('.dm-out').hidden = !on; $('.dm-wipe small').textContent = on ? 'From your pool, on every device.' : `From this ${kind}.`;
  };
  if (!demo) {
    const F = $('.dm-sign'), said = t => { $('.dm-said').textContent = t || ''; }, busy = on => { $('.dm-go').disabled = on; $('.dm-again').disabled = on; };
    const send = async () => {
      const email = F.email.value.trim(); if (!/^\S+@\S+\.\S+$/.test(email)) { said('That doesn\'t look like an email address.'); F.email.focus(); return; }
      busy(true); said('');
      try { if (!await store.sendCode(email)) throw new Error('mail'); sentTo = email; step = 'code'; pool(); F.code.value = ''; said('If that\'s your pool\'s address, a code is on its way.'); F.code.focus(); }
      catch (e) { said(e.message === 'wait' ? 'A code went out a moment ago. Give it a minute.' : e.message === 'mail' ? 'The pool couldn\'t send the email. Nothing was sent.' : 'Couldn\'t reach the pool. Try again in a moment.'); }
      busy(false);
    };
    $('.dm-open').onclick = () => { step = 'email'; pool(); said(''); F.email.focus(); };
    $('.dm-again').onclick = send;
    F.onsubmit = async e => {
      e.preventDefault(); if (step !== 'code') return send();
      const code = F.code.value.replace(/\D/g, ''); if (code.length < 6) { said('That code is too short. Type every digit from the email.'); F.code.focus(); return; }
      busy(true); let ok = false, down = false; try { ok = await store.verify(sentTo, code); } catch (_) { down = true; } busy(false);
      if (ok) { F.reset(); said(''); msg('Your pool is here.'); pool(); old(); }
      else { said(down ? 'Couldn\'t reach the pool. Try again in a moment.' : 'That code didn\'t match. Send a new one?'); F.code.select(); }
    };
    $('.dm-out').onclick = () => ask('Sign out on this device? What\'s saved here stays here.', 'Sign out', async () => { await store.signOut(); msg('Signed out.'); pool(); });
    store.on(() => { if (!m.hidden) pool(); });
  }
  const open = on => { m.hidden = !on; btn.setAttribute('aria-expanded', String(on)); if (on) { const sb = root.querySelector('.smallb'); sb && $('.dm-small').setAttribute('aria-pressed', sb.getAttribute('aria-pressed')); place(); manage(false); old(); lastLine = 0; pool(); msg(store.problem); $('.dm-confirm').hidden = true; ($('[data-tour]') || m).focus({ preventScroll: true }); } };
  btn.onclick = () => open(m.hidden);
  m.querySelectorAll('[data-tour]').forEach(b => b.onclick = () => {
    const x = TOUR[+b.dataset.tour]; open(false);
    m.querySelectorAll('[data-tour]').forEach(o => o.toggleAttribute('aria-current', o === b));
    closeNav(); closeSunday(); closeRitual(); closeMeet(); closeWeek(true); leave();
    clock.preview(new Date(x.at));
    if (x.go) setTimeout(x.go, 700);   // let the pool settle on the new moment first
  });
  addEventListener('resize', () => { if (!m.hidden) place(); });
  document.addEventListener('pointerdown', e => { if (!m.hidden && !m.contains(e.target) && !btn.contains(e.target)) open(false); });
  m.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); open(false); btn.focus(); } });
  const ask = (text, yes, then, alt, thenAlt) => { const c = $('.dm-confirm'); c.querySelector('p').textContent = text; $('.dm-yes').textContent = yes; const al = $('.dm-alt'); al.hidden = !alt; al.textContent = alt || ''; al.onclick = () => { c.hidden = true; thenAlt(); }; c.hidden = false; c.scrollIntoView({ block: 'nearest' }); $('.dm-no').focus(); $('.dm-yes').onclick = () => { c.hidden = true; then(); }; $('.dm-no').onclick = () => { c.hidden = true; msg(''); }; };
  const previewing = () => { if (clock.mode !== 'preview') return false; msg('Go back to Now first. Preview never changes your data.'); return true; };

  // Small day lives in this menu on phones (the nav bar has no room for it); it presses the nav bar's own button
  $('.dm-small').onclick = () => { const b = root.querySelector('.smallb'); if (b) { b.click(); $('.dm-small').setAttribute('aria-pressed', b.getAttribute('aria-pressed')); } };
  const download = () => {
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob([store.exportText()], { type: 'application/json' }));
    a.href = url; a.download = `tidepool-${iso(new Date())}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  if (!demo) $('.dm-export').onclick = () => { download(); msg('Downloaded.'); };
  const input = m.querySelector('input[type=file]');
  if (input) $('.dm-import').onclick = () => { if (!previewing()) input.click(); };
  if (input) input.onchange = async () => {
    const f = input.files[0]; input.value = ''; if (!f) return;
    let r; try { r = store.inspect(await f.text()); } catch (e) { msg(e.message); return; }
    if (r.kind === 'backup') ask(`This is ${r.summary}. Add only what is missing here, or replace everything here with it?`, 'Add what is missing', () => { const n = r.merge(); msg(n ? `Added ${n} ${n === 1 ? 'entry' : 'entries'}. Nothing already here was changed.` : 'Nothing new in that file. Nothing here was changed.'); }, 'Replace everything', () => { r.apply(); msg('Replaced with the backup.'); });
    else if (r.kind === 'year-plan') ask(`Load ${r.summary}? It replaces the plan for those pillars. Your entries stay as they are.`, 'Load the plan', () => { r.apply(); msg('Plan loaded. Open a creature to see it.'); });
    else { const added = r.apply(); msg(added ? `Added the workouts for ${r.summary}.` : `Nothing new in ${r.summary}. No workout was added twice.`); }
  };
  if (!demo) {
    const F = $('.dm-del'), go = $('.dm-delgo'), ready = () => F.word.value.trim().toLowerCase() === 'delete';
    $('.dm-more').onclick = () => manage(true, true); $('.dm-back').onclick = () => manage(false, true);
    $('.dm-wipe').onclick = () => { if (previewing()) return; F.reset(); go.disabled = true; F.querySelector('p').textContent = `Every trace, plan and review will be removed ${store.signedIn ? 'from your pool, on your phone and your laptop' : `from this ${store.deviceKind}`}. It can't be undone. A copy downloads first, so you could restore it.`; $('.dm-manage').classList.add('deleting'); $('.dm-confirm').hidden = true; F.hidden = false; msg(''); m.scrollTop = 0; F.word.focus({ preventScroll: true }); };
    F.word.oninput = () => { go.disabled = !ready(); };
    $('.dm-delno').onclick = () => { F.hidden = true; $('.dm-manage').classList.remove('deleting'); $('.dm-wipe').focus(); };
    F.onsubmit = async e => {
      e.preventDefault(); if (!ready() || previewing()) return; go.disabled = true; download();
      try { await store.wipe(); manage(true); old(); msg('Deleted. The copy is in your downloads.'); } catch (_) { msg('Couldn\'t reach the pool, so it may not all be deleted. Try again when you\'re online.'); go.disabled = false; }
    };
  }
}
