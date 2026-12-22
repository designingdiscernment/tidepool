// Open tests/sync.html through the dev server. Each test builds its devices from scratch.
import { openLocal, TABLES } from '../src/localdb.js';
import { createSync, merge3 } from '../src/sync.js';
import { toRows, fromRows, keyId } from '../src/rows.js';
import { fakeRemote } from './fake-remote.js';

const out = document.getElementById('out'), results = [];
const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v;
const eq = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
function check(ok, what, detail) { if (!ok) throw new Error(what + (detail !== undefined ? ' — got ' + JSON.stringify(detail) : '')); }
async function test(name, fn) {
  const li = document.createElement('li'); out.append(li);
  try { await fn(); li.className = 'ok'; li.textContent = 'Pass: ' + name; results.push([name, true]); }
  catch (e) { li.className = 'no'; li.textContent = 'FAIL: ' + name; const p = document.createElement('pre'); p.textContent = e.stack || String(e); li.append(p); results.push([name, false, String(e.message)]); }
}
let n = 0, tick = Date.parse('2027-01-06T08:00:00Z');
const stamp = dev => ({ written_at: new Date(tick += 60000).toISOString(), device: dev });
const wipeDB = name => new Promise(r => { const q = indexedDB.deleteDatabase(name); q.onsuccess = q.onerror = q.onblocked = () => r(); });
/** A device: its own IndexedDB, a sync against the shared stand-in pool, and a list of what arrived. */
async function device(name, pool, { live = false, dbName } = {}) {
  const db = dbName || `tidepool-test-${Date.now()}-${n++}`; if (!dbName) await wipeDB(db);
  const local = await openLocal(db), got = [];
  check(local.durable, 'the test needs IndexedDB');
  const sync = createSync({ local, remote: live ? pool.live(name) : pool.client(name), onRows: c => got.push(...c), every: 1e9 });
  const rows = async t => (await local.everything())[t];
  return { name, db, local, sync, got, rows, write: (t, id, patch) => local.write(t, id, patch, stamp(name)), close: () => { sync.stop(); local.close(); } };
}
const entry = (id, text) => [id, { day: '2027-01-06', pillar: 'voice', kind: 'saved', activity: null, text, extra: null }];
const A1 = '00000000-0000-4000-8000-0000000000a1', B1 = '00000000-0000-4000-8000-0000000000b1', ANS = '00000000-0000-4000-8000-0000000000c1';

await test('two devices write offline, then sync: nothing is lost', async () => {
  const pool = fakeRemote(), a = await device('phone', pool), b = await device('laptop', pool);
  pool.offline = true;
  await a.write('entries', ...entry(A1, 'A line from the phone'));
  await b.write('entries', ...entry(B1, 'A line from the laptop'));
  const day = keyId('days', '2027-01-06');
  await a.write('days', day, { day: '2027-01-06', tide: null, small: true, extra: {} });
  await b.write('days', day, { day: '2027-01-06', tide: 2, small: false, extra: { check: true } });
  await a.sync.run(); await b.sync.run();
  check((await a.local.outbox()).length === 2, 'offline writes wait in the outbox', (await a.local.outbox()).length);
  pool.offline = false;
  await a.sync.run(); await b.sync.run(); await a.sync.run(); await b.sync.run();
  for (const d of [a, b]) {
    const e = (await d.rows('entries')).map(r => r.text).sort();
    check(eq(e, ['A line from the laptop', 'A line from the phone']), d.name + ' has both lines', e);
    const [dr] = await d.rows('days');
    check(dr.small === true && dr.tide === 2 && dr.extra.check === true, d.name + ' keeps the Small day from one device and the tide and check from the other', dr);
    check((await d.local.outbox()).length === 0, d.name + ' has an empty outbox', await d.local.outbox());
  }
  check(pool.rows('entries').length === 2 && pool.rows('days').length === 1, 'the pool has two entries and one day row');
  a.close(); b.close();
});

