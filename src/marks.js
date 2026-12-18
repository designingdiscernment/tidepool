// Each pillar's small mark: its creature in a few strokes. Used wherever a pillar is named on paper.
const MARK = {
  lead: '<path d="M8 1.6l1.6 4.3 4.6.3-3.6 2.9 1.2 4.5L8 11.1l-3.8 2.5 1.2-4.5-3.6-2.9 4.6-.3z"/>',
  body: '<path d="M8 14.8V8M8 8C6.2 5.2 3.6 4.6 1.6 5.6M8 8C7 4.6 5.6 2.6 3.6 1.6M8 8c0-3.4.5-5.4 1.6-6.8M8 8c1-3 3-4.4 5-4.4M8 8c2.4-1.5 4.4-1.5 6.4-.5"/>',
  voice: '<path d="M4.4 9V7.8a3.6 3.6 0 0 1 7.2 0V9M4.4 9c0 2-1 3-2.6 3.4M6.8 9.4c0 2.2-.6 3.6-1.6 4.8M9.2 9.4c0 2.2.6 3.6 1.6 4.8M11.6 9c0 2 1 3 2.6 3.4"/>',
  wealth: '<ellipse cx="8" cy="8.6" rx="6.2" ry="4.6"/><path d="M4.2 7.4h.01M6.3 6h.01M8.7 5.6h.01M11 6.2h.01"/>',
  play: '<circle cx="8" cy="8" r="2.4"/><path d="M8 1.6v2.5M8 11.9v2.5M1.6 8h2.5M11.9 8h2.5M3.5 3.5l1.8 1.8M10.7 10.7l1.8 1.8M12.5 3.5l-1.8 1.8M5.3 10.7l-1.8 1.8"/>',
  home: '<path d="M13.6 9.4A5.6 5.6 0 1 1 8 3.8a4.1 4.1 0 0 1 4.1 4.1 2.9 2.9 0 0 1-2.9 2.9 2 2 0 0 1-2-2"/>',
};
export const mark = k => MARK[k] ? `<svg class="pmark" viewBox="0 0 16 16" aria-hidden="true">${MARK[k]}</svg>` : '';
