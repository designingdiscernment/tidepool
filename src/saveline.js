// The save line: where an answer or a tap is saved, in words (docs/ux-patterns.md, pattern 12). No spinner, no red.
/** s: store.sync; kind: 'phone' or 'laptop'. */
export function saveLine(s, kind) {
  if (!s.on) return `Saved on this ${kind}.`;
  if (s.stuck) return "Couldn't reach the pool. Saved here, will try again.";
  if (s.waiting) return `Saved on this ${kind}.`;
  return 'Saved.';
}
/** "Last synced 7:02 PM", or nothing before the first sync. */
export function lastSynced(s) {
  if (!s.on || !s.at) return '';
  return 'Last synced ' + new Date(s.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + '.';
}