await test('an answer edited on both devices keeps both versions', async () => {
  const pool = fakeRemote(), a = await device('phone', pool), b = await device('laptop', pool);
  const ans = { prompt_key: 'wed.moving', run: 'wednesday:2027-01-06', pillar: null, chip: null, text: 'The essay.', via: 'typed', status: 'draft', edited_at: null, history: [] };
  await a.write('answers', ANS, ans); await a.sync.run(); await b.sync.run();
  check((await b.rows('answers'))[0].text === 'The essay.', 'the laptop got the answer');
  pool.offline = true;
  await a.write('answers', ANS, { text: 'The essay, finally.' });           // earlier
  await b.write('answers', ANS, { text: 'The essay and the talk.', chip: 'On course' });   // later
  pool.offline = false;
  await a.sync.run(); await b.sync.run(); await a.sync.run(); await b.sync.run();
  for (const d of [a, b]) {
    const [r] = await d.rows('answers');
    check(r.text === 'The essay and the talk.', d.name + ' shows the later wording', r.text);
    check(r.chip === 'On course', d.name + ' keeps the chip', r.chip);
    check(r.history.length === 1 && r.history[0].text === 'The essay, finally.' && r.history[0].device === 'phone', d.name + ' keeps the earlier wording in the history', r.history);
  }
  const [p] = pool.rows('answers');
  check(p.text === 'The essay and the talk.' && p.history.length === 1, 'the pool holds the same', p);
  a.close(); b.close();
});

await test('the outbox survives a reload', async () => {
  const pool = fakeRemote(); pool.offline = true;
  const a = await device('phone', pool);
  await a.write('entries', ...entry(A1, 'Written with no signal'));
  await a.sync.run(); const name = a.db; a.close();
  const again = await device('phone', pool, { dbName: name });           // the app, opened again
  const ob = await again.local.outbox();
  check(ob.length === 1 && ob[0].id === A1, 'the write is still queued after reopening', ob);
  check((await again.rows('entries'))[0].text === 'Written with no signal', 'and so is the entry');
  pool.offline = false; await again.sync.run();
  check(pool.rows('entries').length === 1 && (await again.local.outbox()).length === 0, 'it reaches the pool once there is a signal');
  again.close();
});

await test('a retried write does not double a row', async () => {
  const pool = fakeRemote(), a = await device('phone', pool);
  await a.write('entries', ...entry(A1, 'Sent twice'));
  pool.loseNextAnswer = true;
  await a.sync.run();
  check((await a.local.outbox()).length === 1, 'with the reply lost, the write stays queued', await a.local.outbox());
  check((await a.local.outbox())[0].tries === 1, 'and counts one failed try');
  await a.sync.run();   // the next run finds the row already in the pool and settles
  check(pool.rows('entries').length === 1, 'the pool has one row', pool.rows('entries').length);
  check((await a.local.outbox()).length === 0 && (await a.rows('entries')).length === 1, 'and the device has one row and nothing queued');
  // And sending the very same row again, as a blind retry would, still leaves one.
  const [row] = await a.rows('entries'), { updated_at, created_at, ...again } = row;
  await pool.client('phone').upsert('entries', [again]); await pool.client('phone').upsert('entries', [again]);
  check(pool.rows('entries').length === 1, 'sending it again leaves one row', pool.rows('entries').length);
  a.close();
});

await test('three failed tries are reported, and it recovers', async () => {
  const pool = fakeRemote(), a = await device('phone', pool); pool.offline = true;
  await a.write('entries', ...entry(A1, 'Stuck for a while'));
  await a.sync.run(); await a.sync.run(); await a.sync.run();
  check((await a.sync.status()).stuck === true, 'after three tries the status says so', await a.sync.status());
  pool.offline = false; await a.sync.run();
  const s = await a.sync.status(); check(s.waiting === 0 && s.stuck === false, 'and clears once it gets through', s);
  a.close();
});

await test('a change on one open device arrives live on the other', async () => {
  const pool = fakeRemote(), a = await device('phone', pool, { live: true }), b = await device('laptop', pool, { live: true });
  a.sync.start(); b.sync.start(); await a.sync.run(); await b.sync.run();
  await a.write('entries', ...entry(A1, 'Seen on the laptop at once')); await a.sync.run();
  await new Promise(r => setTimeout(r, 50));
  check((await b.rows('entries')).length === 1 && b.got.some(c => c.row.id === A1), 'the laptop has it without asking');
  a.close(); b.close();
});

