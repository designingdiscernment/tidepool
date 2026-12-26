// The pillar view, zoomed in on one creature. In order: how it's doing, this week's aim if it holds one,
// a way to tend it in your own words (which leaves a trace), then Today, This week and This year.
// One scroll area, so the sheet never fights the page or the pool.
import { store, PILLARS } from './data.js';
import { clock } from './time.js';
import { focus, enter, leave } from './focus.js';
import { markSrc } from './marks.js';

const NAME = { lead: 'Leadership', body: 'Strong body', voice: 'My voice', wealth: 'Quiet wealth', play: 'Connection and play', home: 'Home and harbor' };
const CRE = { lead: 'Sea star', body: 'Sea palm', voice: 'Octopus', wealth: 'Abalone', play: 'Anemone', home: 'Hermit crab' };
const WORD = { thriving: 'Thriving', steady: 'Steady', resting: 'Resting', dormant: 'Asleep' };
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const KIND = { act: '', saved: 'Saved line', ink: 'Ink line', wednesday: 'Wednesday', fullmoon: 'Full moon' };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const D = () => clock.date;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dayName = s => { const d = pd(s), t = pd(iso(D())), n = Math.round((t - d) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : n < 7 ? d.toLocaleDateString('en-US', { weekday: 'long' }) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
const img = (k, s = 22) => `<img src="${markSrc(k)}" alt="" width="${s}" height="${s}">`;
const CHECK = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 12.5l3.4 3.4L17 8.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const MIC = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="7" y="2.5" width="6" height="10" rx="3"/><path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5"/></svg>';

const el = document.createElement('section'); el.id = 'pl'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'false'); el.hidden = true;
let K = null, tab = 'today', composing = false, draft = '';

/** Everything the pool has heard about this pillar, newest first: what she did, her lines, the ritual answers. */
function feed(k) {
  let E = []; try { E = JSON.parse(store.exportText()).entries || []; } catch (e) {}
  const s = iso(D());
  let n = 0; const out = E.filter(e => e.p === k && e.d <= s && e.t && (e.k in KIND)).map(e => ({ d: e.d, kind: KIND[e.k], t: e.t, n: n++ }));
  const P = store.panel(k, D());
  for (const t of P.traces || []) if (t.drift) out.push({ d: t.d, kind: 'Came back', t: t.t, n: -1 });
  // what was logged this session (the demo keeps it in memory, not in the export)
  for (const [d, t] of P.week.did) if (!out.some(x => x.d === d && x.t === t)) out.push({ d, kind: '', t, n: n++ });
  return out.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : b.n - a.n);
}

function status(P) {
  const look = P.look, fed = P.week.days[P.week.todayIx];
  if (fed) return 'Fed today.';
  if (look === 'resting' || look === 'dormant') return P.since ? `Resting since ${dayName(P.since)}.` : 'Resting. It waits for you.';
  const last = P.week.did.length ? P.week.did[P.week.did.length - 1][0] : null;
  return last ? `Last fed ${dayName(last).toLowerCase()}.` : 'Doing fine.';
}

