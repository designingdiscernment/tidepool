// The pool, over Supabase's REST interface: plain fetch, no library, so the site stays a static page with no
// build step. Used only when src/config.js is filled in and there is a signed-in session (src/auth.js);
// otherwise the app runs on the local copy alone.
// Row-level security in the database decides what these calls can see: only the signed-in person's rows.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const configured = () => !!(SUPABASE_URL && SUPABASE_ANON_KEY);
const LIVE = ['years', 'weeks', 'days', 'entries', 'prompts', 'answers'];

/** token: a function that returns the current session's access token, or null when signed out. */
export function restRemote({ token }) {
  const call = async (path, init = {}) => {
    const t = await token(); if (!t) throw new Error('Signed out.');
    const r = await fetch(SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/' + path, { ...init, headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', ...(init.headers || {}) } });
    if (!r.ok) throw new Error('The pool answered ' + r.status + '.');
    return r.status === 204 ? [] : r.json();
  };
  return {
    /** Insert or update by id. Returns the rows as the pool saved them. */
    async upsert(table, rows) {
      // The pool refuses a batch whose rows don't all have the same fields, so rows travel in groups of like shape.
      const groups = new Map(), out = [];
      for (const r of rows) { const k = Object.keys(r).sort().join(); groups.has(k) ? groups.get(k).push(r) : groups.set(k, [r]); }
      for (const g of groups.values()) out.push(...await call(table + '?on_conflict=id', { method: 'POST', body: JSON.stringify(g), headers: { Prefer: 'resolution=merge-duplicates,return=representation' } }));
      return out;
    },
    /** Rows changed at or after `since` (the pool's own clock), oldest first. */
    async pull(table, since) {
      const out = []; const size = 1000;
      for (let from = 0; ; from += size) {
        const page = await call(`${table}?select=*&order=updated_at.asc,id.asc${since ? '&updated_at=gte.' + encodeURIComponent(since) : ''}`, { headers: { Range: `${from}-${from + size - 1}`, 'Range-Unit': 'items' } });
        out.push(...page); if (page.length < size) return out;
      }
    },
    /** Remove every row this person owns, on the server, for good. */
    deleteEverything: () => call('rpc/delete_everything', { method: 'POST', body: '{}' }),
    /** Hear other devices' changes as they happen. Returns a function that stops listening.
        If the live line can't be opened or drops, nothing is lost: the regular pull still runs. */
    subscribe(onRow) {
      let ws = null, beat = 0, retry = 0, ref = 0, stopped = false, wait = 2000;
      const topic = 'realtime:tidepool', send = (t, event, payload) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ topic: t, event, payload, ref: String(++ref) })); };
      const open = async () => {
        if (stopped) return; let t; try { t = await token(); } catch (_) { t = null; }
        if (!t) { retry = setTimeout(open, 30000); return; }
        try { ws = new WebSocket(SUPABASE_URL.replace(/^http/, 'ws').replace(/\/$/, '') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(SUPABASE_ANON_KEY) + '&vsn=1.0.0'); } catch (_) { retry = setTimeout(open, 30000); return; }
        ws.onopen = () => {
          wait = 2000;
          send(topic, 'phx_join', { config: { broadcast: { self: false }, presence: { key: '' }, postgres_changes: LIVE.map(table => ({ event: '*', schema: 'public', table })) }, access_token: t });
          beat = setInterval(async () => { send('phoenix', 'heartbeat', {}); try { const n = await token(); if (n && n !== t) { t = n; send(topic, 'access_token', { access_token: n }); } } catch (_) { } }, 25000);
        };
        ws.onmessage = m => { try { const d = JSON.parse(m.data), c = d.event === 'postgres_changes' && d.payload && d.payload.data; if (c && c.record && c.record.id && LIVE.includes(c.table)) onRow(c.table, c.record); } catch (_) { } };
        ws.onclose = () => { clearInterval(beat); if (!stopped) { retry = setTimeout(open, wait); wait = Math.min(wait * 2, 60000); } };
        ws.onerror = () => { try { ws.close(); } catch (_) { } };
      };
      open();
      return () => { stopped = true; clearTimeout(retry); clearInterval(beat); try { ws && ws.close(); } catch (_) { } };
    },
  };
}