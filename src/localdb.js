// The local copy: everything Beth has, on this device, plus an outbox of writes the pool hasn't got yet.
// IndexedDB, no framework. One object store per table in docs/data-system.md, keyed by id; `outbox`, one
// item per unsynced row; `meta`, small facts (this device's name, how far each table has been pulled).
//
// Every write lands here first. A write and its outbox item go in one transaction, so a reload between the
// two can't lose either. The outbox keeps `base`: the row as the pool last had it, which is what lets sync
// tell "I changed this field" from "the other device changed this field" (see merge3 in sync.js).
export const TABLES = ['years', 'weeks', 'days', 'entries', 'prompts', 'answers'];
const STORES = [...TABLES, 'outbox', 'meta'];
const KEYS = { outbox: 'key', meta: 'k' };

const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });

/** IndexedDB behind tx(stores, mode, fn): fn gets get / put / del / all / clear, each a promise. */
async function idbBackend(name) {
  const open = indexedDB.open(name, 1);
  open.onupgradeneeded = () => { for (const s of STORES) if (!open.result.objectStoreNames.contains(s)) open.result.createObjectStore(s, { keyPath: KEYS[s] || 'id' }); };
  const db = await req(open);
  db.onversionchange = () => db.close();
  return {
    tx(stores, mode, fn) {
      return new Promise((ok, no) => {
        let out, t;
        try { t = db.transaction(stores, mode); } catch (e) { no(e); return; }
        t.oncomplete = () => ok(out); t.onerror = () => no(t.error); t.onabort = () => no(t.error || new Error('The local copy would not save.'));
        const api = { get: (s, k) => req(t.objectStore(s).get(k)), put: (s, v) => req(t.objectStore(s).put(v)), del: (s, k) => req(t.objectStore(s).delete(k)), all: s => req(t.objectStore(s).getAll()), clear: s => req(t.objectStore(s).clear()) };
        Promise.resolve(fn(api)).then(v => { out = v; }, e => { try { t.abort(); } catch (_) { } no(e); });
      });
    },
    close() { db.close(); },
  };
}

/** The same thing in memory: for a browser that refuses IndexedDB, and for tests. Transactions run one at a time. */
function memBackend() {
  const S = {}; for (const s of STORES) S[s] = new Map();
  let chain = Promise.resolve();
  const copy = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  return {
    tx(stores, mode, fn) {
      const api = { get: async (s, k) => copy(S[s].get(k)), put: async (s, v) => { S[s].set(v[KEYS[s] || 'id'], copy(v)); }, del: async (s, k) => { S[s].delete(k); }, all: async s => [...S[s].values()].map(copy), clear: async s => { S[s].clear(); } };
      const run = chain.then(() => fn(api)); chain = run.catch(() => { }); return run;
    },
    close() { },
  };
}

/** Open the local copy. `name` is the database's name; `memory: true` keeps it in memory instead. */
export async function openLocal(name = 'tidepool', { memory = false } = {}) {
  let be, durable = !memory;
  if (memory) be = memBackend();
  else try { be = await idbBackend(name); } catch (_) { be = memBackend(); durable = false; }
  const okey = (table, id) => table + ':' + id;

  return {
    durable,
    close: () => be.close(),
    /** Every row of every table, deleted ones included: { years: [...], weeks: [...], ... }. */
    everything: () => be.tx(TABLES, 'readonly', async t => { const o = {}; for (const s of TABLES) o[s] = await t.all(s); return o; }),
    get: (table, id) => be.tx([table], 'readonly', t => t.get(table, id)),

    /** A local write: lay `patch` over the row (making it if needed) and queue it for the pool. Returns the row. */
    write: (table, id, patch, stamp) => be.tx([table, 'outbox'], 'readwrite', async t => {
      const was = await t.get(table, id), key = okey(table, id), ob = await t.get('outbox', key);
      const row = { ...(was || { id, created_at: stamp.written_at, deleted: false }), ...patch, id, written_at: stamp.written_at, device: stamp.device };
      await t.put(table, row);
      await t.put('outbox', ob ? { ...ob, v: ob.v + 1 } : { key, table, id, base: was && was.updated_at ? was : null, v: 1, tries: 0 });
      return row;
    }),

    /** A row arriving from the pool. `merge(base, local, remote)` decides the result when this device has an
        unsynced change to the same row; with none, the pool's row simply replaces the local one. */
    take: (table, remote, merge) => be.tx([table, 'outbox'], 'readwrite', async t => {
      const local = await t.get(table, remote.id), key = okey(table, remote.id), ob = await t.get('outbox', key);
      if (!local || !ob) {
        if (local && local.updated_at === remote.updated_at) return null;
        await t.put(table, remote); return remote;
      }
      const m = merge(ob.base, local, remote);
      await t.put(table, m.row);
      if (m.settled) await t.del('outbox', key); else await t.put('outbox', { ...ob, base: remote, v: ob.v + 1 });
      return m.row;
    }),

    outbox: () => be.tx(['outbox'], 'readonly', t => t.all('outbox')),
    /** The pool took a row. Clear its outbox item unless the row changed again while it was on its way. */
    sent: (item, server) => be.tx([item.table, 'outbox'], 'readwrite', async t => {
      const ob = await t.get('outbox', item.key), row = await t.get(item.table, item.id);
      if (ob && ob.v === item.v) { await t.del('outbox', item.key); if (row && server) await t.put(item.table, { ...row, updated_at: server.updated_at, created_at: server.created_at || row.created_at }); }
      else if (ob && server) await t.put('outbox', { ...ob, base: server, tries: 0 });
    }),
    failed: keys => be.tx(['outbox'], 'readwrite', async t => { for (const k of keys) { const ob = await t.get('outbox', k); if (ob) await t.put('outbox', { ...ob, tries: ob.tries + 1 }); } }),

    meta: k => be.tx(['meta'], 'readonly', async t => (await t.get('meta', k))?.v),
    setMeta: (k, v) => be.tx(['meta'], 'readwrite', t => t.put('meta', { k, v })),
    /** Forget everything on this device, the outbox included. */
    clear: () => be.tx(STORES, 'readwrite', async t => { for (const s of STORES) if (s !== 'meta') await t.clear(s); }),
  };
}
