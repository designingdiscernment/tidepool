// Each pillar's creature as a small line mark in its own color (docs/design-system/components/CreatureMark.md).
// The drawings are the SVG files in src/creatures/. Sizes: 24px in a 46px disc, 20px in the switcher, 16px on paper.
export const FILE = { lead: 'sea-star', body: 'sea-palm', voice: 'octopus', wealth: 'abalone', play: 'anemone', home: 'hermit-crab' };
export const markSrc = k => `./src/creatures/${FILE[k]}.svg`;
export const mark = k => FILE[k] ? `<img class="pmark" src="${markSrc(k)}" alt="" width="16" height="16">` : '';
