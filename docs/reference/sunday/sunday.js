// Drop the anchor: the Sunday scene, played on the pool itself.
// One question at a time. The camera visits each of last week's three priorities, the creature answers
// (water draws away, flows back in, or it dances), then Claude reads the week and suggests the next anchor,
// and the anchor drops into the pool beside its creature.

const NAMES = { lead: 'Sea star', body: 'Sea palm', voice: 'Octopus', wealth: 'Abalone', play: 'Anemone', home: 'Hermit crab' };
const PILLAR = { lead: 'Leadership', body: 'Strong body', voice: 'My voice', wealth: 'Quiet wealth', play: 'Connection and play', home: 'Home and harbor' };
const COLOR = { lead: '#a795e0', body: '#b3c25e', voice: '#e3805f', wealth: '#d9a08b', play: '#6fca95', home: '#e3a771' };

// Last week, as the pool remembers it (sample data).
const LAST = [
  { k: 'voice', rank: 1, text: 'Publish the first 2027 post', smallest: 'Write one bad paragraph', note: 'You last checked in Wednesday: the draft was half there.', start: 'steady' },
  { k: 'body', rank: 2, text: 'Two strength sessions', note: 'The sea palm has been on dry rock since before the holidays.', start: 'dormant' },
  { k: 'play', rank: 3, text: 'One day outside', note: 'Tended twice this week.', start: 'steady' },
];
// What Tidepool remembers from earlier Sundays (sample). Runs of this prototype add to it.
const HISTORY = [
  { week: 'Dec 14', anchor: 'Finish the portfolio deck (Leadership)', result: 'done', note: 'Shipped it Friday.' },
  { week: 'Dec 21', anchor: 'Outline the essay (My voice)', result: 'partly', note: 'Holidays ate the second half. The plan was too big for a short week.' },
  { week: 'Dec 28', anchor: 'Rest week (no anchor)', result: 'let go', note: 'Chose a small week on purpose.' },
];
const MEM_KEY = 'tidepool.sunday.memory';
const memory = () => { try { return JSON.parse(localStorage.getItem(MEM_KEY) || '[]'); } catch (e) { return []; } };
const remember = w => { try { const m = memory(); m.push(w); localStorage.setItem(MEM_KEY, JSON.stringify(m.slice(-12))); } catch (e) {} };

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(window.__tpq||location.search).has('still');
const sleep = ms => new Promise(r => setTimeout(r, RM ? 0 : ms));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MARK = {
  lead: '<path d="M12 2.8l2.1 5.6 5.9.3-4.6 3.8 1.6 5.8L12 15l-5 3.3 1.6-5.8L4 8.7l5.9-.3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  body: '<path d="M12 21v-9M12 12c-1-3-4-4.5-6.5-4M12 12c1-3 4-4.5 6.5-4M12 12c-2.5-2-3-5-2.4-7.6M12 12c2.5-2 3-5 2.4-7.6M12 12c0-3 0-5.6 0-8.2M9 21h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  voice: '<path d="M7 11.5C7 7.5 9.2 4.5 12 4.5s5 3 5 7M7 11.5c-1 2.6-2.8 4.6-4 5M9.3 12.5c-.4 3-1.6 5.6-3 7M12 13c0 3 .2 5.6-.6 7.4M14.7 12.5c.5 3 1.6 5.4 3.2 6.8M17 11.5c1 2.6 2.7 4.3 4 4.7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="10.2" cy="9.4" r=".9" fill="currentColor"/><circle cx="13.8" cy="9.4" r=".9" fill="currentColor"/>',
  wealth: '<ellipse cx="12" cy="12" rx="8.6" ry="6.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6.5 10.2c3-2.6 7.6-2.8 11 0M7.8 13.6c2.5-1.8 6-1.8 8.4 0" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".7"/>',
  play: '<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3.2v3.6M12 17.2v3.6M3.2 12h3.6M17.2 12h3.6M5.8 5.8l2.5 2.5M15.7 15.7l2.5 2.5M5.8 18.2l2.5-2.5M15.7 8.3l2.5-2.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  home: '<path d="M13 5.2c4 0 6.8 2.8 6.8 6.2 0 3-2.4 5.4-5.4 5.4-2.6 0-4.4-1.9-4.4-4.2 0-1.9 1.5-3.4 3.3-3.4 1.4 0 2.5 1.1 2.5 2.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M10 15c-1.4.4-3 1.6-3.6 3M9.3 13.4c-1.8-.2-3.8.4-5 1.6M9 11.5c-1.4-.8-3.2-1-4.6-.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' };
const mk = (k, s = 26) => `<svg class="sd-mk" viewBox="0 0 24 24" width="${s}" height="${s}" style="color:${COLOR[k]}" aria-hidden="true">${MARK[k]}</svg>`;

// ---------- the pool ----------
let TP = null;
const V = () => TP && TP.views[0];
function look(k) { TP.lookAt(k); document.body.classList.toggle('in-focus', !!k); document.body.classList.toggle('sd-zoom', !!k); }
function setLook(k, l) { TP.S.ov = TP.S.ov || {}; TP.S.ov[k] = l; TP.refresh(); }
/** A point in the pool on screen, with the camera as it is this frame. */
function scr(p) { const v = V(); if (!v || !v.T) return [0, 0]; const r = v.el.getBoundingClientRect(), cm = v.cssMd; return [r.left + v.cox + (p[0] - v.T[0]) * v.cz * cm, r.top + v.coy + (p[1] - v.T[1]) * v.cz * cm]; }
const wetAt = (x, y) => { const v = V(); return v.lvAt(x, y) > v.base(x, y) + .015; };
/** Where the anchor rests: beside its creature, in water if there is any close by. */
function restPoint(k) {
  const v = V(), f = v.fpos(k), s = v.L.cs, R = .085 * s;
  for (const a of [.9, .3, 1.6, 2.4, -.5, 3.2, -1.3, 4]) { const x = f[0] + Math.cos(a) * R, y = f[1] + Math.sin(a) * R; if (wetAt(x, y)) return { p: [x, y], wet: true }; }
  return { p: [f[0] + R * .7, f[1] + R * .7], wet: false };
}
function ripples(p, n = 3) { const v = V(); if (!v) return; for (let i = 0; i < n; i++) setTimeout(() => v.ripple(p[0], p[1]), RM ? 0 : i * 380); }

// ---------- the layer that follows the pool ----------
const layer = document.createElement('div'); layer.id = 'sd-layer'; layer.innerHTML = '<svg id="sd-svg" aria-hidden="true"></svg>'; document.body.appendChild(layer);
const svg = layer.querySelector('svg');
const pinned = []; // things that sit at a point in the pool and move with the camera
function pin(el, p, dx = 0, dy = 0) { pinned.push({ el, p, dx, dy }); return el; }
function follow() { for (const o of pinned) { const [x, y] = scr(o.p); o.el.style.transform = `translate(${x + o.dx}px,${y + o.dy}px)`; if (o.el.classList.contains('sd-float')) o.el.classList.toggle('flip', x + 250 > innerWidth); } requestAnimationFrame(follow); }
const ANCHOR_SVG = `<svg viewBox="-40 -52 80 104" width="74" height="96"><defs><linearGradient id="sdIron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8e9690"/><stop offset=".5" stop-color="#626a65"/><stop offset="1" stop-color="#3e4542"/></linearGradient>
<filter id="sdRust" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 .62 0 0 0 0 .36 0 0 0 0 .2 0 0 0 2.6 -1.1"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
<g id="sdGeo" fill="url(#sdIron)" stroke="#1d2220" stroke-width="1.2" stroke-linejoin="round"><circle cx="0" cy="-44" r="7" fill="none" stroke="url(#sdIron)" stroke-width="4.5"/><rect x="-26" y="-34" width="52" height="6.5" rx="3.2"/><rect x="-3.6" y="-38" width="7.2" height="76" rx="3"/><path d="M-30 18 C-26 34 -12 42 0 42 C12 42 26 34 30 18 L36 12 L32 26 C26 42 12 50 0 50 C-12 50 -26 42 -32 26 L-36 12 Z"/></g><use href="#sdGeo" filter="url(#sdRust)"/></svg>`;
const FLOAT_SVG = (r, hue) => `<svg viewBox="-30 -30 60 60" width="${r * 2.3}" height="${r * 2.3}"><defs><radialGradient id="sdF${hue}" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#e2f2ec"/><stop offset=".55" stop-color="${['#9fcfcf', '#b8dcc4', '#a8cce4'][hue]}"/><stop offset="1" stop-color="${['#3f8ea6', '#5e9e80', '#2e7eb0'][hue]}"/></radialGradient></defs>
<ellipse cx="3" cy="5" rx="27" ry="23" fill="#000" opacity=".25"/><circle r="26" fill="url(#sdF${hue})" opacity=".95"/><ellipse rx="25.5" ry="11" fill="none" stroke="#c8b48a" stroke-width="1.4" opacity=".75" transform="rotate(-28)"/><ellipse rx="25.5" ry="11" fill="none" stroke="#c8b48a" stroke-width="1.4" opacity=".75" transform="rotate(28)"/><circle r="26" fill="none" stroke="#c8b48a" stroke-width="1.6" opacity=".7"/><ellipse cx="-8" cy="-9" rx="9" ry="6" fill="#fff" opacity=".28"/></svg>`;

// What else moved this week, from the pool's own log (sample week of Jan 4).
const WEEK = [
  ['Mon', 'lead', 'Said no to the extra steering group. It felt like leading.'],
  ['Mon', 'body', 'Lower body strength. Heavier deadlifts than December.'],
  ['Tue', 'lead', 'Asked to run the January design review.'],
  ['Tue', 'voice', "Ink: the essay's real subject is taste as a practice, not a gift."],
  ['Tue', 'home', 'The hall finally looks like someone lives here.'],
  ['Wed', 'lead', 'Check the line: the review went well because I prepared the questions, not the answers.'],
  ['Wed', 'play', 'Tended the anemone: time outside with someone.'],
  ['Thu', 'body', 'Upper body and carries.'],
  ['Fri', 'voice', 'Edited the post. One read-through left.'],
  ['Sat', 'body', 'Reformer Pilates.'],
];

// ---------- the headline asks; the sheet answers ----------
// On wide screens (and on phones before a zoom) the page headline carries the question,
// so the title zone and the sheet read as one composition. During a zoom on a phone the
// title zone hides under the creature, so the sheet shows the question itself.
function head(a, b) {
  TP.S.head = [a, b]; TP.refresh();
  const h = document.querySelector('.rockhead h2'); if (h && !RM) { h.classList.remove('sd-in'); void h.offsetWidth; h.classList.add('sd-in'); }
}
const sheet = document.createElement('section'); sheet.id = 'sd-sheet'; sheet.className = 'sd-down'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-labelledby', 'sd-q');
document.body.appendChild(sheet);
const toast = document.createElement('p'); toast.id = 'sd-toast'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite'); document.body.appendChild(toast);
/** What the creature just did: in the headline, and as a caption on phones where the headline is hidden. */
function say(a, b) { head(a, b); toast.textContent = a + ' ' + b; toast.classList.remove('on'); void toast.offsetWidth; toast.classList.add('on'); clearTimeout(toast._h); toast._h = setTimeout(() => toast.classList.remove('on'), 4200); }

function where(at) {
  const it = [...LAST.map((l, i) => ({ k: l.k, label: `No. ${l.rank}`, i })), { k: null, label: 'This week', i: 3 }];
  return `<ol class="sd-where" aria-label="Where you are">${it.map(x => `<li class="${x.i < at ? 'done' : x.i === at ? 'now' : ''}" ${x.i === at ? 'aria-current="step"' : ''}>${x.k ? `<i style="--c:${COLOR[x.k]}"></i>` : '<svg viewBox="-40 -52 80 104" width="12" height="15" aria-hidden="true"><path d="M0-44a7 7 0 1 1 0 .1M-26-31h52M0-38v76M-30 18C-26 34-12 42 0 42S26 34 30 18" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg>'}<span>${x.label}</span></li>`).join('')}</ol>`;
}
/** One step: a question (headline), a line of context, the answers. */
function step({ ctx, at, q, sub, note = '', body = '', wire }) {
  head(q, sub);
  sheet.innerHTML = `<div class="sd-top"><div class="sd-ctx">${ctx}</div>${at == null ? '' : where(at)}</div>
    <h2 class="sd-q" id="sd-q">${esc(q)}</h2><p class="sd-qs">${esc(sub)}</p>${note ? `<p class="sd-note0">${esc(note)}</p>` : ''}${body}`;
  sheet.classList.remove('sd-down'); sheet.scrollTop = 0; wire && wire();
  const h = sheet.querySelector('#sd-q'); h.tabIndex = -1; h.focus({ preventScroll: true });
}
function hide() { sheet.classList.add('sd-down'); }
const opt = (v, t, s, c) => `<button class="sd-opt" role="radio" aria-checked="false" data-v="${v}" ${c ? `style="--c:${c}"` : ''}><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span><i class="sd-ck"></i></button>`;
function choose(sel, cb) { sheet.querySelectorAll(sel).forEach(b => b.onclick = () => { sheet.querySelectorAll(sel).forEach(x => x.setAttribute('aria-checked', String(x === b))); cb(b.dataset.v, b); }); }

// ---------- text that grows: typing or speaking ----------
const MIC = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="7" y="2.5" width="6" height="10" rx="3"/><path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5"/></svg>';
/** A text field that grows with what is in it, with a mic. cls 'plain' sits inside a card, as editable text. */
function field(id, label, val = '', cls = '') {
  return `<div class="sd-field ${cls}"><textarea id="${id}" rows="1" aria-label="${esc(label)}" placeholder="${esc(label)}" spellcheck="true">${esc(val)}</textarea><button class="sd-mic" data-for="${id}" aria-label="Speak instead" hidden>${MIC}</button><p class="sd-live" aria-live="polite"></p></div>`;
}
const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
let dict = null;
function wireFields(root = sheet) {
  root.querySelectorAll('.sd-field textarea').forEach(t => { if (t._w) return; t._w = 1; grow(t); requestAnimationFrame(() => grow(t)); document.fonts && document.fonts.ready.then(() => grow(t)); t.addEventListener('input', () => grow(t)); t.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); t.blur(); } }); });
  root.querySelectorAll('.sd-mic').forEach(b => {
    if (b._w) return; b._w = 1;
    const f = b.closest('.sd-field'), t = f.querySelector('textarea'), live = f.querySelector('.sd-live'), SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!dict && !SR) return; b.hidden = false;
    const stop = () => { f.classList.remove('on'); b.setAttribute('aria-label', 'Speak instead'); live.textContent = ''; grow(t); t.dispatchEvent(new Event('input')); };
    b.onclick = () => {
      if (f.classList.contains('on')) { dict ? dict.stop() : b._sr && b._sr.stop(); stop(); return; }
      f.classList.add('on'); b.setAttribute('aria-label', 'Stop'); live.textContent = 'Listening. Tap the mic when you’re done.';
      let fin = t.value.trim() ? t.value.trim() + ' ' : '';
      // what is final goes in as plain text; what is still being heard shows after it, and the field grows to hold all of it
      const show = part => { t.value = fin + part; grow(t); t.scrollTop = t.scrollHeight; };
      if (dict) {
        dict.onPartial(({ text }) => show(text)); dict.onFinal(({ text }) => { fin += text.trim() + ' '; show(''); });
        dict.onState(({ state }) => { if (state === 'idle') stop(); }); dict.start().catch(stop);
      } else {
        const r = b._sr = new SR(); r.interimResults = true; r.continuous = true; r.lang = 'en-US';
        r.onresult = e => { let p = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) fin += x[0].transcript.trim() + ' '; else p += x[0].transcript; } show(p); };
        r.onend = stop; r.start();
      }
    };
  });
}

