// Keyboard keys as <kbd> caps, for Mac and for Windows or Linux.
//
// A key string such as "Cmd+Shift+P" names keys joined by "+". A space starts
// the next step of a chord: "Ctrl+K Ctrl+C". Cmd, Mod and Command mean the Mac
// command key, which becomes Ctrl on Windows. Use { mac, win } to say both
// forms yourself.

import { esc } from './text.mjs';

// token (lower case) -> [Mac cap, Windows cap]
const KEYS = {
  cmd: ['⌘', 'Ctrl'],
  command: ['⌘', 'Ctrl'],
  mod: ['⌘', 'Ctrl'],
  ctrl: ['⌃', 'Ctrl'],
  control: ['⌃', 'Ctrl'],
  alt: ['⌥', 'Alt'],
  opt: ['⌥', 'Alt'],
  option: ['⌥', 'Alt'],
  shift: ['⇧', 'Shift'],
  meta: ['⌘', 'Win'],
  win: ['⌘', 'Win'],
  super: ['⌘', 'Win'],
  enter: ['↩', 'Enter'],
  return: ['↩', 'Enter'],
  tab: ['⇥', 'Tab'],
  esc: ['⎋', 'Esc'],
  escape: ['⎋', 'Esc'],
  backspace: ['⌫', 'Backspace'],
  delete: ['⌦', 'Del'],
  del: ['⌦', 'Del'],
  space: ['Space', 'Space'],
  up: ['↑', '↑'],
  down: ['↓', '↓'],
  left: ['←', '←'],
  right: ['→', '→'],
  caps: ['⇪', 'Caps'],
  pageup: ['⇞', 'PgUp'],
  pagedown: ['⇟', 'PgDn'],
  plus: ['+', '+'],
  fn: ['fn', 'Fn'],
};

/** Split "Ctrl+K Ctrl+C" into chord steps, each a list of key names. */
export function parseKeys(spec) {
  return String(spec ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((step) => step.replace(/\+\+/g, '+plus').replace(/^\+$/, 'plus').split('+').filter(Boolean));
}

function cap(token, os) {
  const known = KEYS[token.toLowerCase()];
  const label = known ? known[os === 'mac' ? 0 : 1] : token.length === 1 ? token.toUpperCase() : token;
  const wide = [...label].length > 1;
  const glyph = !wide && /[^\x20-\x7e]/.test(label);
  return `<kbd class="k${wide ? ' w' : ''}${glyph ? ' g' : ''}">${esc(label)}</kbd>`;
}

/** The caps for one platform. */
function group(spec, os) {
  const steps = parseKeys(spec).map((step) => `<span class="step">${step.map((t) => cap(t, os)).join('')}</span>`);
  return `<span class="kg ${os}" dir="ltr">${steps.join('')}</span>`;
}

/** Plain text of the caps for one platform. Used to see if Mac and Windows differ. */
function plain(spec, os) {
  return parseKeys(spec)
    .map((step) => step.map((t) => (KEYS[t.toLowerCase()] ? KEYS[t.toLowerCase()][os === 'mac' ? 0 : 1] : t.toUpperCase())).join('+'))
    .join(' ');
}

/**
 * Caps for a key spec. spec: a string, or { mac, win }.
 * platform: 'mac', 'win' or 'both'. With 'both', the Mac caps come first and
 * the Windows caps below them, unless both are the same.
 */
export function keysHtml(spec, platform = 'both') {
  const mac = typeof spec === 'object' && spec ? spec.mac ?? spec.win : spec;
  const win = typeof spec === 'object' && spec ? spec.win ?? spec.mac : spec;
  if (platform === 'mac') return `<span class="ks">${group(mac, 'mac')}</span>`;
  if (platform === 'win') return `<span class="ks">${group(win, 'win')}</span>`;
  if (plain(mac, 'mac') === plain(win, 'win')) return `<span class="ks">${group(mac, 'mac')}</span>`;
  return `<span class="ks">${group(mac, 'mac')}${group(win, 'win')}</span>`;
}

/** True when the key spec reads differently on Mac and Windows. */
export function keysDiffer(spec) {
  const mac = typeof spec === 'object' && spec ? spec.mac ?? spec.win : spec;
  const win = typeof spec === 'object' && spec ? spec.win ?? spec.mac : spec;
  return plain(mac, 'mac') !== plain(win, 'win');
}
