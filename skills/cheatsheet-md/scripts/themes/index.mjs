// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import terminal from './terminal.mjs';
import textbook from './textbook.mjs';
import blueprint from './blueprint.mjs';
import pastel from './pastel.mjs';
import printsaver from './printsaver.mjs';

export const THEMES = Object.fromEntries([terminal, textbook, blueprint, pastel, printsaver].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'textbook';
// The three themes `preview` shows by default: light, dark and playful.
export const PREVIEW_THEMES = ['textbook', 'terminal', 'pastel'];
