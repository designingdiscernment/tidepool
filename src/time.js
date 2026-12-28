// Time engine. One clock for the whole app: "now" follows real local time, "preview" holds a chosen moment in 2027.
// Everything time-based (light, headline date, week strip, ritual windows) reads from here.

export const YEAR = 2027;
export const CALM_HOUR = 7; // tide check opens after the calm first hour

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const monthName = m => MONTHS[m];
export const dayName = d => DAYS[d];

// The portfolio demo (?demo) runs on the sample year: its "now" is today's date and time, moved into 2027.
export const DEMO = new URLSearchParams(location.search).has('demo');
const realNow = () => { const d = new Date(); if (DEMO) d.setFullYear(YEAR); return d; };

const listeners = new Set();
// tick: true when only real time moved on (once a minute, or coming back to the app), so an open form can stay open
const emit = (tick = false) => { for (const f of listeners) f(clock, tick); };

function clampYear(d) {
  const lo = new Date(YEAR, 0, 1, 0, 0), hi = new Date(YEAR, 11, 31, 23, 55);
  if (d.getFullYear() !== YEAR) { d = new Date(d); d.setFullYear(YEAR); }
  return d < lo ? lo : d > hi ? hi : d;
}

export const clock = {
  mode: 'now',          // 'now' | 'preview'
  date: realNow(),
  on(f) { listeners.add(f); return () => listeners.delete(f); },
  /** Preview a moment in 2027. Nothing entered in preview is kept. */
  preview(d) { this.mode = 'preview'; this.date = clampYear(new Date(d)); emit(); },
  /** Back to real time. */
  now() { this.mode = 'now'; this.date = realNow(); emit(); },
  /** Where the dial should start from: the current moment, moved into 2027 if needed. */
  base() { return clampYear(new Date(this.date)); },
};

// Real time moves the pool once a minute.
setInterval(() => {
  if (clock.mode !== 'now') return;
  const d = realNow();
  if (d.getMinutes() !== clock.date.getMinutes() || d - clock.date > 60000) { clock.date = d; emit(true); }
}, 5000);

// Coming back from the background (the home-screen app reopened): read the clock at once, so the light is right.
document.addEventListener('visibilitychange', () => { if (!document.hidden && clock.mode === 'now') { clock.date = realNow(); emit(true); } });

// A link can open on a chosen moment: ?at=2027-01-06T12:00
const at = new URLSearchParams(location.search).get('at');
if (at && !isNaN(new Date(at))) { clock.mode = 'preview'; clock.date = clampYear(new Date(at)); }

