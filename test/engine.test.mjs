// Engine tests: validation, keys, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, SECTION_LIMITS, ITEM_LIMITS, TABLE_LIMITS, REQUIRED, MAX_SECTIONS, MAX_ITEMS } from '../skills/cheatsheet-md/scripts/lib/validate.mjs';
import { renderSheet, renderPreview } from '../skills/cheatsheet-md/scripts/lib/render.mjs';
import { esc, inline, textDir, langDir } from '../skills/cheatsheet-md/scripts/lib/text.mjs';
import { keysHtml, keysDiffer, parseKeys } from '../skills/cheatsheet-md/scripts/lib/keys.mjs';
import { PAPERS, PAPER_IDS, MIN_BODY_PT, ORIENTATIONS, pageSize, defaultColumns } from '../skills/cheatsheet-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS, PREVIEW_THEMES } from '../skills/cheatsheet-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = { title: 'Pocket git', sections: [{ title: 'Save', items: [{ term: 'git add', text: 'Stage files' }] }] };
const two = { ...base, sections: [base.sections[0], { title: 'Share', items: [{ term: 'git push', text: 'Publish' }] }] };

test('there are at least five examples, and every one is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('the examples use every theme, every paper and both orientations somewhere', () => {
  const docs = examples.map(load);
  assert.deepEqual([...new Set(docs.map((d) => d.theme))].sort(), [...THEME_IDS].sort());
  assert.ok(docs.some((d) => d.paper === 'pocket'));
  assert.ok(docs.some((d) => d.paper === 'letter'));
  assert.ok(docs.some((d) => d.orientation === 'landscape'));
  assert.ok(docs.some((d) => d.sides > 1));
});

test('validate: required fields, unknown fields, enums, numbers', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(validate({ sections: base.sections }).errors.join(), /"title" is required/);
  assert.match(validate({ title: 'x' }).errors.join(), /"sections" is required/);
  assert.match(validate({ title: 'x', sections: [] }).errors.join(), /"sections" is required/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, title: 'x'.repeat(81) }).errors.join(), /81 characters; the limit is 80/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...base, orientation: 'tilted' }).errors.join(), /"orientation"/);
  assert.match(validate({ ...base, platform: 'linux' }).errors.join(), /"platform"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, columns: 5 }).errors.join(), /"columns" must be a whole number from 2 to 4/);
  assert.match(validate({ ...base, columns: 2.5 }).errors.join(), /"columns"/);
  assert.match(validate({ ...base, sides: 5 }).errors.join(), /"sides" must be 1, 2, 3 or 4/);
  assert.match(validate({ ...two, sides: 3 }).errors.join(), /"sides": 3 needs at least 3 sections/);
  assert.deepEqual(validate({ ...two, sides: 2 }).errors, []);
  assert.match(validate({ ...base, sides: 2 }).errors.join(), /at least two sections/);
  assert.deepEqual(validate({ ...two, sides: 2 }).errors, []);
  assert.match(validate({ ...base, footer: 5 }).errors.join(), /"footer" must be text/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
});

test('validate: sections and items', () => {
  const item = (i) => validate({ ...base, sections: [{ title: 'S', items: [i] }] }).errors.join('\n');
  assert.match(validate({ ...base, sections: [{ items: [{ text: 'x' }] }] }).errors.join(), /section 1: "title" must be non-empty text/);
  assert.match(validate({ ...base, sections: [{ title: 'S', items: [] }] }).errors.join(), /"items" must be a list/);
  assert.match(validate({ ...base, sections: ['x'] }).errors.join(), /section 1: must be an object/);
  assert.match(validate({ ...base, sections: [{ title: 'S', items: [{ text: 'x' }], extra: 1 }] }).errors.join(), /unknown field "extra"/);
  assert.match(item('x'), /must be an object/);
  assert.match(item({}), /needs one of keys, term, code, table, tip, warning, or plain text/);
  assert.match(item({ keys: 'Cmd+K' }), /a "keys" row needs "text"/);
  assert.match(item({ term: 'git', text: 'x', keys: 'K' }), /use one of keys, term, not several/);
  assert.match(item({ term: 'git', text: 'x', colour: 1 }), /unknown field "colour"/);
  assert.match(item({ tip: 'x', text: 'y' }), /"tip" does not take "text"/);
  assert.match(item({ text: 'x', label: 'L' }), /"label" only goes with tip or warning/);
  assert.match(item({ text: 'x', caption: 'L' }), /"caption" only goes with table/);
  assert.match(item({ keys: { shift: 'x' }, text: 'x' }), /unknown field "shift"/);
  assert.match(item({ keys: {}, text: 'x' }), /needs "mac", "win" or both/);
  assert.match(item({ keys: 5, text: 'x' }), /"keys" must be text/);
  assert.match(item({ table: { rows: [] } }), /table "rows" must be a list/);
  assert.match(item({ table: { head: ['a'], rows: [['1', '2']] } }), /more cells than the head/);
  assert.match(item({ table: { rows: [['1'], 'x'] } }), /table row 2 must be a list/);
  assert.match(item({ table: { rows: [['1', '2', '3', '4', '5', '6', '7']] } }), /7 columns; the limit is 6/);
  assert.match(item({ table: { rows: [[5]] } }), /must be text/);
  assert.deepEqual(item({ code: 'ls', text: 'List' }), '');
  assert.deepEqual(item({ table: { head: ['a'], rows: [['1']] }, caption: 'c' }), '');
  assert.deepEqual(item({ warning: 'Hot', label: 'Caution' }), '');
  assert.deepEqual(item({ keys: { mac: 'Cmd+K' }, text: 'x' }), '');
});

