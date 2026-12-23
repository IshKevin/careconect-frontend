#!/usr/bin/env node
// Checks the dictionaries in src/i18n/messages (run: npm run i18n:check, needs Node 22.6+ for .ts imports).
//  1. every namespace has en.ts, rw.ts, fr.ts and index.ts;
//  2. rw and fr have exactly the keys of en, and no empty text;
//  3. the {placeholders} of each text are the same in all three languages;
//  4. rw.ts and fr.ts carry the DRAFT banner until a native speaker has reviewed them;
//  5. the formatters give Kinyarwanda month names and Kigali time.
// With --scan it also lists text written directly in pages and components (likely missed strings).
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { register } from 'node:module';

// Source files import each other without the .ts extension (the bundler allows it); add it for Node.
const HOOK = `export async function resolve(s, c, next) {
  if (/^\\.{1,2}\\//.test(s) && !/\\.[cm]?[jt]sx?$/.test(s)) { try { return await next(s + '.ts', c); } catch {} }
  return next(s, c);
}`;
register('data:text/javascript,' + encodeURIComponent(HOOK));

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'src/i18n/messages');
const BANNER = 'DRAFT translation written by developers (AI-assisted). Must be reviewed by a native speaker before release.';
const errors = [];
const counts = { en: 0, rw: 0, fr: 0 };

const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

const namespaces = readdirSync(dir).filter((n) => statSync(join(dir, n)).isDirectory()).sort();
if (namespaces.length === 0) errors.push('no namespaces found');

for (const ns of namespaces) {
  const files = Object.fromEntries(['en', 'rw', 'fr', 'index'].map((f) => [f, join(dir, ns, `${f}.ts`)]));
  const missing = Object.entries(files).filter(([, p]) => !existsSync(p)).map(([f]) => `${f}.ts`);
  if (missing.length) {
    errors.push(`${ns}: missing ${missing.join(', ')}`);
    continue;
  }
  const load = async (f) => (await import(pathToFileURL(files[f]).href)).default;
  const en = await load('en');
  counts.en += Object.keys(en).length;
  for (const lang of ['rw', 'fr']) {
    if (!readFileSync(files[lang], 'utf8').split('\n', 3).join('\n').includes(BANNER)) errors.push(`${ns}/${lang}.ts: the DRAFT banner is missing at the top`);
    const tr = await load(lang);
    counts[lang] += Object.keys(tr).length;
    for (const key of Object.keys(en)) {
      if (!(key in tr)) errors.push(`${ns}/${lang}: missing key "${key}"`);
      else if (typeof tr[key] !== 'string' || tr[key].trim() === '') errors.push(`${ns}/${lang}: "${key}" is empty`);
      else if (placeholders(tr[key]) !== placeholders(en[key]))
        errors.push(`${ns}/${lang}: "${key}" placeholders {${placeholders(tr[key])}} differ from English {${placeholders(en[key])}}`);
    }
    for (const key of Object.keys(tr)) if (!(key in en)) errors.push(`${ns}/${lang}: extra key "${key}" not in en`);
  }
  for (const [key, value] of Object.entries(en)) if (typeof value !== 'string' || value.trim() === '') errors.push(`${ns}/en: "${key}" is empty`);
}

// Formatters: Kinyarwanda has its own month names; every language shows Kigali time.
const fmt = await import(pathToFileURL(join(root, 'src/i18n/format.ts')).href);
if (fmt) {
  const expect = (label, got, want) => got !== want && errors.push(`format: ${label}: got "${got}", want "${want}"`);
  expect('rw long date', fmt.formatDate('2027-01-05', 'long', 'rw'), '5 Mutarama 2027');
  expect('en medium date', fmt.formatDate('2027-01-05', 'medium', 'en'), '5 Jan 2027');
  expect('Kigali time', fmt.formatTime('2027-01-05T10:30:00Z'), '12:30');
  expect('rw money', fmt.formatRwf(12500, 'rw'), 'RWF 12,500');
  expect('fr money', fmt.formatRwf(12500, 'fr').replace(/\s/g, ' '), '12 500 RWF');
  expect('missing date', fmt.formatDate(null, 'medium', 'en'), '—');
}

// Interpolation keeps an unknown placeholder visible.
const { interpolate } = await import(pathToFileURL(join(root, 'src/i18n/interpolate.ts')).href);
if (interpolate('Hi {name}, {x}', { name: 'Ana' }) !== 'Hi Ana, {x}') errors.push('interpolate: wrong result');

if (process.argv.includes('--scan')) {
  // Text between JSX tags or in common text props that starts with a letter: probably not from a dictionary.
  const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
  const allow = /^(IsanoMed|SOS|RWF|MoMo|OK|912|Dr\.|Isano|Med|·|—|USSD)$/;
  for (const file of [...walk(join(root, 'src/app')), ...walk(join(root, 'src/components'))].filter((f) => f.endsWith('.tsx'))) {
    const src = readFileSync(file, 'utf8');
    const hits = [];
    for (const m of src.matchAll(/>\s*([A-Za-z][^<>{}]*?)\s*</g)) if (!allow.test(m[1].trim()) && /[a-z]{2}/.test(m[1])) hits.push(m[1].trim());
    for (const m of src.matchAll(/\b(?:title|label|placeholder|description|aria-label|hint|alt)=["']([A-Za-z][^"']*)["']/g)) hits.push(m[1]);
    if (hits.length) console.log(`${relative(root, file)}: ${hits.length}\n    ${hits.slice(0, 8).join('\n    ')}`);
  }
}

console.log(`i18n: ${namespaces.length} namespaces; strings en ${counts.en}, rw ${counts.rw}, fr ${counts.fr}`);
if (errors.length) {
  console.error(`i18n check FAILED (${errors.length}):\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log('i18n check passed');
