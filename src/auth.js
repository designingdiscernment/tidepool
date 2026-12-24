// Signing in to the pool: an email, then the six-digit code Supabase sends to it. No passwords and no links
// (a link would open Safari, not the home-screen app). Plain fetch against Supabase's auth endpoints.
// The session is kept in this browser so Beth stays signed in until she signs out.
// Only the one person added in the Supabase dashboard can sign in: codes are never sent to anyone else.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const KEY = 'tidepool.session';
const base = () => SUPABASE_URL.replace(/\/$/, '') + '/auth/v1/';
const subs = new Set();
let session = null, refreshing = null;
try { session = JSON.parse(localStorage.getItem(KEY)); } catch (_) { }
if (session && !(session.refresh_token && session.access_token)) session = null;

function keep(s) {
  session = s ? { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600), user: { id: s.user?.id, email: s.user?.email, meta: s.user?.user_metadata || {} } } : null;
  try { if (session) localStorage.setItem(KEY, JSON.stringify(session)); else localStorage.removeItem(KEY); } catch (_) { }
  for (const f of subs) f(session);
}
async function post(path, body, bearer) {
  const r = await fetch(base() + path, { method: 'POST', headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json', ...(bearer ? { Authorization: 'Bearer ' + bearer } : {}) }, body: JSON.stringify(body || {}) });
  let j = null; try { j = await r.json(); } catch (_) { }
  return { ok: r.ok, status: r.status, body: j };
}

export const auth = {
  get signedIn() { return !!session; },
  get user() { return session ? session.user : null; },
  on(f) { subs.add(f); return () => subs.delete(f); },

  /** Email a code. Resolves true when the request went through. An address that isn't the pool's owner gets no email. */
  async sendCode(email) {
    const r = await post('otp', { email: email.trim(), create_user: false });
    if (r.status === 429) throw new Error('wait');
    // "Signups not allowed" means this address has no pool. Say nothing different, so the form can't be used to test addresses.
    return r.ok || r.status === 400 || r.status === 422;
  },
  /** Trade the code for a session. Resolves true, or false when the code is wrong or has expired. */
  async verify(email, code) {
    const r = await post('verify', { type: 'email', email: email.trim(), token: code.replace(/\D/g, '') });
    if (!r.ok || !r.body?.access_token) return false;
    keep(r.body); return true;
  },
  /** A valid access token, renewed when it is close to running out. Null when signed out. Throws when offline. */
  async token() {
    if (!session) return null;
    if (session.expires_at - Date.now() / 1000 > 90) return session.access_token;
    if (!refreshing) refreshing = (async () => {
      try {
        const r = await post('token?grant_type=refresh_token', { refresh_token: session.refresh_token });
        if (r.ok && r.body?.access_token) keep(r.body);
        else if (r.status === 400 || r.status === 401 || r.status === 403) keep(null);   // the session was ended elsewhere
        else throw new Error('The pool answered ' + r.status + '.');
      } finally { refreshing = null; }
    })();
    await refreshing; return session ? session.access_token : null;
  },
  /** The signed-in person's own notes on their account (used for "everything was deleted on another device"). */
  async meta() {
    const t = await this.token(); if (!t) return {};
    const r = await fetch(base() + 'user', { headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + t } });
    if (!r.ok) throw new Error('The pool answered ' + r.status + '.');
    return (await r.json()).user_metadata || {};
  },
  async setMeta(data) {
    const t = await this.token(); if (!t) return;
    const r = await fetch(base() + 'user', { method: 'PUT', headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ data }) });
    if (!r.ok) throw new Error('The pool answered ' + r.status + '.');
  },
  /** Sign out on this device. The local copy stays. */
  async signOut() { const t = session?.access_token; keep(null); if (t) try { await post('logout?scope=local', {}, t); } catch (_) { } },
};
