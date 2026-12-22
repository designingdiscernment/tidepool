// The opening. An overlay over the app: a field of dots where one or two waves surge up the sand and slide back,
// one sea glass shard that turns through the six creatures, and a counter in Doto that never runs ahead of real loading.
// Then the card dissolves, a ripple runs out, and the pool arrives under it: pool, headline, date and card, nav bar.
// Ported from handoff/loader/reference/prototype.html (timing, waves, card turn). The overlay is removed when it is done,
// so the pool underneath is untouched.
//
// When it plays: the full loader on the first open of each local day (and always in ?demo); the short path (no field, no card,
// about a second) on every later open; a plain cross-fade under reduced motion. ?loader=full|short|off overrides for testing.
import { SIX, portrait, shardSVG, shardMask } from './seaglass.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = t => 1 - Math.pow(1 - t, 3);
const seg = (t, a, b) => clamp((t - a) / (b - a));
// beats in ms
const FULL = { fieldIn: [0, 380], cardIn: [250, 700], count: [420, 5500], hold: 5650, dissolve: [5650, 6250], ripple: [5650, 6650], poolIn: [6000, 6900], fieldOut: [6250, 6900], markIn: [6550, 7450], wordIn: [7100, 7700], navIn: [7400, 7900], end: 7950 };
const SHORT = { poolIn: [0, 600], markIn: [200, 800], wordIn: [450, 950], navIn: [600, 1000], end: 1050 };
const KEY = 'tidepool.opened';
const HOLD_AT = +new URLSearchParams(location.search).get('loaderAt') || 0;

/** full, short or off. The full loader plays once per local day; the date is kept in localStorage. */
export function loaderMode({ demo }) {
  const q = new URLSearchParams(location.search).get('loader');
  if (q === 'full' || q === 'short' || q === 'off') return q;
  if (demo) return 'full';
  const d = new Date(), today = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  try { const seen = localStorage.getItem(KEY) === today; localStorage.setItem(KEY, today); return seen ? 'short' : 'full'; } catch (e) { return 'full'; }
}

let covering = false;
/** True while the field hides the pool completely, so the pool need not draw. */
export const loaderCovers = () => covering;

/** Play the opening.
    mode: 'full' | 'short' | 'off'.  rm: reduced motion (short path, cross-fade only).
    light: { field: [r,g,b], sun: [r,g,b] } for this hour.  ready: a promise that resolves when the pool has drawn. */
