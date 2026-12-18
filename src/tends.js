// "How this tends the pool": one plain line per pillar that ties the action to its creature.
// What feeds it, how it is now (in words, never a number), and what one more does.
const T = {
  lead: { each: 'Each deliberate move feeds the sea star', back: 'One move and its arms take grip again.', keep: 'Another move keeps its color.' },
  body: { each: 'Each strength session feeds the sea palm', back: 'One session brings it upright.', keep: 'Another session keeps it standing in the water.' },
  voice: { each: 'Each bit of writing feeds the octopus', back: 'One short session brings it out of its den.', keep: 'Another line keeps it out and curious.' },
  wealth: { each: 'Each money ritual feeds the abalone', back: 'One look opens it to the light again.', keep: 'Another look keeps the shine showing.' },
  play: { each: 'Each time with someone feeds the anemone', back: 'One outing opens it, and the clownfish comes back.', keep: 'Another keeps it open.' },
  home: { each: 'Each step toward home feeds the hermit crab', back: 'One step brings it out of its shell.', keep: 'Another step keeps it out and walking.' },
};
const on = s => /^[A-Z][a-z]+day$/.test(s) ? 'on ' + s : /^[A-Z]/.test(s) ? 'on ' + s : s;
/** p: pillar key. V: { look, since, today } from the store. */
export function tendsLine(p, V) {
  const t = T[p];
  if (V.today) return `${t.each}. You fed it today: the water is in around it${V.look === 'thriving' ? ', and it is thriving' : ''}.`;
  if (!V.since) return `${t.each}. It is ${V.look} for now.`;
  if (V.look === 'thriving') return `${t.each}. It is thriving, last fed ${on(V.since)}. Keep on as you are.`;
  if (V.look === 'steady') return `${t.each}. It is steady, last fed ${on(V.since)}. ${t.keep}`;
  if (V.look === 'resting') return `${t.each}. It has rested since ${V.since}. ${t.back}`;
  return `${t.each}. It has been dormant since ${V.since}, closed and whole. ${t.back}`;
}