// ---------- the scene ----------
const R = { last: {}, drift: {} };
let pending = null; // the suggestion, asked for on the last answer of the look back
async function begin() {
  document.body.classList.add('sd-on'); hide(); pinned.length = 0; ropes.length = 0; svg.innerHTML = ''; layer.querySelectorAll('.sd-pin').forEach(e => e.remove());
  R.last = {}; R.drift = {}; pending = null; guess = null;
  TP.S.ov = {}; for (const l of LAST) TP.S.ov[l.k] = l.start; TP.refresh();
  look(null); await sleep(400);
  step({ ctx: 'Drop the anchor · Sunday', at: -1, q: 'Sunday.', sub: 'Time to drop the anchor.',
    note: 'First, a quick look back: your anchor and the two you pulled along. Then this week.',
    body: '<div class="sd-foot"><button class="sd-btn main" id="sd-go">Start</button></div>', wire: () => sheet.querySelector('#sd-go').onclick = () => lookBack(0) });
}

async function lookBack(i) {
  const L = LAST[i]; if (!L) return toWeek();
  hide(); look(L.k); await sleep(RM ? 0 : 1000);
  step({ ctx: `Last week · ${NAMES[L.k]}`, at: i, q: L.text + '.', sub: `No. ${L.rank}${L.rank === 1 ? ', your anchor' : ''}. Did it happen?`, note: L.note,
    body: `<div class="sd-opts" role="radiogroup" aria-labelledby="sd-q">${opt('done', 'Done', 'It happened', COLOR[L.k])}${opt('partly', 'Partly', 'Some of it', COLOR[L.k])}${opt('not', 'Not this week', 'It slipped', COLOR[L.k])}</div>`,
    wire: () => choose('.sd-opt', v => react(i, v)) });
}

