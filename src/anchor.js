// The anchor card: the week's priorities, in deep green glass (paper is kept for what sits on the pool: labels and float tags),
// in a fixed place under the title zone. Each row is a tile with the Sunday scene's check.
// Before the Sunday refresh it invites her in, with last week's anchors faintly beneath.
// After it, each priority names its pillar with that creature's mark, says where it stands in words, and can be marked done.
// In pillar focus it folds to a slim strip (stripHTML).
import { mark } from './marks.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** M: store.anchors(date). small: Small day, so each anchor shows its smallest version. stretch: one optional idea at high tide. */
export function anchorHTML(M, { small, stretch, names, sunday, ritual = 'Check in' }) {
  // the pinned row, as in the pillar panel and the rituals: the quiet action on the left, the one main button on the right
  const rit = cls => `<button type="button" class="a-rit ${cls}">${esc(ritual)}</button>`;
  if (M.state === 'invite') {
    const last = M.last.length ? `<p class="lab a-lastlab">Last week</p><ul class="alast">${M.last.map(a => `<li>${mark(a.p)}<span>${esc(a.text)}</span><em>${a.done ? 'Done' : 'Carried over'}</em></li>`).join('')}</ul>` : '';
    return `<p class="lab">${sunday ? 'Sunday' : 'This week'}</p>${last}<div class="a-acts"><button type="button" class="a-rit quiet" data-r="check">Check in</button><button type="button" class="a-set">Drop the anchor</button></div>`;
  }
  const n = M.items.length, lab = small ? (n > 1 ? 'Anchors, smallest versions' : 'Anchor, smallest version') : `${M.ahead ? 'Next' : 'This'} week\'s anchor${n > 1 ? 's' : ''}`;
  const items = M.items.map(a => {
    const where = a.done ? `Done ${a.done}.` : a.i && !a.log.length ? '' : a.where;
    const text = `<span class="a-tx"><span class="atext">${esc(small ? a.small : a.text)}</span>${where ? `<span class="a-where">${esc(where)}</span>` : ''}</span>`;
    const head = a.p ? `<button type="button" class="a-go" data-p="${a.p}" title="Go into ${names[a.p]}">${mark(a.p)}<span class="vh">${names[a.p]}: </span>${text}</button>` : `<p class="a-go">${text}</p>`;
    // the check is the Sunday scene's: a ring in the creature's color that fills when it's done
    const check = a.done ? '<span class="a-ck" role="img" aria-label="Done"><i></i></span>' : M.ahead ? '' : `<button type="button" class="drop a-ck" data-i="${a.i}" aria-label="Mark done: ${esc(a.text)}"><i></i></button>`;
    return `<li class="a-item${a.done ? ' is-done' : ''}" ${a.p ? `data-p="${a.p}"` : ''} data-ix="${a.i}">${head}${check}</li>`;
  }).join('');
  return `<p class="lab">${lab}</p><ul class="alist">${items}</ul>${stretch ? `<p class="a-stretch"><b>High tide.</b> One stretch, if you want it: ${esc(stretch)}</p>` : ''}<div class="a-acts">${n < 3 ? '<button type="button" class="a-add">Add one more</button>' : ''}${rit('main')}</div>`;
}
/** The folded strip shown above a pillar's panel. */
export function stripHTML(M, small) {
  if (M.state !== 'set') return '';
  return `<span class="lab">Anchor${M.items.length > 1 ? 's' : ''}</span>` + M.items.map(a => `<span class="s-item${a.done ? ' is-done' : ''}">${mark(a.p)}${esc(small ? a.small : a.text)}</span>`).join('');
}