function render() {
  if (!K) return;
  const k = K, d = D(), s = iso(d), P = store.panel(k, d), A = store.anchors(d), mine = A.state === 'set' ? A.items.filter(x => x.p === k) : [];
  const F = feed(k), today = F.filter(x => x.d === s), lastDid = today.find(x => !x.kind), fedToday = P.week.days[P.week.todayIx];
  const mon = (() => { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return iso(x); })();
  const week = F.filter(x => x.d >= mon), year = F.filter(x => x.d.slice(0, 4) === s.slice(0, 4));
  const acts = [P.action, ...(P.others || [])].filter(Boolean).slice(0, 5);
  const list = (xs, none) => xs.length ? `<ol class="pl-tr">${xs.map(x => `<li><span class="pl-when">${esc(dayName(x.d))}${x.kind ? ` · ${esc(x.kind)}` : ''}</span><span class="pl-what">${esc(x.t)}</span></li>`).join('')}</ol>` : `<p class="pl-none">${none}</p>`;
  const byMonth = xs => { const g = {}; for (const x of xs) (g[x.d.slice(0, 7)] = g[x.d.slice(0, 7)] || []).push(x); return Object.keys(g).sort().reverse().map(m => `<h4 class="pl-mh">${MON[+m.slice(5) - 1]}</h4>${list(g[m].slice(0, 6), '')}`).join(''); };

  const tabs = { today: 'Today', week: 'This week', year: 'This year' };
  let body = '';
  if (tab === 'today') body = list(today, 'Nothing yet today. Tending it leaves the first trace.');
  if (tab === 'week') body = `<div class="pl-days" aria-label="This week">${P.week.days.map((on, i) => `<span class="${on ? 'on' : ''}${i === P.week.todayIx ? ' now' : ''}"><i></i>${DAYS[i]}</span>`).join('')}</div>
    ${P.week.note ? `<p class="pl-q">${esc(P.week.note)}</p>` : ''}${list(week, 'Nothing fed this week yet.')}`;
  if (tab === 'year') body = `<div class="pl-compass"><small>Where this is heading</small><p>${esc(P.compass || 'No compass line yet. Full moon nights are a good time to write one.')}</p></div>
    ${P.linked && P.linked.items && P.linked.items.length ? `<h4 class="pl-mh">${esc(P.linked.title)}</h4>${list(P.linked.items.map(([d, t]) => ({ d, t, kind: '' })), '')}` : ''}
    ${year.length ? byMonth(year) : '<p class="pl-none">The year starts with the first trace.</p>'}`;

  el.dataset.p = k;
  el.innerHTML = `<div class="pl-scroll">
    <header class="pl-head"><div class="pl-id">${img(k, 30)}<div><h2 id="pl-name" tabindex="-1">${esc(NAME[k])}</h2><small>${esc(CRE[k])}</small></div></div>
      <button type="button" class="pl-x" aria-label="Back to the pool"><svg viewBox="0 0 20 20" width="16" height="16"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></header>
    <nav class="pl-six" aria-label="Other creatures">${PILLARS.map(p => `<button type="button" data-p="${p}" aria-label="${esc(NAME[p])}" aria-current="${p === k}">${img(p, 20)}</button>`).join('')}</nav>
    <p class="pl-how"><span class="pl-chip" data-state="${P.look}"><i></i>${WORD[P.look]}</span>${esc(status(P))}</p>
    ${mine.map(x => `<div class="pl-aim${x.done ? ' is-done' : ''}"><small>${x.i === 0 ? 'The anchor this week' : `No. ${x.i + 1} this week`}</small><b>${esc(x.text)}</b>${x.where || x.small ? `<span>${esc(x.done ? 'Done ' + x.done : (x.small && x.small !== x.text ? 'Smallest: ' + x.small : x.where))}</span>` : ''}
      <button type="button" class="pl-ck" data-i="${x.i}" aria-pressed="${!!x.done}" aria-label="${x.done ? 'Done' : 'Mark done'}">${CHECK}</button></div>`).join('')}
    <div class="pl-tend${composing ? ' open' : ''}">
      ${composing ? `<label for="pl-t" class="pl-lab">What did you do?</label>
        <div class="pl-field"><textarea id="pl-t" rows="1" placeholder="Say it or type it. A line is enough.">${esc(draft)}</textarea><button type="button" class="pl-mic" aria-label="Speak instead">${MIC}</button><p class="pl-live" aria-live="polite"></p></div>
        ${acts.length ? `<p class="pl-lab">Or tap one</p><div class="pl-acts">${acts.map(a => `<button type="button" data-a="${a.id}" aria-pressed="${!!a.done}">${esc(a.name)}</button>`).join('')}</div>` : ''}
        <div class="pl-row"><button type="button" class="pl-q2">Cancel</button><button type="button" class="pl-go">Tend it</button></div>`
      : `<div class="pl-row">${fedToday ? `<p class="pl-fed">${CHECK}<span>Tended today${lastDid ? ': ' + esc(lastDid.t) : ''}</span></p>` : ''}<button type="button" class="pl-open${fedToday ? ' quiet' : ''}">${fedToday ? 'Add an update' : 'Tend it'}</button></div>`}
    </div>
    <div class="pl-tabs" role="tablist">${Object.entries(tabs).map(([id, t]) => `<button type="button" role="tab" data-t="${id}" aria-selected="${tab === id}">${t}</button>`).join('')}</div>
    <div class="pl-body" role="tabpanel">${body}</div></div>`;
  wire();
}

