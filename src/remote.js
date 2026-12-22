// The pool, over Supabase's REST interface: plain fetch, no library, so the site stays a static page with no
// build step. Used only when src/config.js is filled in and there is a signed-in session (sign-in arrives in
// the next phase; until then the app runs on the local copy alone).
// Row-level security in the database decides what these calls can see: only the signed-in person's rows.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const configured = () => !!(SUPABASE_URL && SUPABASE_ANON_KEY);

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
    upsert: (table, rows) => call(table + '?on_conflict=id', { method: 'POST', body: JSON.stringify(rows), headers: { Prefer: 'resolution=merge-duplicates,return=representation' } }),
    /** Rows changed at or after `since` (the pool's own clock), oldest first. */
    async pull(table, since) {
      const out = []; const size = 1000;
      for (let from = 0; ; from += size) {
        const page = await call(`${table}?select=*&order=updated_at.asc,id.asc${since ? '&updated_at=gte.' + encodeURIComponent(since) : ''}`, { headers: { Range: `${from}-${from + size - 1}`, 'Range-Unit': 'items' } });
        out.push(...page); if (page.length < size) return out;
      }
    },
  };
}
