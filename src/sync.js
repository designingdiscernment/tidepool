// Sync: runs beside the store. It pushes this device's outbox to the pool and pulls what other devices wrote.
// Rules: docs/data-system.md, "Sync". The local copy is always written first; nothing here ever blocks the UI.
//
// - Push: each outbox item is an upsert by id, so a retry never doubles a row.
// - Pull: rows the pool changed since this device's last pull, per table. With a live subscription, changes
//   from the other device arrive as they happen.
// - Conflicts: worked out field by field against the last version both sides agreed on (merge3). A field only
//   one side changed keeps that change. A field both changed goes to the later write. For an answer's words,
//   the earlier wording goes into its history, never lost.
import { TABLES } from './localdb.js';

// What each table holds besides the shared columns. Fields listed in DEEP are merged key by key, one level down.
export const FIELDS = {
  years: ['year', 'word', 'pillars', 'seasons', 'extra'],
  weeks: ['week', 'tide', 'anchor', 'focus', 'leave_out', 'plan', 'source', 'extra'],
  days: ['day', 'tide', 'small', 'extra'],
  entries: ['day', 'pillar', 'kind', 'activity', 'text', 'extra'],
  prompts: ['key', 'ritual', 'pillar', 'text', 'helper', 'chips', 'order', 'active_from'],
  answers: ['prompt_key', 'run', 'pillar', 'chip', 'text', 'via', 'status', 'edited_at', 'history'],
};
const DEEP = { years: ['pillars', 'extra'], weeks: ['plan', 'extra'], days: ['extra'] };
// What a field holds before anyone has written it. A row made on two devices at once has no shared version,
// so these stand in for it: a field still at its starting value counts as untouched.
const BLANK = { small: false, deleted: false, focus: [], plan: {}, extra: {}, pillars: {}, seasons: [], history: [], text: null, source: 'app', status: 'draft' };
const blank = f => f in BLANK ? BLANK[f] : null;
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};

/** Three-way merge of one row. `base` is the row as both sides last had it (null if they never did).
    Returns { row, settled }: settled means the result is exactly the pool's row, so nothing is left to push. */
export function merge3(table, base, local, remote) {
  const localLater = (local.written_at || '') > (remote.written_at || '');
  const row = { ...remote }; let keptLocal = false;
  const pick = (b, l, r) => {
    if (same(l, r)) return r;
    if (same(r, b)) { keptLocal = true; return l; }      // only this device changed it
    if (same(l, b)) return r;                              // only the other device changed it
    if (localLater) { keptLocal = true; return l; }        // both did: the later write wins
    return r;
  };
  for (const f of [...FIELDS[table], 'deleted']) {
    const b = base ? base[f] : blank(f), l = local[f] ?? blank(f), r = remote[f] ?? blank(f);
    if ((DEEP[table] || []).includes(f)) {
      const B = obj(b), L = obj(l), R = obj(r), out = {};
      for (const k of new Set([...Object.keys(L), ...Object.keys(R)])) { const v = pick(B[k], L[k], R[k]); if (v !== undefined && v !== null) out[k] = v; }
      row[f] = out;
    } else if (table === 'answers' && f === 'history') {
      row[f] = history(local.history, remote.history);
    } else row[f] = pick(b, l, r);
  }
  if (table === 'answers') {
    // The wording that lost stays in the history, with when and where it was written.
    const bt = base ? base.text : blank('text');
    if (!same(local.text, remote.text) && !same(local.text, bt) && !same(remote.text, bt)) {
      const lost = localLater ? remote : local;
      if (lost.text) row.history = history(row.history, [{ text: lost.text, at: lost.written_at, device: lost.device || null }]);
    }
    if (!same(row.history, remote.history)) keptLocal = true;
  }
  if (keptLocal) { row.written_at = localLater ? local.written_at : remote.written_at; row.device = local.device; }
  return { row, settled: !keptLocal };
}
function history(a, b) {
  const seen = new Set(), out = [];
  for (const h of [...(a || []), ...(b || [])]) { const k = h.text + '|' + h.at; if (!seen.has(k)) { seen.add(k); out.push(h); } }
  return out.sort((x, y) => (x.at || '') < (y.at || '') ? -1 : 1);
}

