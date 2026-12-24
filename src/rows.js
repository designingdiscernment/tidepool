// Between the app's working shape and the tables. The store (data.js) works on one document: a list of dated
// entries, a map of days and a map of weeks. The local copy and the pool hold rows (docs/data-system.md).
// toRows and fromRows go between the two without losing anything, so the rest of the app doesn't change.
//
// What has no column yet rides in `extra` on its day, week or year row: a day's finished rituals and full
// moon answers, a week's second anchor, headline and notes, the pool's start date and a custom activity list.
// The rituals move onto `prompts` and `answers` in a later phase.
export const YEAR = 2027;

/** A stable id from a row's natural key, so two devices that make "the week of January 4" offline make the same row. */
export function keyId(table, key) {
  const s = 'tidepool:' + table + ':' + key; let a = 1779033703, b = 3144134277, c = 1013904242, d = 2773480762;
  for (let i = 0; i < s.length; i++) { const k = s.charCodeAt(i); a = b ^ Math.imul(a ^ k, 597399067); b = c ^ Math.imul(b ^ k, 2869860233); c = d ^ Math.imul(c ^ k, 951274213); d = a ^ Math.imul(d ^ k, 2716044179); }
  a = Math.imul(c ^ (a >>> 18), 597399067); b = Math.imul(d ^ (b >>> 22), 2869860233); c = Math.imul(a ^ (c >>> 17), 951274213); d = Math.imul(b ^ (d >>> 19), 2716044179);
  const h = [a ^ b ^ c ^ d, b ^ a, c ^ a, d ^ a].map(n => (n >>> 0).toString(16).padStart(8, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
export const newId = () => crypto.randomUUID ? crypto.randomUUID() : keyId('rand', Math.random() + ':' + Date.now() + ':' + Math.random());

const TOP = ['app', 'version', 'entries', 'days', 'weeks', 'exported'];
const full = o => o && Object.keys(o).length > 0;

/** The document as rows: { years, weeks, days, entries }, content only. Gives each entry an id if it has none. */
export function toRows(doc) {
  const out = { years: [], weeks: [], days: [], entries: [] };
  const yx = {}; for (const k in doc) if (!TOP.includes(k) && doc[k] !== undefined) yx[k] = doc[k];
  if (full(yx)) out.years.push({ id: keyId('years', YEAR), year: YEAR, extra: yx });
  for (const day in doc.days) {
    const { tide, small, ...extra } = doc.days[day];
    out.days.push({ id: keyId('days', day), day, tide: tide ?? null, small: !!small, extra });
  }
  for (const week in doc.weeks) {
    const { anchors, anchor, ...extra } = doc.weeks[week], A = anchors || (anchor ? [anchor] : []);
    if (A[1]) extra.anchor2 = A[1]; if (A[2]) extra.anchor3 = A[2];
    out.weeks.push({ id: keyId('weeks', week), week, anchor: A[0] || null, extra });
  }
  for (const e of doc.entries) {
    if (!e.id) e.id = newId();
    out.entries.push({ id: e.id, day: e.d, pillar: e.p, kind: e.k, activity: e.a ?? null, text: e.t ?? null, extra: e.x ?? (e.r ? 'r' : null) });
  }
  return out;
}

/** Rows back to the document. `rows` is any iterable of { table, row }; deleted rows are left out. */
export function fromRows(rows) {
  const doc = { app: 'tidepool', version: 1, entries: [], days: {}, weeks: {} }, E = [];
  for (const { table, row } of rows) {
    if (row.deleted) continue;
    if (table === 'years' && row.year === YEAR) Object.assign(doc, row.extra || {});
    else if (table === 'days') {
      const d = { ...(row.extra || {}) }; if (row.tide !== null && row.tide !== undefined) d.tide = row.tide; if (row.small) d.small = true;
      doc.days[row.day] = d;
    } else if (table === 'weeks') {
      const { anchor2, anchor3, ...x } = row.extra || {}, A = [row.anchor, anchor2, anchor3].filter(Boolean);
      doc.weeks[row.week] = A.length ? { ...x, anchors: A } : x;
    } else if (table === 'entries') E.push(row);
  }
  // Within a day, in the order they were written: "the latest next step" depends on it.
  E.sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : (a.written_at || '') < (b.written_at || '') ? -1 : (a.written_at || '') > (b.written_at || '') ? 1 : a.id < b.id ? -1 : 1);
  for (const r of E) {
    const e = { id: r.id, d: r.day, p: r.pillar, k: r.kind };
    if (r.activity) e.a = r.activity; if (r.text !== null && r.text !== undefined) e.t = r.text;
    if (r.extra === 'r' && (r.kind === 'wednesday' || r.kind === 'fullmoon')) e.r = 1; else if (r.extra) e.x = r.extra;
    doc.entries.push(e);
  }
  return doc;
}