function wire() {
  el.querySelector('.pl-x').onclick = () => leave();
  el.querySelectorAll('.pl-six button').forEach(b => b.onclick = () => { if (b.dataset.p !== K) { composing = false; draft = ''; enter(b.dataset.p); } });
  el.querySelectorAll('.pl-tabs button').forEach(b => b.onclick = () => { tab = b.dataset.t; render(); el.querySelector(`.pl-tabs [data-t=${tab}]`).focus(); });
  el.querySelectorAll('.pl-ck').forEach(b => b.onclick = () => { if (b.getAttribute('aria-pressed') === 'true') return; store.markDone(D(), +b.dataset.i); revive(); });
  const open = el.querySelector('.pl-open'); if (open) open.onclick = () => { composing = true; render(); const t = el.querySelector('#pl-t'); t && t.focus(); };
  const t = el.querySelector('#pl-t');
  if (t) {
    const grow = () => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }; grow();
    t.oninput = () => { draft = t.value; grow(); };
    t.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } };
    el.querySelector('.pl-q2').onclick = () => { composing = false; draft = ''; render(); };
    el.querySelector('.pl-go').onclick = submit;
    el.querySelectorAll('.pl-acts button').forEach(b => b.onclick = () => { if (b.getAttribute('aria-pressed') === 'true') return; store.log(b.dataset.a, D()); store.tend(K, D()); revive(); composing = false; draft = ''; tab = 'today'; render(); });
    mic(el.querySelector('.pl-mic'), t, grow);
  }
}
/** Her words become the trace, and the creature is tended. */
function submit() {
  const t = el.querySelector('#pl-t'), text = (t ? t.value : draft).trim();
  if (!text) { t && t.focus(); return; }
  store.logFree(text.replace(/\s+/g, ' '), K, D()); store.tend(K, D()); revive();
  composing = false; draft = ''; tab = 'today'; render();
}
function revive() { const T = window.__tidepool; T && T.scene && T.scene.revive && T.scene.revive(K); }

// dictation: the page's own where Claude offers it, the browser's otherwise. The field grows to hold everything said.
let dict = null;
function mic(b, t, grow) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, f = b.closest('.pl-field'), live = f.querySelector('.pl-live');
  if (!dict && !SR) { b.hidden = true; return; }
  const stop = () => { f.classList.remove('on'); live.textContent = ''; draft = t.value; grow(); };
  b.onclick = () => {
    if (f.classList.contains('on')) { dict ? dict.stop() : b._sr && b._sr.stop(); stop(); return; }
    f.classList.add('on'); live.textContent = 'Listening. Tap the mic when you’re done.';
    let fin = t.value.trim() ? t.value.trim() + ' ' : '';
    const show = part => { t.value = fin + part; draft = t.value; grow(); t.scrollTop = t.scrollHeight; };
    if (dict) { dict.onPartial(({ text }) => show(text)); dict.onFinal(({ text }) => { fin += text.trim() + ' '; show(''); }); dict.onState(({ state }) => { if (state === 'idle') stop(); }); dict.start().catch(stop); }
    else { const r = b._sr = new SR(); r.interimResults = true; r.continuous = true; r.lang = 'en-US';
      r.onresult = e => { let p = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) fin += x[0].transcript.trim() + ' '; else p += x[0].transcript; } show(p); };
      r.onend = stop; r.start(); }
  };
}

// follow the camera: open when a creature is in focus, close when it isn't
function follow() {
  const k = focus.key && !focus.quiet && !document.body.classList.contains('in-ritual') ? focus.key : null;
  if (k !== K) {
    const was = K; K = k; el.hidden = !k; document.body.classList.toggle('pl-on', !!k);
    if (k) { if (k !== was) { tab = 'today'; composing = false; draft = ''; } render(); el.querySelector('.pl-scroll').scrollTop = 0; const h = el.querySelector('#pl-name'); h && h.focus({ preventScroll: true }); }
  }
}
(async function start() {
  while (!(window.__tidepool && document.querySelector('#chrome .nav'))) await new Promise(r => setTimeout(r, 100));
  document.body.appendChild(el);
  store.on(() => K && !composing && render()); clock.on(() => K && !composing && render());
  setInterval(follow, 100);
  addEventListener('keydown', e => { if (e.key === 'Escape' && K && !composing) leave(); });
  if (window.claude && claude.use) claude.use('dictation').then(x => dict = x).catch(() => {});
})();
