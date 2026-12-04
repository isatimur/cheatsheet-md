#!/usr/bin/env node
// cheatsheet-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderSheet, renderPreview } from './lib/render.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER, ORIENTATIONS } from './lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `cheatsheet-md ${VERSION}: a short JSON file to a dense one-page cheat sheet

Usage:
  cheatsheet-md validate <sheet.json>
  cheatsheet-md render   <sheet.json> [options] [--out sheet.html]
  cheatsheet-md preview  <sheet.json> [--themes a,b,c|all] [options] [--out previews.html]
  cheatsheet-md pdf      <sheet.html> [--out sheet.pdf]     (needs Playwright)
  cheatsheet-md themes [--json]
  cheatsheet-md help | --version

Options (they override the JSON file):
  --theme <id>          ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
  --paper <id>          ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER})
  --orientation <o>     ${ORIENTATIONS.join(' or ')}
  --columns <2-4>       Columns of sections. Default: 3 portrait, 4 landscape (pocket: 2 and 3).
  --sides <1-4>         One page, a front and a back, or up to four pages.
  --platform <p>        mac, win or both. Which keyboard caps to draw.
  --no-webfonts         Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or a failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function readDoc(file) {
  if (!file) throw new UsageError('Missing the sheet JSON file.');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Validate and print warnings; throw with every error listed. */
function checked(file) {
  const doc = readDoc(file);
  const { errors, warnings } = validate(doc);
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return doc;
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: sheet.json -> sheet.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.json$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

/** Options shared by render and preview. */
function layoutOptions(args) {
  const columns = args.columns === undefined ? undefined : Number(args.columns);
  if (columns !== undefined && !(Number.isInteger(columns) && columns >= 2 && columns <= 4)) throw new UsageError('--columns needs a whole number from 2 to 4');
  const sides = args.sides === undefined ? undefined : Number(args.sides);
  if (sides !== undefined && ![1, 2, 3, 4].includes(sides)) throw new UsageError('--sides needs 1, 2, 3 or 4');
  return {
    paper: option(args.paper, PAPER_IDS, 'paper'),
    orientation: option(args.orientation, ORIENTATIONS, 'orientation'),
    platform: option(args.platform, ['both', 'mac', 'win'], 'platform'),
    columns,
    sides,
  };
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      checked(file);
      process.stdout.write(`ok: ${file} is valid\n`);
      return;
    }
    case 'render': {
      const doc = checked(file);
      const opts = layoutOptions(args);
      const theme = option(args.theme, THEME_IDS, 'theme') || doc.theme || DEFAULT_THEME;
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '.html');
      write(out, renderSheet(doc, { ...opts, theme, webfonts }));
      const paper = PAPERS[opts.paper || doc.paper || DEFAULT_PAPER].label;
      process.stdout.write(`wrote ${out}: theme ${theme}, paper ${paper}, ${opts.orientation || doc.orientation || 'portrait'}\n`);
      return;
    }
    case 'preview': {
      const doc = checked(file);
      const opts = layoutOptions(args);
      let themes;
      if (typeof args.themes === 'string') {
        themes = args.themes === 'all' ? THEME_IDS : args.themes.split(',').map((s) => s.trim()).filter(Boolean);
        for (const t of themes) option(t, THEME_IDS, 'themes');
      }
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { ...opts, themes, webfonts }));
      const shown = themes || ['textbook', 'terminal', 'pastel'];
      process.stdout.write(`wrote ${out}: ${shown.length} theme preview${shown.length === 1 ? '' : 's'} (${shown.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages, fit, size } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}, body text ${size} pt\n`);
      if (fit !== 'ok') {
        throw new Error(`the text does not fit at its smallest readable size (${size} pt). Cut some rows, add a column, add a side (--sides 2 to 4), or pick a larger paper.`);
      }
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(11)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
