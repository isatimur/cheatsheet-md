// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/cheatsheet-md/scripts/cheatsheet-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'cheatsheet-md.mjs');
const ENGINE = path.join(root, 'skills', 'cheatsheet-md', 'scripts', 'cheatsheet-md.mjs');
const example = path.join(root, 'examples', 'git-basics.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cheatsheet-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const minimal = { title: 'T', sections: [{ title: 'S', items: [{ text: 'B' }] }] };

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.match(r.stdout, /--orientation/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { title: '', theme: 'neon', extra: 1, sections: [{ title: 'S', items: [{}] }] })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /4 problems/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(minimal))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render writes the HTML file; theme, paper, orientation, columns and sides apply', () => {
  const out = path.join(tmp, 'out', 'sheet.html');
  const r = run(['render', example, '--theme', 'pastel', '--paper', 'letter', '--orientation', 'portrait', '--columns', '2', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme pastel, paper US Letter, portrait/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="sheet theme-pastel"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  assert.match(html, /data-cols="2"/);
  const sides = path.join(tmp, 'sides.html');
  assert.equal(run(['render', example, '--sides', '2', '--out', sides]).status, 0);
  assert.equal((fs.readFileSync(sides, 'utf8').match(/<article/g) || []).length, 2);
  const mac = path.join(tmp, 'mac.html');
  assert.equal(run(['render', write('keys.json', { title: 'K', sections: [{ title: 'S', items: [{ keys: 'Cmd+K', text: 'x' }] }] }), '--platform', 'mac', '--out', mac]).status, 0);
  assert.doesNotMatch(fs.readFileSync(mac, 'utf8'), /Ctrl/);
});

test('render defaults the output next to the input file', () => {
  const input = write('note.json', minimal);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders the chosen themes, or three by default, or all', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'terminal,blueprint', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
  assert.equal(run(['preview', example, '--out', out]).status, 0);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
  assert.match(run(['preview', example, '--themes', 'all', '--out', out]).stdout, /5 theme previews/);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 5);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--orientation', 'tilted']).status, 2);
  assert.equal(run(['render', example, '--columns', '9']).status, 2);
  assert.equal(run(['render', example, '--sides', '5']).status, 2);
  assert.equal(run(['render', example, '--platform', 'linux']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