test('validate: limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base, kicker: '🌱'.repeat(40) }).errors, []);
  assert.equal(validate({ ...base, kicker: '🌱'.repeat(41) }).errors.length, 1);
});

test('validate: too many rows warns', () => {
  const items = Array.from({ length: 30 }, () => ({ term: 'a', text: 'b' }));
  const sections = Array.from({ length: 5 }, () => ({ title: 'S', items }));
  assert.equal(validate({ title: 'T', sections }).warnings.length, 1);
  assert.equal(validate({ title: 'T', sections, sides: 2 }).warnings.length, 0);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/cheatsheet-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/cheatsheet-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/cheatsheet-md.schema.json to skills/cheatsheet-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.properties.orientation.enum, ORIENTATIONS);
  assert.deepEqual(schema.properties.platform.enum, ['both', 'mac', 'win']);
  assert.deepEqual(schema.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
  assert.equal(schema.properties.sections.maxItems, MAX_SECTIONS);
  for (const [k, max] of Object.entries(SECTION_LIMITS)) assert.equal(schema.$defs.section.properties[k].maxLength, max, `section ${k}`);
  assert.equal(schema.$defs.section.properties.items.maxItems, MAX_ITEMS);
  const variants = schema.$defs.item.oneOf;
  const field = (name) => variants.map((v) => v.properties[name]).find(Boolean);
  for (const k of ['term', 'code', 'text', 'tip', 'warning', 'label', 'caption']) assert.equal(field(k).maxLength, ITEM_LIMITS[k], k);
  assert.equal(schema.$defs.keys.oneOf[0].maxLength, ITEM_LIMITS.keys);
  const table = field('table').properties;
  assert.equal(table.head.maxItems, TABLE_LIMITS.columns);
  assert.equal(table.rows.maxItems, TABLE_LIMITS.rows);
  assert.equal(table.rows.items.items.maxLength, TABLE_LIMITS.cell);
});

