// Sea glass shards (design system: Sea glass, SeaGlassCard). Opaque, frosted pieces that hold a creature, a name and a reminder.
// One module for the loader, Meet the six and any reminder: the six outlines, the recipe that draws a shard, and the colors,
// which follow the hour. Hue sets come from the tokens (--seaglass-1..4, --seaglass-edge-1..4, one set per light theme);
// which sets to blend, and how far, comes from lightAt() in time.js (its `glass` key), so the time dial moves the glass too.

// The six creatures, in field-guide order. k: pillar key. file: portrait and mark name.
export const SIX = [
  { k: 'lead', file: 'sea-star', n: 'Sea star' }, { k: 'body', file: 'sea-palm', n: 'Sea palm' }, { k: 'voice', file: 'octopus', n: 'Octopus' },
  { k: 'wealth', file: 'abalone', n: 'Abalone' }, { k: 'play', file: 'anemone', n: 'Anemone' }, { k: 'home', file: 'hermit-crab', n: 'Hermit crab' },
];
export const portrait = file => `./src/creatures/portraits/${file}.webp`;

// Six tumbled outlines in a 300 x 400 box, one per creature.
export const SHARDS = ["M17.2,56.0Q18,40 33.3,35.2L104.7,12.8Q120,8 135.9,9.7L239.1,20.3Q255,22 260.7,37.0L286.3,105.0Q292,120 290.9,136.0L281.1,284.0Q280,300 272.4,314.1L237.6,377.9Q230,392 214.0,391.2L76.0,384.8Q60,384 54.2,369.1L13.8,264.9Q8,250 8.8,234.0Z", "M35.7,25.4Q40,10 56.0,9.4L194.0,4.6Q210,4 222.7,13.7L283.3,60.3Q296,70 295.2,86.0L286.8,244.0Q286,260 281.9,275.5L254.1,380.5Q250,396 234.0,395.4L106.0,390.6Q90,390 79.1,378.3L16.9,311.7Q6,300 6.5,284.0L11.5,126.0Q12,110 16.3,94.6Z", "M7.6,76.0Q8,60 21.4,51.2L76.6,14.8Q90,6 106.0,6.7L254.0,13.3Q270,14 272.3,29.8L291.7,164.2Q294,180 291.7,195.8L270.3,344.2Q268,360 252.7,364.7L165.3,391.3Q150,396 134.4,392.6L45.6,373.4Q30,370 27.4,354.2L6.6,225.8Q4,210 4.4,194.0Z", "M28.2,33.9Q30,18 45.9,16.7L164.1,7.3Q180,6 195.3,10.7L274.7,35.3Q290,40 290.5,56.0L295.5,214.0Q296,230 290.7,245.1L245.3,372.9Q240,388 224.0,388.6L56.0,395.4Q40,396 33.5,381.4L12.5,334.6Q6,320 6.9,304.0L15.1,156.0Q16,140 17.8,124.1Z", "M12.2,45.9Q14,30 29.7,27.0L134.3,7.0Q150,4 165.6,7.7L270.4,32.3Q286,36 286.5,52.0L293.5,284.0Q294,300 282.7,311.3L211.3,382.7Q200,394 184.0,392.8L86.0,385.2Q70,384 62.2,370.0L13.8,284.0Q6,270 5.8,254.0L4.2,136.0Q4,120 5.8,104.1Z", "M23.3,23.8Q26,8 42.0,8.3L244.0,11.7Q260,12 264.0,27.5L292.0,134.5Q296,150 294.2,165.9L277.8,314.1Q276,330 263.3,339.7L202.7,386.3Q190,396 174.0,395.4L36.0,390.6Q20,390 18.3,374.1L5.7,255.9Q4,240 4.9,224.0L11.1,106.0Q12,90 14.7,74.2Z"];

let sid = 0;
/** One shard, built by the recipe, layer for layer: worn-edge displacement, body, mottle at 55%, blurred thick edge at 80%,
    top-left frost light, optional back wash at 34%, pitting grain, white rim at 35%. Shard n uses hue n mod 4.
    Each call gets its own filter ids, because several shards are on screen at once. */
