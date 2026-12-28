// Each pillar's creature as a small line mark in its own color (docs/design-system/components/CreatureMark.md).
// The drawings are the SVG files in src/creatures/. Sizes: 24px in a 46px disc, 20px in the switcher, 16px on paper.
export const FILE = { lead: 'sea-star', body: 'sea-palm', voice: 'octopus', wealth: 'abalone', play: 'anemone', home: 'hermit-crab' };
export const markSrc = k => `./src/creatures/${FILE[k]}.svg`;
export const mark = k => FILE[k] ? `<img class="pmark" src="${markSrc(k)}" alt="" width="16" height="16">` : '';
/** The pillar's short name, always shown beside its creature while the pairs are still being learned (Beth, December 28). */
export const SHORT = { lead: 'Leadership', body: 'Body', voice: 'Voice', wealth: 'Wealth', play: 'Play', home: 'Home' };
export const CREATURE = { lead: 'Sea star', body: 'Sea palm', voice: 'Octopus', wealth: 'Abalone', play: 'Anemone', home: 'Hermit crab' };
const PICK = Object.keys(SHORT);
/** Choose any of the six: creature, short name, creature's name. attr is the data attribute each button carries. */
export const picks = (sel, attr, skip) => PICK.filter(p => p !== skip).map(p => `<button type="button" class="six-pick" data-${attr}="${p}" data-p="${p}" aria-pressed="${sel.includes(p)}">${mark(p)}<span><b>${SHORT[p]}</b><small>${CREATURE[p]}</small></span></button>`).join('');
/** "Body · Sea palm": the pair as one label, for chips, rows and headings. */
export const pair = k => `${SHORT[k]} · ${CREATURE[k]}`;