async function react(i, v) {
  const L = LAST[i]; R.last[L.k] = v;
  if (v === 'done' && i === LAST.length - 1) ask(); // the last answer: start reading the week now, while the creature answers
  await sleep(250); hide(); await sleep(300);
  const n = NAMES[L.k].toLowerCase();
  if (v === 'done' && L.start === 'dormant') { setLook(L.k, 'thriving'); ripples(V().fpos(L.k), 4); sparkle(L.k); say("The water's back.", `The ${n} is standing up again.`); }
  else if (v === 'done') { setLook(L.k, 'thriving'); await sleep(200); V().tapTend(L.k); say('Kept up all week.', `The ${n} is showing off a little.`); }
  else { setLook(L.k, v === 'partly' ? 'resting' : 'dormant'); say(v === 'partly' ? 'Some of it.' : 'It slipped.', `The water has pulled back from the ${n}.`); }
  await sleep(RM ? 0 : 2900);
  if (v === 'done') return lookBack(i + 1);
  drift(i);
}

function drift(i) {
  const L = LAST[i];
  step({ ctx: `Check the line · ${NAMES[L.k]}`, at: i, q: 'What got in the way?', sub: 'No wrong answer. It helps next week fit.',
    body: `<div class="sd-opts" role="radiogroup" aria-labelledby="sd-q">${opt('avoided', 'I avoided it', 'It felt hard to start')}${opt('big', 'The plan was too big', "It didn't fit the week")}${opt('other', 'Something else came first', 'For a good reason, or not')}${opt('gone', 'It stopped mattering', 'The reason changed')}</div>
    <p class="sd-lab">Or say it your way</p>${field('sd-why', 'Work ate Tuesday and I let it.')}
    <div class="sd-foot"><button class="sd-btn ghost" id="sd-skip">Skip</button><button class="sd-btn main" id="sd-next">Next</button></div>`,
    wire: () => {
      choose('.sd-opt', v => R.drift[L.k] = { ...(R.drift[L.k] || {}), why: v }); wireFields();
      sheet.querySelector('#sd-next').onclick = () => { R.drift[L.k] = { ...(R.drift[L.k] || {}), words: sheet.querySelector('#sd-why').value.trim() }; then(i); };
      sheet.querySelector('#sd-skip').onclick = () => then(i);
    } });
}
function then(i) {
  const L = LAST[i];
  step({ ctx: `Check the line · ${NAMES[L.k]}`, at: i, q: 'What should happen to it?', sub: L.text + '.',
    body: `<div class="sd-opts" role="radiogroup" aria-labelledby="sd-q">${opt('carry', 'Carry it over', 'Same thing, this week')}${opt('shrink', 'Shrink it', L.smallest ? `Just: ${L.smallest.toLowerCase()}` : 'A smaller piece of it')}${opt('let', 'Let it go', 'Close it, no guilt')}</div>`,
    wire: () => choose('.sd-opt', async v => { R.drift[L.k] = { ...(R.drift[L.k] || {}), next: v }; if (i === LAST.length - 1) ask(); await sleep(300); lookBack(i + 1); }) });
}