// ---------- words ----------
export const fmtDay = d => `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
export function fmtTime(d) {
  const h = d.getHours(), m = d.getMinutes(), h12 = h % 12 || 12;
  return `${h12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`;
}
export const fmtMoment = d => `${fmtDay(d)}, ${fmtTime(d)}`;

/** Monday-to-Sunday week holding d. */
export function weekOf(d) {
  const mon = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
    return { date: x, short: DAYS[x.getDay()].slice(0, 3), letter: DAYS[x.getDay()][0], num: x.getDate(), on: x.toDateString() === d.toDateString() };
  });
}

// ---------- ritual windows: the one place they are worked out ----------
export const daysIn = (y, m) => new Date(y, m + 1, 0).getDate();
export function lastSunday(y, m) { const d = new Date(y, m + 1, 0); return d.getDate() - d.getDay(); }

/** Which rituals are open at d. */
export function rituals(d) {
  const dow = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
  return {
    tide: h >= CALM_HOUR,                                             // any time after the calm hour
    anchor: (dow === 0 && h >= 9) || (dow === 1 && h < 12),           // Sunday 9 AM to Monday noon
    drift: dow === 3,                                                 // all Wednesday
    moon: dow === 0 && d.getDate() === lastSunday(d.getFullYear(), d.getMonth()) && h >= 18, // last Sunday from 6 PM
  };
}

/** The mark a day carries on the dial: 'moon' (last Sunday), 'anchor' (Sunday), 'wave' (Wednesday) or null. */
export function dayMark(y, m, day) {
  const dow = new Date(y, m, day).getDay();
  if (dow === 0) return day === lastSunday(y, m) ? 'moon' : 'anchor';
  return dow === 3 ? 'wave' : null;
}

/** Ritual moments in a day, as hours. The dial snaps to these. */
export function moments(y, m, day) {
  const dow = new Date(y, m, day).getDay(), out = [{ h: CALM_HOUR, kind: 'tide' }];
  if (dow === 0) out.push({ h: 9, kind: 'anchor' });
  if (dow === 3) out.push({ h: 12, kind: 'drift' });
  if (dow === 0 && day === lastSunday(y, m)) out.push({ h: 18, kind: 'moon' }, { h: 21, kind: 'moon' });
  return out;
}

/** The moment a tap on a marked day jumps to. */
export function markMoment(y, m, day) {
  const k = dayMark(y, m, day);
  return k === 'moon' ? 21 : k === 'anchor' ? 9 : k === 'wave' ? 12 : null;
}

// ---------- light ----------
// Keyframes through the day. "day" is the Still Water reference look and must stay exactly as it is:
// from 8 AM to 4 PM both neighbours are the same key, so the blend returns it untouched.
//   ld      sun or moon direction (x right, y down, z up; the shader normalizes it)
//   sun     direct light colour          amb   fill light          sky    what the surface reflects
//   caust   caustic colour and strength  cs    caustic stretch along the light (1 = round)
//   cre     tint on the creature layer   water tint on scattered light in deep water
//   spec    glint on the surface         shadow  offset of cast shadows
//   wave    surface movement             night  0..1               paper  brightness of paper UI
const DAY = { ld: [-.55, -.62, .56], sun: [1, 1, 1], amb: [.28, .28, .28], sky: [.78, .85, .82], caust: [.4, .384, .328], cs: 1, cre: [1, 1, 1], water: [1, 1, 1], spec: [.5, .5, .5], shadow: [.009, .012], wave: 1, night: 0, paper: 1 };
const NIGHT = { ld: [.35, -.5, .8], sun: [.17, .23, .34], amb: [.06, .08, .125], sky: [.15, .21, .30], caust: [.2, .25, .32], cs: 1, cre: [.27, .33, .44], water: [.42, .58, .8], spec: [.3, .36, .46], shadow: [-.004, .006], wave: 1, night: 1, paper: .62 };
const KEYS = [
  [0, NIGHT],
  [4.5, NIGHT],
  [5.3, { ld: [.82, -.4, .17], sun: [.34, .32, .4], amb: [.12, .125, .17], sky: [.4, .38, .46], caust: [.22, .21, .25], cs: 1.2, cre: [.5, .5, .58], water: [.7, .76, .9], spec: [.3, .3, .36], shadow: [-.02, .011], wave: 1, night: .45, paper: .8 }],
  [6.5, { ld: [.78, -.45, .26], sun: [.86, .74, .76], amb: [.235, .24, .285], sky: [.76, .7, .74], caust: [.32, .29, .28], cs: 1.4, cre: [.86, .81, .84], water: [.95, .97, 1.08], spec: [.42, .38, .4], shadow: [-.026, .015], wave: 1, night: 0, paper: .93 }],
  [8, DAY],
  [16, DAY],
  [18, { ld: [-.88, -.25, .28], sun: [1.12, .8, .5], amb: [.295, .25, .22], sky: [.95, .74, .52], caust: [.56, .42, .24], cs: 1.9, cre: [1.04, .9, .76], water: [1.05, .95, .85], spec: [.62, .46, .28], shadow: [.028, .008], wave: 1, night: 0, paper: .97 }],
  [19.25, { ld: [-.9, -.2, .16], sun: [.46, .3, .27], amb: [.14, .13, .165], sky: [.5, .4, .44], caust: [.3, .24, .22], cs: 1.6, cre: [.56, .5, .52], water: [.72, .74, .86], spec: [.36, .3, .3], shadow: [.024, .006], wave: 1, night: .45, paper: .8 }],
  [20.25, NIGHT],
  [24, NIGHT],
];
// Sea glass shards take their hue from the hour too (docs/design-system/sea-glass.md). Each stop names the hue set
// (a light theme, or twilight) and the color of the loader's field at that hour; lightAt() blends between neighbours.
// Dawn at 6:30, day at 9:30, golden at 5:30 PM, twilight at 7:30 PM, night at 9 PM.
const GLASS = [
  [0, 'night', [10, 24, 48]], [4.5, 'night', [10, 24, 48]], [6.5, 'morning', [38, 48, 74]], [9.5, 'noon', [15, 58, 53]], [15, 'noon', [15, 58, 53]],
  [17.5, 'golden', [51, 48, 31]], [19.5, 'twilight', [27, 31, 63]], [21, 'night', [10, 24, 48]], [24, 'night', [10, 24, 48]],
];
const REF_DOY = 6; // January 6: the reference frame's day, where the season adds nothing
const doy = d => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(d.getFullYear(), 0, 1)) / 864e5) + 1;
const height = n => .5 - .5 * Math.cos(2 * Math.PI * (n + 10) / 365); // 0 at the winter solstice, 1 at the summer one

/** Light for a moment. Returns the keys above, blended, plus `phase` in words, `theme` (morning, noon, golden, night) and `glass` (the sea glass blend). */
export function lightAt(d) {
  const h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  let i = 0; while (i < KEYS.length - 2 && h >= KEYS[i + 1][0]) i++;
  const [h0, a] = KEYS[i], [h1, b] = KEYS[i + 1];
  let t = Math.min(1, Math.max(0, (h - h0) / (h1 - h0))); t = t * t * (3 - 2 * t);
  const out = {};
  for (const k in a) out[k] = Array.isArray(a[k]) ? a[k].map((v, j) => v + (b[k][j] - v) * t) : a[k] + (b[k] - a[k]) * t;
  // Season: the sun rides higher in summer and lower in winter. Zero on the reference day.
  const s = (height(doy(d)) - height(REF_DOY)) * (1 - out.night);
  if (s) {
    out.ld[2] += .24 * s;
    out.shadow = out.shadow.map(v => v * (1 - .38 * s));
    out.sun = out.sun.map(v => v * (1 + .07 * s));
    out.caust = out.caust.map(v => v * (1 + .2 * s));
  }
  out.phase = h < 4.9 || h >= 19.6 ? 'night' : h < 8 ? 'dawn' : h < 16 ? 'day' : h < 19 ? 'golden hour' : 'dusk';
  // The design system's four light themes (docs/design-system/light.md). Glass takes its edge, wash and caustic from this.
  out.theme = h < 5 || h >= 19 ? 'night' : h < 8 ? 'morning' : h < 16 ? 'noon' : 'golden';
  // Sea glass: which two hue sets to blend and how far (seaglass.js turns this into colors).
  let g = 0; while (g < GLASS.length - 2 && h >= GLASS[g + 1][0]) g++;
  const [g0, ga, fa] = GLASS[g], [g1, gb, fb] = GLASS[g + 1];
  let k = Math.min(1, Math.max(0, (h - g0) / (g1 - g0))); k = k * k * (3 - 2 * k);
  out.glass = { a: ga, b: gb, k, field: fa.map((v, j) => v + (fb[j] - v) * k) };
  return out;
}