export function startLoader({ mode, rm, light, ready }) {
  const R = document.documentElement, set = (n, v) => R.style.setProperty(n, v);
  if (mode === 'off') return;
  const full = mode === 'full' && !rm, B = full ? FULL : SHORT;
  R.classList.add('loading'); R.classList.toggle('ld-plain', !!rm);
  for (const n of ['--ld-pool', '--ld-head', '--ld-sub', '--ld-nav']) set(n, 0);
  const finish = () => { R.classList.remove('loading', 'ld-plain'); for (const n of ['--ld-pool', '--ld-head', '--ld-sub', '--ld-nav']) R.style.removeProperty(n); covering = false; };

  // The reveal, shared by both paths: the pool sharpens, the headline blurs in, then the date and card, then the nav bar.
  const reveal = t => { set('--ld-pool', out(seg(t, ...B.poolIn)).toFixed(4)); set('--ld-head', out(seg(t, ...B.markIn)).toFixed(4)); set('--ld-sub', out(seg(t, ...B.wordIn)).toFixed(4)); set('--ld-nav', out(seg(t, ...B.navIn)).toFixed(4)); };
  if (!full) {
    let t0 = 0; const frame = now => { t0 = t0 || now; const t = HOLD_AT ? Math.min(now - t0, HOLD_AT) : now - t0; reveal(t); if (t < B.end) requestAnimationFrame(frame); else finish(); };
    requestAnimationFrame(frame); return;
  }

  // ---------- the overlay ----------
  const L = document.createElement('div');
  L.id = 'load'; L.setAttribute('role', 'progressbar'); L.setAttribute('aria-label', 'Opening the pool'); L.setAttribute('aria-valuemin', '0'); L.setAttribute('aria-valuemax', '100'); L.setAttribute('aria-valuenow', '0');
  L.style.setProperty('--field', `rgb(${light.field})`); L.style.setProperty('--sun', light.sun.join(','));
  L.innerHTML = `<canvas class="ld-dots" aria-hidden="true"></canvas>
    <div class="ld-card" aria-hidden="true"><div class="ld-glass"></div><p class="ld-name"></p><div class="ld-sheen"></div><div class="ld-mark">Beth's<br>Tidepool</div></div>
    <div class="ld-pct">0%</div><div class="ld-hint">Tap to skip</div>`;
  document.body.appendChild(L); covering = true;
  const under = ['app', 'page', 'chrome'].map(i => document.getElementById(i)).filter(Boolean); for (const e of under) e.inert = true;
  const $ = s => L.querySelector(s), card = $('.ld-card'), cardS = card.style, pct = $('.ld-pct'), hint = $('.ld-hint'), sheen = $('.ld-sheen'), cname = $('.ld-name');
  const cnameHTML = i => `<b>No. 0${i + 1}</b>${SIX[i].n}`;
  const imgs = SIX.map(c => { const i = new Image(); i.src = portrait(c.file); i.alt = ''; card.insertBefore(i, card.firstChild); return i; });
  const setShard = i => { $('.ld-glass').innerHTML = shardSVG(i); const m = shardMask(i); sheen.style.webkitMaskImage = sheen.style.maskImage = m; };

  // ---------- real loading progress: the portraits, the fonts and the pool's first frame ----------
  let loaded = 0; const total = imgs.length + 2;
  for (const i of imgs) { if (i.complete) loaded++; else i.onload = i.onerror = () => { loaded++; }; }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => loaded++);
  Promise.resolve(ready).then(() => loaded++, () => loaded++);

  // ---------- dot field ----------
  const cv = $('.ld-dots'), cx = cv.getContext('2d'); let W = 0, H = 0, DPR = 1, SP = 10, sprites = []; const sunRGB = light.sun.join(',');
  function makeSprites() { sprites = []; for (let s = 0; s < 8; s++) { const r = (.6 + s * .36) * DPR, c = document.createElement('canvas'), d = Math.ceil(r * 2 + 2); c.width = c.height = d; const g = c.getContext('2d'); g.fillStyle = `rgba(${sunRGB},${(.13 + s * .085).toFixed(3)})`; g.beginPath(); g.arc(d / 2, d / 2, r, 0, 7); g.fill(); sprites.push(c); } }
  function sizeCanvas() { DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; SP = W < 640 ? 8 : 10; makeSprites(); }
  addEventListener('resize', sizeCanvas); sizeCanvas();
  let ripple = -1;
  // One or two real waves, seen from above: a surge washes up the sand, slows, and slides back,
  // leaving lace foam and a wet glimmer; a smaller wave follows. Times are ms since the loader began.
  const EV = [{ t0: 0, up: 1700, dn: 2200, r: .8 }, { t0: 3400, up: 1500, dn: 2000, r: .55 }, { t0: 6200, up: 1600, dn: 2100, r: .7 }, { t0: 9000, up: 1400, dn: 1900, r: .5 }];
  const RES = .06;
  function waveAt(t) {
    let Rr = RES, P = RES, since = 9e9; for (const e of EV) {
      const l = t - e.t0; if (l < 0) continue;
      if (l < e.up) { const r = RES + (e.r - RES) * out(l / e.up); if (r > Rr) { Rr = r; P = r; since = 0; } }
      else { const k = clamp((l - e.up) / e.dn), r = RES + (e.r - RES) * (1 - ease(k)); if (r >= Rr) { Rr = r; P = e.r; since = l - e.up; } }
    }
    return { R: Rr, P, since };
  }
  const wob = (x, t) => .07 * Math.sin(x * .0036 + 1.3 + t * .00016) + .03 * Math.sin(x * .011 - t * .0006) + .014 * Math.sin(x * .027 + t * .001);
  const sparkle = (x, y, t) => .5 + .5 * Math.sin(x * .19 + y * .23 + t * .006) * Math.sin(x * .07 - y * .11 - t * .004);
  function lace(x, y, t) { const v = Math.sin(x * .045 + y * .03 + t * .0006) + Math.sin(x * .083 - y * .061 - t * .0009) + Math.sin(y * .05 + x * .02); return clamp((v - .2) / 1.6); }
  let WV = { R: RES, P: RES, since: 0 }, Tw = 0;
  function caustic(x, y, t, H) {
    const w = wob(x, Tw), front = H * (1 - WV.R * (1 + w)), d = y - front;
    if (d < 0) {
      const peak = H * (1 - WV.P * (1 + w));
      if (y > peak) { const f = clamp(1 - WV.since / 2600), g = clamp((y - peak) / 40); return .08 + .5 * f * g * (.3 + .7 * sparkle(x, y, t)); }
      return .06 + .035 * Math.sin(x * .9 + y * 1.3) * Math.sin(x * .37 - y * .21);
    }
    const foam = Math.exp(-(d * d) / (2 * 20 * 20)) * (.72 + .28 * sparkle(x, y, t));
    const trail = d < 420 ? .7 * Math.exp(-d / 150) * lace(x, y - WV.R * 40, t) : 0;
    const body = .1 + .16 * Math.exp(-d / 240) + .07 * Math.sin(x * .018 + y * .013 + t * .0011) * Math.sin(x * .007 - t * .0008);
    return clamp(body + Math.max(foam, trail));
  }
  function drawDots(t, tl) {
    cx.clearRect(0, 0, cv.width, cv.height); Tw = tl; WV = waveAt(tl); const mx = W / 2, my = H * .47;
    for (let y = SP / 2; y < H; y += SP) for (let x = SP / 2; x < W; x += SP) {
      let c = caustic(x, y, t, H);
      if (ripple >= 0) { const d = Math.hypot(x - mx, y - my), k = 1 - Math.min(1, Math.abs(d - ripple) / 70); c = Math.min(1, c + k * k * (1 - ripple / Math.max(W, H))); }
      const s = sprites[Math.min(7, Math.floor(c * 8))]; cx.drawImage(s, x * DPR - s.width / 2, y * DPR - s.height / 2);
    }
  }

  // ---------- the timeline ----------
  let t0 = 0, last = 0, skip = false, shown = 0, show = 0, fl = null;
  cname.innerHTML = cnameHTML(0); setShard(0); imgs.forEach((im, k) => im.style.opacity = k === 0 ? 1 : 0);
  // A tap or any key jumps to the hold, then the dissolve plays. Never straight to the pool.
  const onSkip = () => { if (!skip && t0) { skip = true; const now = performance.now() - t0; if (now < B.hold) t0 -= B.hold - now; } };
  L.addEventListener('click', onSkip); addEventListener('keydown', onSkip);
  function frame(now) {
    if (!t0) { t0 = now; last = now; }
    const dt = now - last; last = now; let t = now - t0;
    // counter: calm pace, never ahead of real loading. The timeline holds at the end of the count until everything is in.
    const real = skip ? 1 : loaded / total;
    if (real < 1 && !skip && t > B.count[1]) { t0 += dt; t = now - t0; }
    if (HOLD_AT && t > HOLD_AT) { t0 = now - HOLD_AT; t = HOLD_AT; } // ?loaderAt=2700 plays to that moment and stays there, for screenshots
    L.style.opacity = Math.min(out(seg(t, ...B.fieldIn)), 1 - out(seg(t, ...B.fieldOut)));
    covering = t < B.poolIn[0] - 120;
    if (t < B.fieldOut[1]) drawDots(now, t);
    const pace = 1 - Math.pow(1 - seg(t, ...B.count), 1.25);
    const p = Math.max(shown, Math.min(100, Math.floor(100 * Math.min(pace, real >= 1 ? 1 : real)))); shown = p; pct.textContent = p + '%'; L.setAttribute('aria-valuenow', p);
    if (t > 1400 && p < 100) hint.style.opacity = .9;
    // card: rise in, turn through the creatures, dissolve
    const ci = out(seg(t, ...B.cardIn)), dz = out(seg(t, ...B.dissolve));
    // card flip: turn away to edge-on, swap the creature, turn back; light catches the glass at the edge
    const n = Math.max(0, Math.min(5, Math.floor((t - B.count[0]) / ((B.count[1] - B.count[0]) / 6)))), FL = 440; let ang = 0, lift = 0;
    if (!fl && n !== show) fl = { s: t, to: n, sw: false };
    if (fl) {
      const k = clamp((t - fl.s) / FL);
      if (k < .5) ang = 90 * Math.pow(k * 2, 2);
      else { if (!fl.sw) { fl.sw = true; show = fl.to; cname.innerHTML = cnameHTML(show); setShard(show); imgs.forEach((im, j) => im.style.opacity = j === show ? 1 : 0); } ang = -90 * Math.pow(1 - (k - .5) * 2, 2); }
      lift = Math.sin(k * Math.PI); sheen.style.opacity = (lift * .9).toFixed(3); sheen.style.backgroundPosition = `${100 - k * 100}% 0`;
      if (k >= 1) { fl = null; ang = 0; lift = 0; sheen.style.opacity = 0; }
    }
    cardS.opacity = ci * (1 - dz); cardS.transform = `translate(-50%,calc(-50% + ${(1 - ci) * 14 - lift * 6}px)) perspective(900px) rotateY(${ang}deg) scale(${.97 + ci * .03 + dz * .05 + lift * .04})`; cardS.filter = dz ? `blur(${dz * 12}px)` : '';
    imgs.forEach((im, k) => { const born = B.count[0] + k / 6 * (B.count[1] - B.count[0]); im.style.transform = `scale(${1.1 - .08 * clamp((t - born) / 900)})`; });
    pct.style.opacity = 1 - out(seg(t, B.hold, B.hold + 350)); if (t > B.hold) hint.style.opacity = 0;
    ripple = t >= B.ripple[0] && t < B.ripple[1] ? ease(seg(t, ...B.ripple)) * Math.max(W, H) * .75 : -1;
    reveal(t);
    if (t < B.end) requestAnimationFrame(frame);
    else { removeEventListener('resize', sizeCanvas); removeEventListener('keydown', onSkip); L.remove(); for (const e of under) e.inert = false; finish(); }
  }
  requestAnimationFrame(frame);
}
