// Validate a cheat sheet document. Zero dependencies: this mirrors
// schema/cheatsheet-md.schema.json, and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS, ORIENTATIONS } from './papers.mjs';
import { charCount } from './text.mjs';

export const LIMITS = { title: 80, subtitle: 140, kicker: 40, footer: 160 };
export const SECTION_LIMITS = { title: 60, intro: 200 };
export const ITEM_LIMITS = { keys: 60, term: 80, code: 400, text: 240, tip: 300, warning: 300, label: 20, caption: 100 };
export const TABLE_LIMITS = { columns: 6, rows: 12, cell: 60 };
export const MAX_SECTIONS = 24;
export const MAX_ITEMS = 30;
export const REQUIRED = ['title', 'sections'];
export const PLATFORMS = ['both', 'mac', 'win'];

const FIELDS = ['$schema', 'title', 'subtitle', 'kicker', 'sections', 'footer', 'theme', 'paper', 'orientation', 'columns', 'sides', 'platform', 'lang'];
const SECTION_FIELDS = ['title', 'intro', 'items'];
const ITEM_FIELDS = ['keys', 'term', 'code', 'text', 'table', 'tip', 'warning', 'label', 'caption'];
const HEADS = ['keys', 'term', 'code', 'table', 'tip', 'warning'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const BUSY = 120;

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

function checkText(errors, where, key, value, max) {
  if (typeof value !== 'string' || value.trim() === '') errors.push(`${where}: "${key}" must be non-empty text`);
  else if (charCount(value) > max) errors.push(`${where}: "${key}" has ${charCount(value)} characters; the limit is ${max}`);
}

function checkKeys(errors, where, value) {
  if (typeof value === 'string') return checkText(errors, where, 'keys', value, ITEM_LIMITS.keys);
  if (!isObj(value)) return errors.push(`${where}: "keys" must be text such as "Cmd+K", or an object { "mac": "...", "win": "..." }`);
  for (const k of Object.keys(value)) if (k !== 'mac' && k !== 'win') errors.push(`${where}: "keys" has an unknown field "${k}" (use mac and win)`);
  if (value.mac === undefined && value.win === undefined) errors.push(`${where}: "keys" needs "mac", "win" or both`);
  for (const k of ['mac', 'win']) if (value[k] !== undefined) checkText(errors, where, `keys.${k}`, value[k], ITEM_LIMITS.keys);
}

function checkTable(errors, where, t) {
  if (!isObj(t)) return errors.push(`${where}: "table" must be an object { "head": [...], "rows": [[...]] }`);
  for (const k of Object.keys(t)) if (k !== 'head' && k !== 'rows') errors.push(`${where}: "table" has an unknown field "${k}" (use head and rows)`);
  const cell = (v, at) => {
    if (typeof v !== 'string') errors.push(`${where}: ${at} must be text`);
    else if (charCount(v) > TABLE_LIMITS.cell) errors.push(`${where}: ${at} has ${charCount(v)} characters; the limit is ${TABLE_LIMITS.cell}`);
  };
  let width = 0;
  if (t.head !== undefined) {
    if (!Array.isArray(t.head) || !t.head.length) errors.push(`${where}: table "head" must be a list of column titles`);
    else {
      width = t.head.length;
      t.head.forEach((c, i) => cell(c, `table head ${i + 1}`));
    }
  }
  if (!Array.isArray(t.rows) || !t.rows.length) return errors.push(`${where}: table "rows" must be a list of rows`);
  if (t.rows.length > TABLE_LIMITS.rows) errors.push(`${where}: the table has ${t.rows.length} rows; the limit is ${TABLE_LIMITS.rows}`);
  t.rows.forEach((row, r) => {
    if (!Array.isArray(row) || !row.length) return errors.push(`${where}: table row ${r + 1} must be a list of cells`);
    width = Math.max(width, row.length);
    row.forEach((c, i) => cell(c, `table row ${r + 1}, cell ${i + 1}`));
  });
  if (width > TABLE_LIMITS.columns) errors.push(`${where}: the table has ${width} columns; the limit is ${TABLE_LIMITS.columns}`);
  if (Array.isArray(t.head)) {
    t.rows.forEach((row, r) => {
      if (Array.isArray(row) && row.length > t.head.length) errors.push(`${where}: table row ${r + 1} has more cells than the head`);
    });
  }
}

function checkItem(errors, where, item) {
  if (!isObj(item)) return errors.push(`${where}: each item must be an object such as { "keys": "Cmd+K", "text": "Open" }`);
  for (const k of Object.keys(item)) {
    if (!ITEM_FIELDS.includes(k)) errors.push(`${where}: unknown field "${k}" (allowed: ${ITEM_FIELDS.join(', ')})`);
  }
  const heads = HEADS.filter((h) => item[h] !== undefined);
  if (heads.length > 1) errors.push(`${where}: use one of ${heads.join(', ')}, not several`);
  const head = heads[0];
  if (!head && item.text === undefined) errors.push(`${where}: an item needs one of keys, term, code, table, tip, warning, or plain text`);
  if (head === 'keys') checkKeys(errors, where, item.keys);
  else if (head === 'table') checkTable(errors, where, item.table);
  else if (head) checkText(errors, where, head, item[head], ITEM_LIMITS[head]);
  if (head === 'keys' || head === 'term') {
    if (item.text === undefined) errors.push(`${where}: a "${head}" row needs "text", the description`);
  }
  if (item.text !== undefined) {
    if (head === 'table' || head === 'tip' || head === 'warning') errors.push(`${where}: "${head}" does not take "text"`);
    else checkText(errors, where, 'text', item.text, ITEM_LIMITS.text);
  }
  if (item.label !== undefined) {
    if (head !== 'tip' && head !== 'warning') errors.push(`${where}: "label" only goes with tip or warning`);
    else checkText(errors, where, 'label', item.label, ITEM_LIMITS.label);
  }
  if (item.caption !== undefined) {
    if (head !== 'table') errors.push(`${where}: "caption" only goes with table`);
    else checkText(errors, where, 'caption', item.caption, ITEM_LIMITS.caption);
  }
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  if (typeof doc.title !== 'string' || doc.title.trim() === '') errors.push('"title" is required and must be non-empty text');
  for (const key of ['$schema', 'subtitle', 'kicker', 'footer', 'theme', 'paper', 'orientation', 'platform', 'lang']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(LIMITS)) {
    if (typeof doc[key] === 'string' && charCount(doc[key]) > max) {
      errors.push(`"${key}" has ${charCount(doc[key])} characters; the limit is ${max}`);
    }
  }
  const choice = (key, list) => {
    if (typeof doc[key] === 'string' && !list.includes(doc[key])) errors.push(`"${key}" is "${doc[key]}"; use one of: ${list.join(', ')}`);
  };
  choice('theme', THEME_IDS);
  choice('paper', PAPER_IDS);
  choice('orientation', ORIENTATIONS);
  choice('platform', PLATFORMS);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) {
    errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  }
  if (doc.columns !== undefined && !(Number.isInteger(doc.columns) && doc.columns >= 2 && doc.columns <= 4)) {
    errors.push('"columns" must be a whole number from 2 to 4');
  }
  if (doc.sides !== undefined && ![1, 2, 3, 4].includes(doc.sides)) errors.push('"sides" must be 1, 2, 3 or 4');

  if (!Array.isArray(doc.sections) || doc.sections.length === 0) {
    errors.push('"sections" is required and must be a list with at least one section');
    return { errors, warnings };
  }
  if (doc.sections.length > MAX_SECTIONS) errors.push(`"sections" has ${doc.sections.length} sections; the limit is ${MAX_SECTIONS}`);
  if (doc.sides > 1 && doc.sections.length < doc.sides) errors.push(`"sides": ${doc.sides} needs at least ${doc.sides === 2 ? 'two' : doc.sides} sections, one for each side`);
  let items = 0;
  doc.sections.forEach((sec, i) => {
    const where = `section ${i + 1}`;
    if (!isObj(sec)) return errors.push(`${where}: must be an object { "title": "...", "items": [...] }`);
    for (const k of Object.keys(sec)) {
      if (!SECTION_FIELDS.includes(k)) errors.push(`${where}: unknown field "${k}" (allowed: ${SECTION_FIELDS.join(', ')})`);
    }
    checkText(errors, where, 'title', sec.title, SECTION_LIMITS.title);
    if (sec.intro !== undefined) checkText(errors, where, 'intro', sec.intro, SECTION_LIMITS.intro);
    if (!Array.isArray(sec.items) || sec.items.length === 0) return errors.push(`${where}: "items" must be a list with at least one item`);
    if (sec.items.length > MAX_ITEMS) errors.push(`${where}: ${sec.items.length} items; the limit is ${MAX_ITEMS}`);
    sec.items.forEach((item, j) => checkItem(errors, `${where}, item ${j + 1}`, item));
    items += sec.items.length;
  });
  const perSide = items / (doc.sides || 1);
  if (perSide > BUSY) {
    warnings.push(`about ${Math.round(perSide)} rows per page; the text may shrink below a readable size. Cut rows, add a side ("sides": 2 to 4) or use a larger paper.`);
  }
  return { errors, warnings };
}