export function shardSVG(i, { mirror = false, back = false } = {}) {
  const d = SHARDS[i % 6], u = 's' + (sid++), h = i % 4 + 1;
  return `<svg class="tp-sg-shard" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true" style="--sh:var(--seaglass-${h});--se:var(--seaglass-edge-${h})${mirror ? ';transform:scaleX(-1)' : ''}"><defs>
 <filter id="d${u}" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="${i + 5}"/><feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
 <filter id="m${u}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".011 .016" numOctaves="3" seed="${i * 7 + 2}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 2.4 -1.05"/><feComposite in="SourceGraphic" operator="in"/></filter>
 <filter id="g${u}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".95" numOctaves="2" seed="${i + 11}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 -.18"/><feComposite in="SourceGraphic" operator="in"/></filter>
 <filter id="b${u}"><feGaussianBlur stdDeviation="7"/></filter>
 <radialGradient id="l${u}" cx=".3" cy=".22" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <clipPath id="c${u}"><path d="${d}"/></clipPath></defs>
 <g filter="url(#d${u})">
  <path d="${d}" style="fill:var(--sh)"/>
  <g clip-path="url(#c${u})">
   <rect width="300" height="400" style="fill:var(--se)" filter="url(#m${u})" opacity=".55"/>
   <path d="${d}" fill="none" style="stroke:var(--se)" stroke-width="30" filter="url(#b${u})" opacity=".8"/>
   <rect width="300" height="400" fill="url(#l${u})"/>
   ${back ? `<rect width="300" height="400" fill="#fff" opacity=".34"/>` : ''}
   <rect width="300" height="400" fill="#fff" filter="url(#g${u})" opacity=".55"/>
  </g>
  <path d="${d}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
 </g></svg>`;
}
/** The shard's outline as a CSS mask, for the one sheen that crosses it when a card turns. */
export const shardMask = i => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 400' preserveAspectRatio='none'><path d='${SHARDS[i % 6]}'/></svg>`)}")`;

// ---------- colors follow the hour ----------
// Twilight is a blend stop with its own violet set (sea-glass.md). It has no theme of its own, so it lives here.
const TWILIGHT = { body: ['#c6bce6', '#b2beea', '#d8bed8', '#b6d0d8'], edge: ['#6c5ea8', '#5266b0', '#926294', '#588096'] };
const hex = s => { s = s.trim().replace('#', ''); return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)); };
const sets = {};
/** A theme's hue set, read from the tokens: four bodies, four edges, and the theme's sun color. */
function setOf(theme) {
  if (sets[theme]) return sets[theme];
  // a probe element carrying the theme reads that theme's tokens, whatever the page's theme is now
  const p = document.createElement('i'); p.dataset.theme = theme === 'twilight' ? 'night' : theme; p.hidden = true; document.body.appendChild(p);
  const cs = getComputedStyle(p), read = n => hex(cs.getPropertyValue(n)), ix = [1, 2, 3, 4];
  const out = theme === 'twilight' ? { body: TWILIGHT.body.map(hex), edge: TWILIGHT.edge.map(hex), sun: read('--sun') }
    : { body: ix.map(n => read('--seaglass-' + n)), edge: ix.map(n => read('--seaglass-edge-' + n)), sun: read('--sun') };
  p.remove(); return sets[theme] = out;
}
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
/** The glass at a moment. G is lightAt(date).glass: { a, b, k, field }. Returns bodies, edges, the sun color and the loader's field color. */
export function glassAt(G) {
  const A = setOf(G.a), B = setOf(G.b);
  return { body: A.body.map((c, i) => mix(c, B.body[i], G.k)), edge: A.edge.map((c, i) => mix(c, B.edge[i], G.k)), sun: mix(A.sun, B.sun, G.k), field: G.field.map(Math.round) };
}
/** Write the blended hues to the CSS variables every shard reads. */
export function paintGlass(G, el = document.documentElement) {
  const P = glassAt(G);
  for (let n = 0; n < 4; n++) { el.style.setProperty('--seaglass-' + (n + 1), `rgb(${P.body[n]})`); el.style.setProperty('--seaglass-edge-' + (n + 1), `rgb(${P.edge[n]})`); }
  return P;
}
