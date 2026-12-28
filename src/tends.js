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
// The pillar's status: one word (the creature's look) and a short line that says what it means for her and when it was last fed.
// Words only, never a count.
const MEANS = { thriving: "You're ahead of pace.", steady: "You're on track.", resting: 'This value needs tending.', dormant: 'This value needs renewed attention.' };
/** p: pillar key. V: { look, since, today, back } from the store (back: it came back from a rest today). Returns the chip word and the line. */
export function status(p, V) {
  const lifted = V.own && V.own !== V.look && !V.today;   // the wave did this, not her: say so
  const means = lifted ? 'The tide brought it fresh water.' : V.back && V.look === 'steady' ? "You're back on track." : MEANS[V.look];
  const fed = V.today ? ' Fed today.' : V.since ? ` Last fed ${V.since}.` : '';
  return { word: V.look.charAt(0).toUpperCase() + V.look.slice(1), line: means + fed };
}
/** The line under today's action: what feeds the creature, and what doing it now changes. The header already says how it is. */
export function tendsLine(p, V) {
  const t = T[p];
  if (V.today) return `${t.each}. The water is in around it.`;
  if (V.look === 'thriving') return `${t.each}. Keep on as you are.`;
  if (V.look === 'steady') return `${t.each}. ${t.keep}`;
  return `${t.each}. ${t.back}`;
}