test('keys: chords, Mac and Windows caps', () => {
  assert.deepEqual(parseKeys('Ctrl+K Ctrl+C'), [['Ctrl', 'K'], ['Ctrl', 'C']]);
  assert.deepEqual(parseKeys('Cmd++'), [['Cmd', 'plus']]);
  assert.deepEqual(parseKeys('+'), [['plus']]);
  const both = keysHtml('Cmd+Shift+P');
  assert.match(both, /<span class="kg mac" dir="ltr">.*⌘.*⇧.*P/);
  assert.match(both, /<span class="kg win" dir="ltr">.*Ctrl.*Shift.*P/);
  assert.match(keysHtml('Cmd+Shift+P', 'mac'), /⌘/);
  assert.doesNotMatch(keysHtml('Cmd+Shift+P', 'mac'), /Ctrl/);
  assert.doesNotMatch(keysHtml('Cmd+Shift+P', 'win'), /⌘/);
  assert.equal((keysHtml('Esc').match(/class="kg /g) || []).length, 2, 'Esc is a glyph on Mac, a word on Windows');
  assert.equal((keysHtml('F5').match(/class="kg /g) || []).length, 1, 'F5 is the same on both');
  assert.match(keysHtml({ mac: 'Cmd+Left', win: 'Home' }), /Home/);
  assert.match(keysHtml({ win: 'Home' }, 'mac'), /Home/);
  assert.equal(keysDiffer('F5'), false);
  assert.equal(keysDiffer('Cmd+K'), true);
  assert.equal(keysDiffer({ mac: 'A', win: 'A' }), false);
  assert.match(keysHtml('Mod+Up'), /↑/);
  assert.match(keysHtml('<b>'), /&lt;B&gt;|&lt;b&gt;/);
});

test('inline: code and bold, after escaping', () => {
  assert.equal(inline('Use `git add` **now**'), 'Use <code>git add</code> <strong>now</strong>');
  assert.equal(inline('`<b>`'), '<code>&lt;b&gt;</code>');
  assert.equal(inline('a < b & c'), 'a &lt; b &amp; c');
  assert.equal(inline('one `open'), 'one `open');
});

test('papers: sizes, orientation and default columns', () => {
  assert.deepEqual(pageSize('a4'), { w: 210, h: 297 });
  assert.deepEqual(pageSize('a4', 'landscape'), { w: 297, h: 210 });
  assert.deepEqual(pageSize('pocket', 'landscape'), { w: 152.4, h: 101.6 });
  assert.equal(defaultColumns('a4'), 3);
  assert.equal(defaultColumns('a4', 'landscape'), 4);
  assert.equal(defaultColumns('pocket'), 2);
  for (const p of Object.values(PAPERS)) assert.ok(p.floor < p.pt && p.floor >= 7, 'no body text prints below 7 pt');
  assert.equal(MIN_BODY_PT, 7);
  for (const t of Object.values(THEMES)) for (const p of Object.values(PAPERS)) assert.ok(p.pt * t.tf >= 6.9, `${t.id} starts near or above 7 pt`);
});

test('render: one sheet, the right page size, theme CSS, fit script', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      for (const orientation of ORIENTATIONS) {
        const html = renderSheet(base, { theme, paper, orientation });
        const { w, h } = pageSize(paper, orientation);
        assert.match(html, new RegExp(`@page\\{size:${w}mm ${h}mm;margin:0\\}`));
        assert.equal((html.match(/<article class="sheet /g) || []).length, 1);
        assert.match(html, new RegExp(`theme-${theme}`));
        assert.match(html, /data-fit="pending"/);
        assert.match(html, /<title>Pocket git<\/title>/);
        assert.match(html, new RegExp(`data-cols="${defaultColumns(paper, orientation)}"`));
      }
    }
  }
});

test('render: options override the document; unknown values throw', () => {
  assert.match(renderSheet({ ...base, theme: 'terminal' }), /theme-terminal/);
  assert.match(renderSheet({ ...base, theme: 'terminal' }, { theme: 'pastel' }), /class="sheet theme-pastel"/);
  assert.match(renderSheet({ ...base, columns: 2 }), /data-cols="2"/);
  assert.match(renderSheet({ ...base, columns: 2 }, { columns: 4 }), /data-cols="4"/);
  assert.match(renderSheet({ ...base, paper: 'pocket' }, { paper: 'letter' }), /@page\{size:215.9mm 279.4mm/);
  assert.throws(() => renderSheet(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderSheet(base, { paper: 'a3' }), /unknown paper/);
  assert.throws(() => renderSheet(base, { orientation: 'tilted' }), /unknown orientation/);
  assert.throws(() => renderSheet(base, { platform: 'linux' }), /unknown platform/);
  assert.doesNotMatch(renderSheet(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderSheet(base), /fonts\.googleapis/);
});

test('render: every kind of row', () => {
  const doc = {
    title: 'All rows',
    subtitle: 'Sub',
    kicker: 'Kick',
    footer: 'Foot',
    sections: [
      {
        title: 'One',
        intro: 'Intro line',
        items: [
          { keys: 'Cmd+K', text: 'Open `x`' },
          { term: 'git add', text: 'Stage' },
          { term: 'git log --oneline --graph', text: 'Long term' },
          { code: 'a\nb', text: 'Caption' },
          { table: { head: ['A', 'B'], rows: [['1', '2']] }, caption: 'Cap' },
          { tip: 'Do this' },
          { warning: 'Not that', label: 'Careful' },
          { text: 'Plain **words**' },
        ],
      },
    ],
  };
  const html = renderSheet(doc);
  for (const re of [/class="row kr"/, /class="term nw"/, /class="row stack"/, /class="row codeblk"/, /<table><caption/, /class="row note tip"/, />Careful</, /class="row para"/, /<code>x<\/code>/, /<strong>words<\/strong>/, /class="sh-legend"/, /class="sh-foot"/, /<p class="sh-sub"/]) {
    assert.match(html, re);
  }
  assert.doesNotMatch(renderSheet({ ...doc, platform: 'mac' }), /class="sh-legend"/);
  assert.doesNotMatch(renderSheet({ ...doc, sections: [{ title: 'S', items: [{ keys: 'F5', text: 'x' }] }] }), /class="sh-legend"/);
});

test('render: three or four sides split the sections into balanced runs', () => {
  const sec = (n, rows) => ({ title: `S${n}`, items: Array.from({ length: rows }, (_, i) => ({ term: `t${i}`, text: 'a short line of text' })) });
  const doc = { title: 'T', sections: [sec(1, 6), sec(2, 6), sec(3, 6), sec(4, 6), sec(5, 6), sec(6, 6)] };
  const three = renderSheet({ ...doc, sides: 3 });
  assert.equal((three.match(/<article class="sheet /g) || []).length, 3);
  assert.match(three, /<span class="pg">3 \/ 3<\/span>/);
  assert.equal((three.match(/<section class="sec"/g) || []).length, 6, 'every section lands on a side');
  for (const side of three.split('<article ').slice(1)) assert.equal((side.match(/<section class="sec"/g) || []).length, 2, 'equal sections, equal sides');
  assert.equal((renderSheet(doc, { sides: 4 }).match(/<article/g) || []).length, 4);
});

test('render: two sides make two sheets, each with sections', () => {
  const html = renderSheet({ ...two, sides: 2, footer: 'Foot' });
  assert.equal((html.match(/<article class="sheet /g) || []).length, 2);
  assert.equal((html.match(/data-side="/g) || []).length, 2);
  assert.match(html, /<span class="pg">1 \/ 2<\/span>/);
  assert.match(html, /<span class="pg">2 \/ 2<\/span>/);
  assert.equal((html.match(/<section class="sec"/g) || []).length, 2);
  assert.match(html, /sh-head compact/);
  assert.equal((renderSheet(two, { sides: 2 }).match(/<article/g) || []).length, 2);
  assert.equal((renderSheet({ ...two, sides: 2 }, { sides: 1 }).match(/<article/g) || []).length, 1, 'an option beats the document');
});

test('render: sections are numbered and coloured in order', () => {
  const html = renderSheet({ ...two, sections: [...two.sections, ...two.sections, ...two.sections, ...two.sections, ...two.sections, ...two.sections, ...two.sections] });
  assert.match(html, /data-c="0"/);
  assert.match(html, /data-c="5"/);
  assert.match(html, /<span class="sec-no">07<\/span>/);
});

test('preview: one figure per theme, with labels', () => {
  const html = renderPreview(base);
  assert.equal((html.match(/<figure class="pv">/g) || []).length, PREVIEW_THEMES.length);
  for (const id of PREVIEW_THEMES) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base, { themes: ['blueprint'] }).match(/<figure/g) || []).length, 1);
  assert.equal((renderPreview(base, { themes: THEME_IDS }).match(/<figure/g) || []).length, THEME_IDS.length);
  assert.equal((renderPreview({ ...two, sides: 2 }, { themes: ['pastel'] }).match(/<article/g) || []).length, 2);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = {
    title: 'اختصارات المحرر',
    subtitle: 'بطاقة مرجعية',
    lang: 'ar',
    sections: [{ title: 'التنقل', items: [{ keys: 'Mod+F', text: 'ابحث في الملف' }, { term: 'نسخ', text: 'انسخ السطر' }, { tip: 'جرّب بنفسك' }] }],
  };
  assert.deepEqual(validate(doc).errors, []);
  const html = renderSheet(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="sh-title" dir="auto">اختصارات المحرر<\/h1>/);
  assert.match(html, /<span class="sec-name" dir="auto">التنقل<\/span>/);
  assert.match(html, /<span class="kg mac" dir="ltr">/, 'key caps stay left to right');
  const ru = renderSheet({ title: 'Горячие клавиши', sections: [{ title: 'Правка', items: [{ term: 'копировать', text: 'Скопировать строку' }] }] });
  assert.match(ru, /Горячие клавиши/);
  const jp = renderSheet({ title: 'ショートカット', sections: [{ title: '移動', items: [{ text: '行の先頭へ移動します。' }] }] });
  assert.match(jp, /ショートカット/);
  assert.match(jp, /<html lang="en" dir="ltr"/);
  const accents = renderSheet({ title: 'Verbos', sections: [{ title: 'Pretérito', items: [{ term: 'comió', text: 'ella comió' }] }] });
  assert.match(accents, /comió/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length > 0);
    assert.ok(typeof t.tf === 'number' && t.tf >= 0.85 && t.tf <= 1.2, `${id}.tf`);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});
