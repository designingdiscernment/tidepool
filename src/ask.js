// The day's question, in words that fit the moment (Beth, December 29: "What did you tend today?" is wrong at 6:20 in the morning).
// The question follows the weekday and the hour; the quiet line follows the tide, which here is how full the pool is, and small days.
// Before late afternoon the day isn't over, so closing says "Done for now" and leaves the check-in open.
import { CALM_HOUR } from './time.js';

export const LATE = 16;
export function askFor(store, d) {
  const h = d.getHours(), day = d.toLocaleDateString('en-US', { weekday: 'long' }), more = store.touches(d).length > 0, small = store.small(d), V = store.vital(d);
  const part = h < CALM_HOUR ? 0 : h < 11 ? 1 : h < LATE ? 2 : h < 20 ? 3 : 4;
  const q = more ? ['Anything else so early?', `What else this morning?`, `What else has ${day} held?`, 'What else did you tend?', `Anything else from ${day}?`][part]
    : small && part > 2 ? 'What was enough today?'
    : ['Anything this early?', `How did ${day} start?`, `What has ${day} held?`, 'What did you tend today?', `What did ${day} hold?`][part];
  const tide = small ? 'A small tide today. One small thing counts.'
    : part === 0 ? 'The tide is still out. Nothing is asked of you yet.'
    : V.full ? 'The pool is full. Anything you add is extra.'
    : V.level < .4 ? 'The water is low. One line starts bringing it back.'
    : part < 3 ? 'The tide is coming in. One is plenty.' : 'One is plenty. Skip it if today was for living.';
  return { q, tide, place: part < 2 ? 'Your morning, in a sentence' : part === 2 ? 'Your day so far, in a sentence' : 'Your day, in a sentence', end: h < LATE ? 'Done for now' : 'Done for today', over: h >= LATE };
}