await test('a removed entry stays removed on both devices', async () => {
  const pool = fakeRemote(), a = await device('phone', pool), b = await device('laptop', pool);
  await a.write('entries', ...entry(A1, 'To be removed')); await a.sync.run(); await b.sync.run();
  await b.write('entries', A1, { deleted: true }); await b.sync.run(); await a.sync.run();
  check((await a.rows('entries'))[0].deleted === true, 'the phone sees it as removed');
  check(fromRows((await a.rows('entries')).map(row => ({ table: 'entries', row }))).entries.length === 0, 'and the app no longer lists it');
  a.close(); b.close();
});

await test('the app document turns into rows and back unchanged', async () => {
  const doc = { app: 'tidepool', version: 1, born: '2027-01-01', entries: [
    { d: '2027-01-05', p: 'voice', k: 'stage', t: 'Retreat essay', x: 'Edit' }, { d: '2027-01-06', p: 'lead', k: 'tend' },
    { d: '2027-01-06', p: 'body', k: 'act', a: 'strength', t: 'Strength session' }, { d: '2027-01-06', p: 'lead', k: 'wednesday', t: 'On course.', r: 1 },
    { d: '2027-01-06', p: 'home', k: 'next', t: 'First step' }, { d: '2027-01-06', p: 'home', k: 'next', t: 'Second step' } ],
    days: { '2027-01-06': { tide: 2, small: true, check: true, r: { anchor: true } }, '2027-01-07': { tide: 0 } },
    weeks: { '2027-01-04': { h: ['One essay.', 'The rest can float.'], anchors: [{ t: 'Finish the essay', s: 'One sentence', p: 'voice', log: [['2027-01-05', 'Drafted.']] }, { t: 'Revise the case study', s: 'Open the file' }] } } };
  const rows = toRows(doc), list = [];
  let i = 0; for (const t in rows) for (const r of rows[t]) list.push({ table: t, row: { ...r, deleted: false, written_at: new Date(tick + i++).toISOString() } });
  const back = fromRows(list);
  check(eq(back.days, doc.days), 'days come back the same', back.days);
  check(eq(back.weeks, doc.weeks), 'weeks come back the same, both anchors', back.weeks);
  check(back.born === '2027-01-01', 'the start date comes back');
  check(eq(back.entries.map(({ id, ...e }) => e), doc.entries.map(({ id, ...e }) => e)), 'entries come back the same, in the order written', back.entries);
  check(keyId('weeks', '2027-01-04') === keyId('weeks', '2027-01-04') && keyId('weeks', '2027-01-04') !== keyId('days', '2027-01-04') && /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/.test(keyId('weeks', '2027-01-04')), 'ids from keys are stable and well formed', keyId('weeks', '2027-01-04'));
});

await test('a field only one side changed is kept, whichever write was later', async () => {
  const base = { id: 'w', week: '2027-01-04', tide: 1, anchor: null, focus: [], leave_out: null, plan: {}, source: 'app', extra: {}, deleted: false, written_at: '2027-01-04T08:00:00.000Z' };
  const local = { ...base, tide: 0, written_at: '2027-01-05T08:00:00.000Z', device: 'phone' };                       // earlier
  const remote = { ...base, anchor: { t: 'Finish the essay' }, written_at: '2027-01-06T08:00:00.000Z', device: 'laptop' };   // later
  const m = merge3('weeks', base, local, remote);
  check(m.row.tide === 0 && m.row.anchor.t === 'Finish the essay' && m.settled === false, 'the earlier tide and the later anchor both stand', m);
  const both = merge3('weeks', base, { ...local, tide: 0 }, { ...remote, tide: 2 });
  check(both.row.tide === 2, 'when both changed the same field, the later write wins', both.row.tide);
});

const pass = results.filter(r => r[1]).length;
document.getElementById('sum').textContent = `${pass} of ${results.length} passed.`;
window.__results = results;
for (const d of await (indexedDB.databases ? indexedDB.databases() : [])) if (d.name.startsWith('tidepool-test-')) indexedDB.deleteDatabase(d.name);
