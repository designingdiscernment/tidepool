// A text field that grows with what is in it, with a mic: type or speak (docs/sunday-scene.md, "Text fields and
// dictation"). Built for the Sunday scene and meant to be reused by the other rituals' prompt spaces.
// Speech uses the browser's own recognition; nothing is recorded or sent anywhere else. Where the browser has no
// speech recognition the mic is hidden, and the keyboard's own dictation still works in the field.
import { MIC } from './sunday-art.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
let live = null;   // the recognition running now, if any

/** cls: 'plain' reads as text until touched (inside a card); 'big' is the anchor's line. */
export function fieldHTML(id, label, val = '', cls = '', send = null) {
  // a composer: the words on top, and a bar under them that never moves, with a line of text, the mic and an arrow that sends
  if (send) return `<div class="sd-field comp ${cls}"><textarea id="${id}" rows="1" aria-label="${esc(send.label || label)}" placeholder="${esc(label)}" spellcheck="true" enterkeyhint="send">${esc(val)}</textarea><div class="sd-bar"><span class="sd-say" aria-live="polite">${esc(send.say || '')}</span><button type="button" class="sd-mic" data-for="${id}" aria-label="Speak instead" hidden>${MIC}</button><button type="button" class="sd-send ${send.cls || ''}" aria-label="${esc(send.act || 'Leave this trace')}" title="${esc(send.act || 'Leave this trace')}">${ARROW}</button></div><p class="sd-live" aria-live="polite"></p></div>`;
  return `<div class="sd-field ${cls}"><textarea id="${id}" rows="1" aria-label="${esc(label)}" placeholder="${esc(label)}" spellcheck="true">${esc(val)}</textarea><button type="button" class="sd-mic" data-for="${id}" aria-label="Speak instead" hidden>${MIC}</button><p class="sd-live" aria-live="polite"></p></div>`;
}
const ARROW = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="a" d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/><path class="c" d="M6 12.8l4 4L18 8.2"/></svg>';
const ready = t => { const f = t.closest('.comp'); if (f) f.classList.toggle('ready', !!t.value.trim()); };
export const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
/** Stop any dictation (on Next, on closing). */
export function stopSpeaking() { if (live) { try { live.stop(); } catch (_) { } live = null; } }

/** Wire every field under root. onDone(textarea) runs when Enter finishes a field. */
export function wireFields(root, onDone) {
  root.querySelectorAll('.sd-field textarea').forEach(t => {
    if (t._w) return; t._w = 1; grow(t); requestAnimationFrame(() => grow(t)); document.fonts && document.fonts.ready.then(() => grow(t));
    ready(t); t.addEventListener('input', () => { grow(t); ready(t); });
    t.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); t.blur(); onDone && onDone(t); } });   // Enter finishes; Shift+Enter adds a line
  });
  root.querySelectorAll('.sd-mic').forEach(b => {
    if (b._w) return; b._w = 1;
    const f = b.closest('.sd-field'), t = f.querySelector('textarea'), note = f.querySelector('.sd-live');
    if (!SR()) return; b.hidden = false;
    const stop = () => { if (live === b._sr) live = null; f.classList.remove('on'); b.classList.remove('on'); b.setAttribute('aria-label', 'Speak instead'); note.textContent = ''; t.value = t.value.trim(); grow(t); t.dispatchEvent(new Event('input', { bubbles: true })); };
    b.onclick = () => {
      if (f.classList.contains('on')) { try { b._sr && b._sr.stop(); } catch (_) { } stop(); return; }
      stopSpeaking();
      let fin = t.value.trim() ? t.value.trim() + ' ' : '';
      // what is final goes in as plain text; what is still being heard shows after it, and the field grows to hold all of it
      const show = part => { t.value = fin + part; grow(t); ready(t); t.scrollTop = t.scrollHeight; };
      let r; try { r = b._sr = new (SR())(); r.interimResults = true; r.continuous = true; r.lang = 'en-US'; } catch (_) { b.hidden = true; return; }
      r.onresult = e => { let p = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) fin += x[0].transcript.trim() + ' '; else p += x[0].transcript; } show(p); };
      r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { b.hidden = true; t.focus(); } };   // refused: the keyboard's own mic still works
      r.onend = stop;
      try { r.start(); } catch (_) { stop(); return; }
      live = r; f.classList.add('on'); b.classList.add('on'); b.setAttribute('aria-label', 'Stop'); note.textContent = 'Listening. Tap the mic when you’re done.';
    };
  });
}