/** What goes to the pool: the row without the columns the server sets itself. */
const outgoing = row => { const { updated_at, created_at, user_id, ...rest } = row; return rest; };

/**
 * Start syncing a local copy with a remote.
 * local:  from openLocal().
 * remote: { upsert(table, rows) -> rows as saved, pull(table, since) -> rows, subscribe?(onRow) -> stop } or null (no pool yet).
 * onRows: called with [{ table, row }] whenever the local copy changed because of the pool.
 * onState: called with status() whenever it changes (for the save line): { on, waiting, stuck, at (last good sync, ms) }.
 */
export function createSync({ local, remote, onRows = () => { }, onState = () => { }, every = 20000 }) {
  let busy = null, again = false, timer = 0, soon = 0, stopLive = null, last = '', fails = 0, okAt = null;

  async function status() {
    const ob = await local.outbox();
    return { on: !!remote, waiting: ob.length, stuck: !!remote && (ob.some(o => o.tries >= 3) || fails >= 3), at: okAt };
  }
  async function tell() { const s = await status(), k = JSON.stringify(s); if (k !== last) { last = k; onState(s); } }

  async function take(table, rows) {
    const changed = [];
    for (const r of rows) { const row = await local.take(table, r, (b, l, x) => merge3(table, b, l, x)); if (row) changed.push({ table, row }); }
    if (changed.length) onRows(changed);
  }
  async function pull() {
    for (const table of TABLES) {
      const key = 'pulled:' + table, since = await local.meta(key) || null;
      const rows = await remote.pull(table, since); if (!rows.length) continue;
      await take(table, rows);
      await local.setMeta(key, rows.reduce((m, r) => r.updated_at > m ? r.updated_at : m, since || ''));
    }
  }
  async function push() {
    const items = await local.outbox(); if (!items.length) return;
    for (const table of TABLES) {
      const mine = items.filter(o => o.table === table); if (!mine.length) continue;
      const rows = (await Promise.all(mine.map(o => local.get(table, o.id)))).map((r, i) => r && { item: mine[i], row: r }).filter(Boolean);
      try {
        const saved = await remote.upsert(table, rows.map(x => outgoing(x.row)));
        const by = new Map((saved || []).map(r => [r.id, r]));
        for (const x of rows) await local.sent(x.item, by.get(x.row.id) || null);
      } catch (e) { await local.failed(mine.map(o => o.key)); throw e; }
    }
  }
  /** Pull, then push. One run at a time; a call during a run queues exactly one more. */
  function run() {
    if (!remote) return tell();
    if (busy) { again = true; return busy; }
    busy = (async () => {
      try { await pull(); await push(); fails = 0; okAt = Date.now(); } catch (_) { fails++; }
      busy = null; await tell();
      if (again) { again = false; return run(); }
    })();
    return busy;
  }

  const onFocus = () => { if (typeof document === 'undefined' || !document.hidden) run(); };
  return {
    status, run,
    /** A local write happened: push shortly, so a burst of typing is one trip. */
    changed() { tell(); if (!remote) return; clearTimeout(soon); soon = setTimeout(run, 400); },
    start() {
      if (!remote) { tell(); return; }
      timer = setInterval(run, every);
      if (typeof addEventListener !== 'undefined') { addEventListener('focus', onFocus); addEventListener('online', onFocus); document.addEventListener('visibilitychange', onFocus); }
      if (remote.subscribe) stopLive = remote.subscribe((table, row) => take(table, [row]).then(tell));
      return run();
    },
    stop() {
      clearInterval(timer); clearTimeout(soon);
      if (typeof removeEventListener !== 'undefined') { removeEventListener('focus', onFocus); removeEventListener('online', onFocus); document.removeEventListener('visibilitychange', onFocus); }
      if (stopLive) stopLive(); stopLive = null;
    },
  };
}
