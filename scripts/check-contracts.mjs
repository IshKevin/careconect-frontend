// Fails when src/contracts/generated differs from ../isanomed-contracts/generated/typescript.
// Run with `npm run contracts:check`. See src/contracts/README.md.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const vendored = join(root, 'src/contracts/generated');
const source = process.env.CONTRACTS_DIR ?? join(root, '../isanomed-contracts/generated/typescript');

if (!existsSync(source)) {
  console.log(`contracts:check skipped: ${source} not found (check out isanomed-contracts next to this repo).`);
  process.exit(0);
}

const list = (dir) => {
  if (!existsSync(dir)) return [];
  const out = [];
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else out.push(relative(dir, p));
    }
  };
  walk(dir);
  return out.sort();
};

const want = list(source);
const have = new Set(list(vendored));
const problems = [];
for (const file of want) {
  if (!have.has(file)) problems.push(`missing: ${file}`);
  else if (!readFileSync(join(source, file)).equals(readFileSync(join(vendored, file)))) problems.push(`differs: ${file}`);
  have.delete(file);
}
for (const file of have) if (file !== 'README.md') problems.push(`extra: ${file}`);

if (problems.length) {
  console.error('src/contracts/generated is out of date with isanomed-contracts:');
  for (const p of problems) console.error(`  ${p}`);
  console.error('Refresh it with:\n  rm -rf src/contracts/generated && cp -r ../isanomed-contracts/generated/typescript src/contracts/generated');
  process.exit(1);
}
console.log(`contracts:check ok (${want.length} files match ${source}).`);
