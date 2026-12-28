Tidepool is Beth's private planner: six ambition pillars live as real Northern California tide pool animals in a pool seen from straight above. Paper holds what she commits to. Sea glass holds where she looks deeper. Light comes from the hour.

## Personality

A field guide you can live inside: cozy like a farming game, grounded like a work tool. Every screen carries both hands. Young Serif, painted creatures, sea glass and grain are the almanac; Onest, dark chips and plain verbs are the work. No score, ever: the game feeling comes from place and care. See the Personality section.

## Voice

Short, dry and kind. Present tense. Talk like a friend who has read the notes.

| Moment | Say | Never |
| --- | --- | --- |
| Low-energy day | Small day. Still counts. | You've got this! |
| Anchor finished | Dropped it. | Amazing work! 5 in a row! |
| Pillar quiet | The hermit crab tucked into its shell while the move went quiet. | Home and harbor needs you |
| Coming back | Let's keep it real. What slipped? | You missed 9 days |

- Sentence case everywhere. No all caps, no tracked labels, no emoji.
- Name the creature, not the metric: "the sea palm is standing up again", never "Strong body +1".
- No numbers about Beth's performance anywhere: no scores, streaks, counts, percentages. Dates and times are fine.
- Use the 2027 word, Inhabit, sparingly: the landing screen and the full moon.

## Materials

- **Paper** (`paper`, `paper-shade`, `paper-ink`, `paper-muted`, `paper-lift`): commitments. The anchor card, the week's anchors. Matte, uneven corners, a slight tilt, the one real drop shadow.
- **Sea glass** (`glass-top`, `glass-bottom`, `glass-tile`, `glass-well`): looking deeper. Pillar panels, ritual invitations, the time dial, the nav bar. Three depths at most: panel, tile, well.
- **Sea glass shards** (`seaglass-1` to `seaglass-4`, `seaglass-edge-*`, `seaglass-ink`): specimens. Frosted, mottled, pitted, darker at the edge, a hue set per hour, dark ink on top. Splash, Meet the six, reminders. See the Sea glass section and SeaGlassCard.
- Panel glass never casts a drop shadow. It has a lit edge (`glass-edge`) and throws caustic light (`caustic`) onto the pool beside it.
- Keep text on tiles or wells, never on the clear center of a panel, and never on moving light.

## Light

The design has four themes, one per hour of light: **Noon**, **Morning**, **Golden hour** and **Night**. The app picks the theme from the real clock (or the time dial) and sets it as `data-theme` on the page.

- `sun` colors the lit edge of every glass surface and its `sun-wash`. The lit edge sits on the side facing the sun.
- `caustic` is the light bent through the glass onto the pool, offset `caustic-offset` away from the sun and drifting once every `caustic-drift`. It is strongest at noon and faint at night.
- `pool-tint` washes the pool for the hour.
- See the Light section for the per-hour values.

## Color

- Ground: `pool-bench` outside the pool, `pool-deep` for water.
- Text on glass: `ink` for reading, `ink-soft` for labels and secondary lines, `ink-faint` for day letters and dates only. All pass 4.5:1 on `glass-solid` in every theme.
- Focus and selection: `seafoam`, a solid 2px ring.
- Each pillar owns one creature color (`creature-star`, `creature-palm`, `creature-octopus`, `creature-abalone`, `creature-anemone`, `creature-crab`). Use it for that pillar's mark, chip, shards, check and trace dots, and nowhere else. Text on a filled creature color is `on-creature`.
- There is no error red and no success green. Decline shows as a creature hiding: resting, closed, pale, on dry rock.

## Type

- **Young Serif** (`serif`) for what you read slowly: the headline's first line (`headline`), pillar names (`panel-title`), the compass sentence (`compass`). One weight; hierarchy comes from size.
- **Onest** (`sans`) for what you act on: the headline's second line (`aside`), today's action (`today`), body, labels, buttons, traces.
- **Doto** (`dot`) for dates and times only (`clock`, `date-large`).
- **Syne** (`mark`) for the "Beth's Tidepool" wordmark on the landing screen, and nowhere else.
- Never italics. Never all caps.

## Shapes

- Corners: `radius-panel` for glass panels and the nav bar, `radius-tile` for tiles, `radius-inset` for wells, `radius-control` for buttons, `radius-chip` for chips and the check.
- The signature shape is the shard: seven fixed pieces of broken glass in `ShardWeek`. Reuse shards for marks of tended time; do not turn them into decoration.
- Spacing steps of 4: `space-2` between tiles, `space-4` inside tiles, `space-6` between the panel column and the pool.

## States

Each pillar's hidden vitality shows as one of four states, always named in words as well as shown:

| State | Creature in the pool | Chip | Switcher |
| --- | --- | --- | --- |
| Thriving | Full color, active, extra detail | Filled dot | Full mark |
| Steady | Today's look | Filled dot | Full mark |
| Resting | Muted, slower, partly closed | Half dot | Mark at 70% |
| Dormant | Pale, closed, still, on dry rock, but whole | Empty ring | Mark at 45% |

Coming back is always faster than drifting away: one logged activity brings water and color back within three seconds.

## Motion

- Three layers: constant drift you barely notice (water, caustics); a response to touch within 0.1 seconds; one longer moment per ritual, three seconds at most.
- One lead at a time. If a creature is moving, everything else quiets.
- Weight and water: things push, lag and settle. No bounce, no pop, no confetti.
- Camera moves into focus over `focus-move`.
- Under reduced motion every scene has a designed still: caustics stop, focus crossfades.

## Iconography

- Creature marks from the Creatures asset group, in their own colors.
- Interface icons are 14px stroke icons (1.8px) in `ink-faint` beside labels: sun for Today, calendar for This week, compass for Compass, a wave for Traces, a sprout for Seed.
- Never emoji.

## Accessibility

- Every creature state has a text label. Every gesture has a plain button that does the same job.
- Touch targets are 44px minimum.
- Text holds still: only glass edges and the pool behind them move.

## Layout

Desktop and phone specs for the home screen and pillar focus are in the Layout section.

## Cursors (December 28)

The cursor says what a press will do. It never decorates.

| Cursor | Where |
| --- | --- |
| Arrow | Panels, reading text and open water |
| Pointing hand | Anything that opens or toggles: buttons, rows, and a creature you can only open |
| Grab hand | A creature with a gesture of its own (hold, pull, brush, slide, set a shell), and bare rock, which slides the whole pool. It closes while she drags. |
| Crosshair | Only while a line is being drawn for the octopus |
| Text bar | Fields |

A panel always takes the pointer while it is open, so the pool's cursor never shows through it.
