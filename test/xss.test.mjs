// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSheet, renderPreview } from '../skills/cheatsheet-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/cheatsheet-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/cheatsheet-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '`<b onmouseover=alert(1)>x</b>` **<b>y</b>**',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A document with the attack in the one place named by `field`. */
const FIELDS = {
  title: (a) => ({ title: a }),
  subtitle: (a) => ({ subtitle: a }),
  kicker: (a) => ({ kicker: a }),
  footer: (a) => ({ footer: a }),
  'section title': (a) => ({ sections: [{ title: a, items: [{ text: 'x' }] }] }),
  'section intro': (a) => ({ sections: [{ title: 'S', intro: a, items: [{ text: 'x' }] }] }),
  keys: (a) => ({ sections: [{ title: 'S', items: [{ keys: a, text: 'x' }] }] }),
  'keys mac': (a) => ({ sections: [{ title: 'S', items: [{ keys: { mac: a, win: a }, text: 'x' }] }] }),
  term: (a) => ({ sections: [{ title: 'S', items: [{ term: a, text: 'x' }] }] }),
  'row text': (a) => ({ sections: [{ title: 'S', items: [{ term: 't', text: a }] }] }),
  code: (a) => ({ sections: [{ title: 'S', items: [{ code: a, text: a }] }] }),
  'table head': (a) => ({ sections: [{ title: 'S', items: [{ table: { head: [a], rows: [['x']] }, caption: a }] }] }),
  'table cell': (a) => ({ sections: [{ title: 'S', items: [{ table: { rows: [[a, a]] } }] }] }),
  tip: (a) => ({ sections: [{ title: 'S', items: [{ tip: a, label: a }] }] }),
  warning: (a) => ({ sections: [{ title: 'S', items: [{ warning: a, label: a }] }] }),
  'plain text': (a) => ({ sections: [{ title: 'S', items: [{ text: a }] }] }),
};
const doc = (patch) => ({ title: 'T', sections: [{ title: 'S', items: [{ text: 'x' }] }], ...patch });

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  // The fit script holds comparisons such as "s<i"; look at the markup around it.
  const markup = html.replace(/<script>[\s\S]*?<\/script>/, '');
  assert.doesNotMatch(markup, /<(img|svg|iframe|b|i|a|object|embed|form|input)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(markup, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
  assert.equal((html.match(/<\/style>/gi) || []).length, 1, `${label}: one style block`);
  assert.equal((html.match(/<\/title>/gi) || []).length, 1, `${label}: one title`);
}

test('attack strings in every field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const [field, make] of Object.entries(FIELDS)) {
      for (const theme of THEME_IDS) {
        for (const paper of PAPER_IDS) assertSafe(renderSheet(doc(make(attack)), { theme, paper }), `${field}/${theme}/${paper}: ${attack}`);
      }
    }
  }
});

test('attack strings survive as visible text', () => {
  const html = renderSheet(doc({ title: ATTACKS[0], sections: [{ title: ATTACKS[1], items: [{ term: ATTACKS[2], text: ATTACKS[3] }] }] }));
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderSheet(doc({ lang: 'en" onload="alert(1)' }));
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview and two-sided sheets escape too', () => {
  const sections = [
    { title: ATTACKS[0], items: [{ keys: ATTACKS[1], text: ATTACKS[2] }] },
    { title: ATTACKS[3], items: [{ tip: ATTACKS[4] }, { code: ATTACKS[5] }] },
  ];
  assertSafe(renderPreview({ title: ATTACKS[0], kicker: ATTACKS[2], footer: ATTACKS[3], sections }, { themes: THEME_IDS }), 'preview');
  assertSafe(renderSheet({ title: ATTACKS[0], footer: ATTACKS[1], sections, sides: 2 }), 'two sides');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', '`', '**', '+', 'script', 'onerror', ' ', '\n', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 250;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const d = {
      title: text(10),
      subtitle: text(10),
      kicker: text(5),
      footer: text(8),
      sides: i % 3 === 0 ? 2 : 1,
      sections: [
        { title: text(6), intro: text(10), items: [{ keys: text(8), text: text(20) }, { term: text(8), text: text(20) }, { code: text(20), text: text(8) }] },
        { title: text(6), items: [{ table: { head: [text(4)], rows: [[text(6)], [text(6)]] }, caption: text(5) }, { tip: text(20), label: text(3) }, { warning: text(20) }, { text: text(20) }] },
      ],
    };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderSheet(d, { theme, paper: PAPER_IDS[i % PAPER_IDS.length] }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(d)})`;
      throw e;
    }
  }
});
