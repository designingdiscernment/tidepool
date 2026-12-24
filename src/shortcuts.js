// Laptop shortcuts (docs/ux-patterns.md, pattern 16): T the tide check, R the open ritual, D the time dial.
// Escape is handled where each thing opens. Nothing fires while typing, with a modifier held, or under the loader.
import { openRitual } from './rituals.js';

export function initShortcuts() {
  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (document.documentElement.classList.contains('loading') || document.querySelector('#meet:not([hidden])')) return;
    const k = e.key.toLowerCase(), busy = document.body.classList.contains('in-ritual') || document.body.classList.contains('sd-on');
    if (k === 't' && !busy) { openRitual('check'); e.preventDefault(); }
    else if (k === 'r' && !busy) { openRitual(); e.preventDefault(); }
    else if (k === 'd') { const f = document.querySelector('#chrome .clockface'); if (f) { f.click(); e.preventDefault(); } }
  });
}
