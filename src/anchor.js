// The anchor card: the one or two big things for the week, on paper, in a fixed place under the title zone.
// Before the Sunday refresh it invites her in, with last week's anchors faintly beneath.
// After it, each priority names its pillar with that creature's mark, says where it stands in words, and can be marked done.
// In pillar focus it folds to a slim strip (stripHTML).
import { mark } from './marks.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** M: store.anchors(date). small: Small day, so each anchor shows its smallest version. stretch: one optional idea at high tide. */
export function anchorHTML(M, { small, stretch, names, sunday }) {
  if (M.state === 'invite') {
    const last = M.last.length ? `<p class="lab a-lastlab">Last week</p><ul class="alast">${M.last.map(a => `<li>${mark(a.p)}<span>${esc(a.text)}</span><em>${a.done ? 'Done' : 'Carried over'}</em></li>`).join('')}</ul>` : '';
    return `<p class="lab">${sunday ? 'Sunday refresh' : 'This week'}</p><button type="button" class="a-set">Set this week\'s anchor</button>${last}`;
  }
  const n = M.items.length, lab = small ? (n > 1 ? 'Anchors, smallest versions' : 'Anchor, smallest version') : `${M.ahead ? 'Next' : 'This'} week\'s anchor${n > 1 ? 's' : ''}`;
  const items = M.items.map(a => {
    const text = `<span class="atext">${esc(small ? a.small : a.text)}</span>`;
    const head = a.p ? `<button type="button" class="a-go" data-p="${a.p}" title="Go into ${names[a.p]}">${mark(a.p)}<span class="vh">${names[a.p]}: </span>${text}</button>` : `<p class="a-go">${text}</p>`;
    return `<li class="a-item${a.done ? ' is-done' : ''}${a.i && !a.log.length && !a.done ? ' a-one' : ''}">${head}${a.done ? `<p class="a-where">Done ${a.done}.</p>` : `${a.i && !a.log.length ? '' : `<p class="a-where">${esc(a.where)}</p>`}${M.ahead ? '' : `<button type="button" class="drop" data-i="${a.i}" aria-label="Mark done: ${esc(a.text)}">Done</button>`}`}</li>`;
  }).join('');
  return `<p class="lab">${lab}</p><ul class="alist">${items}</ul>${n < 3 ? '<button type="button" class="a-add">Add one more</button>' : ''}${stretch ? `<p class="a-stretch"><b>High tide.</b> One stretch, if you want it: ${esc(stretch)}</p>` : ''}`;
}
/** The folded strip shown above a pillar's panel. */
export function stripHTML(M, small) {
  if (M.state !== 'set') return '';
  return `<span class="lab">Anchor${M.items.length > 1 ? 's' : ''}</span>` + M.items.map(a => `<span class="s-item${a.done ? ' is-done' : ''}">${mark(a.p)}${esc(small ? a.small : a.text)}</span>`).join('');
}