function sparkle(k) {
  if (RM) return; const v = V(), f = v.fpos(k);
  for (let n = 0; n < 26; n++) {
    const a = Math.random() * Math.PI * 2, d = (.02 + Math.random() * .09) * v.L.cs, p = [f[0] + Math.cos(a) * d, f[1] + Math.sin(a) * d];
    const e = document.createElement('i'); e.className = 'sd-mote sd-pin'; e.style.setProperty('--h', ['#cfe9dd', '#e4faf0', '#b8dcc4', '#a8cce4'][n % 4]);
    layer.appendChild(e); const o = pin(e, p, 0, 0);
    e.animate([{ opacity: 0, scale: .4, translate: '0 0' }, { opacity: 1, scale: 1, offset: .25 }, { opacity: 0, scale: .6, translate: `${(Math.random() - .5) * 30}px ${-40 - Math.random() * 50}px` }], { duration: 1800 + Math.random() * 1200, delay: Math.random() * 900, easing: 'ease-out', fill: 'forwards' })
      .onfinish = () => { e.remove(); pinned.splice(pinned.indexOf(o), 1); };
  }
}

// ---------- this week: Claude reads the pool ----------
let sample = null, guess = null;
function weekSummary() {
  return LAST.map(l => { const r = R.last[l.k] || 'not answered', d = R.drift[l.k];
    return `No. ${l.rank} (${PILLAR[l.k]}): "${l.text}". Result: ${r}.${d ? ` In the way: ${d.why || 'not said'}${d.words ? ` (her words: "${d.words}")` : ''}. She chose to: ${d.next || 'not said'}.` : ''}`; }).join('\n');
}
function prompt() {
  const mem = [...HISTORY, ...memory()].map(w => `- Week of ${w.week}: anchor "${w.anchor}", ${w.result}. ${w.note || ''}`).join('\n');
  const looks = Object.keys(NAMES).map(k => `${PILLAR[k]}: ${TP.S.look[k]}`).join('; ');
  const log = WEEK.map(([d, k, t]) => `- ${d}, ${PILLAR[k]}: ${t}`).join('\n');
  return `You are the planning engine inside Tidepool, Beth's private planner. Her six pillars live as creatures in a tide pool. Each week she sets ONE anchor (the move that makes the week count, in one pillar) plus two more priorities, ranked 2 and 3, in two other pillars.

Do two things.
1. Notice what moved this week outside the three priorities: two or three one-liners from the log, each about a different pillar where she did something real. Write them as short, dry past-tense notes to her ("Ran the design review on questions, not answers."), at most 12 words, no praise words.
2. Suggest next week's three.
- The anchor is one concrete move she can finish in a week, in plain words, at most 8 words. Give a smallest version she would still do in a crowded week, at most 7 words.
- If last week's anchor slipped, carry a smaller piece of it or pick a better-sized move, and respect what she chose (carry, shrink, let go). Say which in the why line.
- Priorities 2 and 3 are in two other pillars. Prefer a pillar whose creature is resting or dormant, but never more than one heavy thing.
- Her own words may have typos or dictation slips. Read them for meaning.
- No numbers about her performance, no streaks. Voice: short, dry and kind.
- The headline is how she would say the anchor to herself, at most 7 words, ending with a period.

What the pool remembers from earlier weeks:
${mem}

Last week's three:
${weekSummary()}

This week's log:
${log}

The creatures now: ${looks}.

Answer with JSON only, in this shape:
{"moved":[{"pillar":"lead|body|voice|wealth|play|home","line":"..."}],"anchor":{"pillar":"...","text":"...","smallest":"...","why":"one sentence"},"pulls":[{"pillar":"...","text":"..."},{"pillar":"...","text":"..."}],"headline":"..."}`;
}
const FALLBACK = { moved: [{ pillar: 'lead', line: 'Ran the design review on questions, not answers.' }, { pillar: 'home', line: 'The hall finally looks lived in.' }, { pillar: 'voice', line: 'Found what the essay is really about.' }],
  anchor: { pillar: 'voice', text: 'Publish the first 2027 post', smallest: 'One read-through, then post', why: 'It slipped, but it only needs one read-through, so this is a smaller step than it looks.' },
  pulls: [{ pillar: 'body', text: 'Two strength sessions' }, { pillar: 'home', text: 'Ask two landlords about March' }], headline: 'One essay, out of your head.' };
