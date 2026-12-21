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
const on = s => /^[A-Z]/.test(s) ? 'on ' + s : s;
const CREATURE = { lead: 'sea star', body: 'sea palm', voice: 'octopus', wealth: 'abalone', play: 'anemone', home: 'hermit crab' };
// The pillar's status, in tide words. The creature's look says how it is; the status says what that means for her:
// the water is in (on track) or going out (needs tending). Words only, never a count.
const TIDE = { thriving: 'In full flow', steady: 'Holding', resting: 'Ebbing', dormant: 'Low water' };
/** p: pillar key. V: { look, since, today } from the store. Returns the chip word, what it means, and one line about the creature. */
export function status(p, V) {
  const c = CREATURE[p], ok = V.look === 'thriving' || V.look === 'steady';
  const line = V.today ? `You fed the ${c} today${V.look === 'thriving' ? ', and it is thriving' : ''}.`
    : !V.since ? `The ${c} is ${V.look} for now.`
    : ok ? `The ${c} is ${V.look}, last fed ${on(V.since)}.`
    : V.look === 'resting' ? `The ${c} has rested since ${V.since}.`
    : `The ${c} has been dormant since ${V.since}, closed and whole.`;
  return { word: TIDE[V.look], track: ok ? 'On track' : 'Needs tending', line };
}
/** The line under today's action: what feeds the creature, and what doing it now changes. The header already says how it is. */
export function tendsLine(p, V) {
  const t = T[p];
  if (V.today) return `${t.each}. The water is in around it.`;
  if (V.look === 'thriving') return `${t.each}. Keep on as you are.`;
  if (V.look === 'steady') return `${t.each}. ${t.keep}`;
  return `${t.each}. ${t.back}`;
}
