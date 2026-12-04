// Prove the print layout: render every example in every theme on its own paper,
// and on the other of A4 and US Letter, print each to PDF in Chromium, and require
//   - exactly one PDF page per side of the sheet,
//   - data-fit="ok": the text fits without overflow,
//   - body text no smaller than the paper's readable floor,
//   - columns of similar height (the balancing worked).
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderSheet } from '../skills/cheatsheet-md/scripts/lib/render.mjs';
import { validate } from '../skills/cheatsheet-md/scripts/lib/validate.mjs';
import { PAPERS } from '../skills/cheatsheet-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/cheatsheet-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// The shortest column must hold at least this share of the tallest column's content.
const MIN_BALANCE = 0.4;
// No body text may print below this size (pt), on any paper or theme.
const MIN_BODY_PT = 7;
const OTHER = { a4: 'letter', letter: 'a4' };

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const papers = [doc.paper, ...(OTHER[doc.paper] ? [OTHER[doc.paper]] : [])];
  const expected = doc.sides || 1;
  for (const paper of papers) {
    for (const theme of THEME_IDS) {
      const name = `${path.basename(file, '.json')}-${theme}-${paper}`;
      const html = path.join(outDir, `${name}.html`);
      writeFileSync(html, renderSheet(doc, { theme, paper }));
      await openCard(page, html);
      await page.emulateMedia({ media: 'print' });
      const info = await page.evaluate(() => {
        const sheets = [...document.querySelectorAll('.sheet')];
        let balance = 1;
        for (const s of sheets) {
          const used = [...s.querySelectorAll('.sh-col')]
            .filter((c) => c.firstElementChild)
            .map((c) => c.lastElementChild.getBoundingClientRect().bottom - c.firstElementChild.getBoundingClientRect().top);
          if (used.length > 1) balance = Math.min(balance, Math.min(...used) / Math.max(...used));
        }
        return { fit: document.documentElement.dataset.fit, size: Number(sheets[0]?.dataset.size || 0), balance };
      });
      const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
      await page.emulateMedia({ media: 'screen' });
      const pages = countPdfPages(pdf);
      const floor = PAPERS[paper].floor;
      const ok = pages === expected && info.fit === 'ok' && info.size >= Math.max(floor, MIN_BODY_PT) - 0.05 && info.balance >= MIN_BALANCE;
      total++;
      if (!ok) failures++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages}/${expected} page${expected === 1 ? '' : 's'}, fit=${info.fit}, text ${info.size} pt (min ${Math.max(floor, MIN_BODY_PT)}), balance ${info.balance.toFixed(2)}`);
    }
  }
}
// The other way round: a sheet that cannot fit must say so, never print quietly clipped.
{
  const items = Array.from({ length: 30 }, (_, i) => ({ term: `row ${i}`, text: 'A long description that takes a few words to say.' }));
  const crowded = { title: 'Too much', sections: Array.from({ length: 8 }, (_, i) => ({ title: `Section ${i + 1}`, items })) };
  const html = path.join(outDir, 'too-much.html');
  writeFileSync(html, renderSheet(crowded, { paper: 'pocket' }));
  await openCard(page, html);
  const report = await page.evaluate(() => ({
    fit: document.documentElement.dataset.fit,
    shown: !document.querySelector('.fit-report').hidden,
    text: document.querySelector('.fit-report').textContent,
  }));
  const ok = report.fit === 'overflow' && report.shown && /does not fit/.test(report.text);
  total++;
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} too-much-pocket: fit=${report.fit}, warning shown=${report.shown}`);
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print on the right number of pages at a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