const clone = o => JSON.parse(JSON.stringify(o));
function valid(g) { return g && g.anchor && NAMES[g.anchor.pillar] && g.anchor.text && Array.isArray(g.pulls) && g.pulls.length >= 2 && g.pulls.every(p => NAMES[p.pillar] && p.text) && new Set([g.anchor.pillar, ...g.pulls.slice(0, 2).map(p => p.pillar)]).size === 3; }
/** Ask Claude for the suggestion. Called straight from a tap, so the first-time permission prompt can show. */
function ask() {
  if (pending) return pending;
  pending = (async () => {
    if (!sample) return { g: clone(FALLBACK), from: 'none' };
    try { const g = await Promise.race([sample.json(prompt(), { modelTier: 'default' }), new Promise((_, r) => setTimeout(() => r(new Error('slow')), 40000))]);
      if (valid(g)) { g.pulls = g.pulls.slice(0, 2); g.moved = (Array.isArray(g.moved) ? g.moved : []).filter(m => NAMES[m.pillar] && m.line).slice(0, 3); return { g, from: 'claude' }; } }
    catch (e) { console.warn('sample', e); if (e && /not_granted/.test((e.code || '') + (e.message || ''))) sample = null; }
    return { g: clone(FALLBACK), from: 'fallback' };
  })();
  return pending;
}

