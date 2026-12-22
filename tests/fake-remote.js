// A stand-in for the pool, in memory, for tests: the same three calls as src/remote.js, with a server clock,
// a switch for "no signal", and a way to lose the answer after the write went through.
export function fakeRemote() {
  const T = {}, subs = new Set(); let clock = Date.parse('2027-01-06T12:00:00Z');
  const table = t => T[t] || (T[t] = new Map());
  const R = {
    offline: false,        // every call fails
    loseNextAnswer: false, // the next upsert is saved, then the reply is lost
    upserts: 0,
    rows: t => [...table(t).values()],
    client(name) {
      return {
        async upsert(t, rows) {
          if (R.offline) throw new Error('No signal.'); R.upserts++;
          const out = rows.map(r => { const was = table(t).get(r.id), now = new Date(clock += 1000).toISOString(); const row = { ...(was || {}), ...r, created_at: was ? was.created_at : now, updated_at: now }; table(t).set(r.id, row); return row; });
          for (const row of out) for (const s of subs) if (s.name !== name && !R.offline) s.fn(t, JSON.parse(JSON.stringify(row)));
          if (R.loseNextAnswer) { R.loseNextAnswer = false; throw new Error('The reply was lost.'); }
          return JSON.parse(JSON.stringify(out));
        },
        async pull(t, since) { if (R.offline) throw new Error('No signal.'); return JSON.parse(JSON.stringify(R.rows(t).filter(r => !since || r.updated_at >= since).sort((a, b) => a.updated_at < b.updated_at ? -1 : 1))); },
      };
    },
    /** A client that also hears other devices' writes as they happen. */
    live(name) { const c = R.client(name); c.subscribe = fn => { const s = { name, fn }; subs.add(s); return () => subs.delete(s); }; return c; },
  };
  return R;
}