async function toWeek() {
  hide(); look(null); await sleep(RM ? 0 : 900);
  const p = ask(); let done = false; p.then(() => done = true);
  await sleep(50);
  if (!done) step({ ctx: 'This week', at: 3, q: 'Reading the pool.', sub: 'Last week, and the Sundays before it.', body: '<div class="sd-think" aria-hidden="true"><i></i><i></i><i></i></div>' });
  const { g, from } = await p; guess = g; offer(from);
}

/** A row the user can rewrite in place: the creature mark swaps the pillar, the text is a growing field. */
const row = (cls, k, label, id, val, ph) => `<div class="${cls}" style="--c:${COLOR[k]}"><button class="sd-pk" data-for="${id}" aria-label="${esc(NAMES[k])}. Change creature" aria-expanded="false">${mk(k, cls === 'sd-one' ? 30 : 22)}</button>
  <div class="sd-rw"><small>${label} · <span class="sd-nm">${NAMES[k]}</span></small>${field(id, ph, val, 'plain' + (cls === 'sd-one' ? ' big' : ''))}</div></div>`;
function offer(from) {
  const g = guess, a = g.anchor;
  const moved = (g.moved || []).map((m, i) => `<li style="--c:${COLOR[m.pillar]}">${mk(m.pillar, 18)}${field('sd-m' + i, 'What moved', m.line, 'plain')}</li>`).join('');
  step({ ctx: `This week · ${from === 'claude' ? 'Claude read the pool' : 'a starting point'}`, at: 3, q: "Here's what I'd anchor.", sub: 'Take it, or rewrite any line.', note: a.why || '',
    body: `<p class="sd-lab">Next week</p>
    <div class="sd-rank">${row('sd-one', a.pillar, 'No. 1 · the anchor', 'sd-a', a.text, 'The one move')}
      <div class="sd-small">${field('sd-as', 'Smallest version', a.smallest || '', 'plain')}</div>
      ${g.pulls.map((p, i) => row('sd-two', p.pillar, `No. ${i + 2}`, 'sd-p' + i, p.text, 'Another priority')).join('')}
      <div class="sd-chips" hidden role="group" aria-label="Choose a creature">${Object.keys(NAMES).map(k => `<button class="sd-chip" data-k="${k}" style="--c:${COLOR[k]}">${mk(k, 18)}${NAMES[k]}</button>`).join('')}</div></div>
    <p class="sd-lab">The headline all week, in your words</p>${field('sd-head', 'How you’d say it to yourself', g.headline || '')}
    ${moved ? `<p class="sd-lab">Also moved this week</p><ul class="sd-moved">${moved}</ul>` : ''}
    ${from === 'fallback' ? '<p class="sd-note">Claude didn’t answer in time, so this is a sample suggestion.</p>' : ''}
    <div class="sd-foot"><button class="sd-btn ghost" id="sd-again" ${from === 'claude' ? '' : 'hidden'}>Suggest another</button><button class="sd-btn main" id="sd-drop">${ANCHOR_ICON}Drop the anchor</button></div>`,
    wire: () => {
      wireFields();
      sheet.querySelector('.sd-small').style.setProperty('--c', COLOR[a.pillar]);
      const chips = sheet.querySelector('.sd-chips'); let open = null;
      const pillarOf = id => id === 'sd-a' ? a.pillar : g.pulls[+id.slice(4)].pillar;
      const setP = (id, k) => { if (id === 'sd-a') a.pillar = k; else g.pulls[+id.slice(4)].pillar = k; };
      sheet.querySelectorAll('.sd-pk').forEach(b => b.onclick = () => {
        const id = b.dataset.for; if (open === id) { chips.hidden = true; open = null; b.setAttribute('aria-expanded', 'false'); return; }
        open = id; b.closest('.sd-one,.sd-two').after(chips); chips.hidden = false; sheet.querySelectorAll('.sd-pk').forEach(x => x.setAttribute('aria-expanded', String(x === b)));
        chips.querySelectorAll('.sd-chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.k === pillarOf(id))));
      });
      chips.querySelectorAll('.sd-chip').forEach(c => c.onclick = () => {
        if (!open) return; const k = c.dataset.k, was = pillarOf(open), ids = ['sd-a', 'sd-p0', 'sd-p1'], other = ids.find(x => x !== open && pillarOf(x) === k);
        read(); setP(open, k); if (other) setP(other, was); // a creature holds one priority: swap if it already has one
        offer(from);
      });
      const read = () => { a.text = val('sd-a', a.text); a.smallest = val('sd-as', a.smallest); g.pulls.forEach((p, i) => p.text = val('sd-p' + i, p.text)); (g.moved || []).forEach((m, i) => m.line = val('sd-m' + i, m.line)); g.headline = val('sd-head', ''); };
      sheet.querySelector('#sd-again').onclick = () => { pending = null; ask(); toWeek(); };
      sheet.querySelector('#sd-drop').onclick = () => { read(); if (!g.headline) g.headline = a.text.replace(/[.!]$/, '') + '.'; drop(); };
    } });
}
const val = (id, d) => { const t = sheet.querySelector('#' + id); return t ? (t.value.trim() || d) : d; };
const ANCHOR_ICON = '<svg viewBox="-40 -52 80 104" width="13" height="17" aria-hidden="true"><path d="M0-44a7 7 0 1 1 0 .1M-26-31h52M0-38v76M-30 18C-26 34-12 42 0 42S26 34 30 18" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></svg>';

// ---------- the drop ----------
async function drop() {
  const g = guess, k = g.anchor.pillar; hide();
  look(k); await sleep(RM ? 0 : 1200);
  const rest = restPoint(k);
  const box = document.createElement('div'); box.className = 'sd-anchor sd-pin' + (rest.wet ? ' wet' : ''); box.innerHTML = `<div class="sd-body">${ANCHOR_SVG}</div><i class="sd-shadow"></i>`;
  layer.appendChild(box); pin(box, rest.p, -37, -48);
  const body = box.querySelector('.sd-body'), sh = box.querySelector('.sd-shadow');
  const T = rest.wet ? 1900 : 900;
  if (rest.wet) setTimeout(() => ripples(rest.p, 2), RM ? 0 : 180);
  body.animate([{ transform: 'translate(-70px,-90px) scale(2.3) rotate(-10deg)', filter: 'blur(0) brightness(1.05)', opacity: .2 }, { opacity: 1, offset: .15 },
    { transform: 'translate(0,0) scale(1) rotate(-24deg)', filter: rest.wet ? 'blur(.6px) brightness(.8) saturate(.75)' : 'blur(0) brightness(.95)', opacity: rest.wet ? .82 : 1 }],
    { duration: RM ? 1 : T, easing: rest.wet ? 'cubic-bezier(.3,.05,.25,1)' : 'cubic-bezier(.55,0,.8,.4)', fill: 'forwards' });
  sh.animate([{ opacity: .05, transform: 'translate(80px,70px) scale(2.2)' }, { opacity: .45, transform: 'translate(0,0) scale(1)' }], { duration: RM ? 1 : T, easing: 'cubic-bezier(.3,.05,.25,1)', fill: 'forwards' });
  await sleep(T);
  ripples(rest.p, rest.wet ? 3 : 1); setLook(k, 'thriving'); TP.revive(k);
  // the line up to the float, and the tag tied to it
  const fl = document.createElement('div'); fl.className = 'sd-float sd-pin'; fl.innerHTML = FLOAT_SVG(22, 0) + `<div class="sd-tag" style="--c:${COLOR[k]}"><small><b>No. 1</b> · the anchor · ${NAMES[k]}</small><span class="t"></span><span class="s"></span></div>`;
  fl.querySelector('.t').textContent = g.anchor.text; fl.querySelector('.s').textContent = 'Smallest: ' + (g.anchor.smallest || '').replace(/\.$/, '').toLowerCase();
  const fp = [rest.p[0] + .045 * V().L.cs, rest.p[1] - .05 * V().L.cs];
  const rope = document.createElementNS('http://www.w3.org/2000/svg', 'path'); rope.setAttribute('class', 'sd-rope'); svg.appendChild(rope);
  layer.appendChild(fl); pin(fl, fp, -25, -25); ropes.push({ el: rope, a: rest.p, b: fp });
  fl.animate([{ opacity: 0, translate: '0 -20px' }, { opacity: 1, translate: '0 0' }], { duration: RM ? 1 : 700, easing: 'ease-out' });
  await sleep(1100);
  g.pulls.forEach((p, i) => { const v = V(), f = v.fpos(p.pillar), q = [f[0] + (i ? -.06 : .06) * v.L.cs, f[1] - .055 * v.L.cs];
    const e = document.createElement('div'); e.className = 'sd-float small sd-pin'; e.innerHTML = FLOAT_SVG(i ? 11 : 13, i + 1) + `<div class="sd-tag small" style="--c:${COLOR[p.pillar]}"><small><b>No. ${i + 2}</b> · ${NAMES[p.pillar]}</small><span class="t"></span></div>`;
    e.querySelector('.t').textContent = p.text; layer.appendChild(e); pin(e, q, i ? -13 : -15, i ? -13 : -15); });
  look(null); head(g.headline, `Dropped by the ${NAMES[k].toLowerCase()}. Two more floats along for the ride.`);
  remember({ week: 'Jan 4', anchor: `${LAST[0].text} (${PILLAR[LAST[0].k]})`, result: R.last.voice || 'not answered', note: [R.drift.voice && R.drift.voice.why, R.drift.voice && R.drift.voice.words, (g.moved || []).map(m => m.line).join(' ')].filter(Boolean).join('. '), next: `${g.anchor.text} (${PILLAR[k]})` });
  await sleep(2200);
  step({ ctx: 'Dropped · Sunday', at: null, q: g.headline, sub: 'The week has its anchor. Wednesday, check the line.', note: 'Tap a float in the pool to read it.',
    body: '<div class="sd-foot"><button class="sd-btn ghost" id="sd-again2">Replay Sunday</button><button class="sd-btn main" id="sd-done">Done</button></div>',
    wire: () => { sheet.querySelector('#sd-done').onclick = hide; sheet.querySelector('#sd-again2').onclick = begin; } });
}
const ropes = [];
function drawRopes() { for (const r of ropes) { const [ax, ay] = scr(r.a), [bx, by] = scr(r.b); r.el.setAttribute('d', `M${ax} ${ay - 36} Q${(ax + bx) / 2 + 6} ${(ay + by) / 2 + 8} ${bx} ${by}`); } requestAnimationFrame(drawRopes); }
layer.addEventListener('click', e => { const f = e.target.closest('.sd-float'); if (f) f.classList.toggle('open'); });

// ---------- start ----------
(async function wait() {
  while (!(window.__tidepool && window.__tidepool.views[0] && window.__tidepool.views[0].T)) await new Promise(r => setTimeout(r, 100));
  TP = window.__tidepool; follow(); drawRopes();
  const nav = document.querySelector('#chrome .nav'); if (nav) { const b = document.createElement('button'); b.type = 'button'; b.className = 'tp-nb sd-navb'; b.textContent = 'Sunday'; b.onclick = begin; nav.prepend(b); }
  while (document.documentElement.classList.contains('loading')) await new Promise(r => setTimeout(r, 150));
  begin();
  if (window.claude && claude.use) { claude.use('sample').then(s => sample = s).catch(() => {}); claude.use('dictation').then(d => dict = d).catch(() => {}); }
})();
