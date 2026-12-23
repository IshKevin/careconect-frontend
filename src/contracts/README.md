# Shared API contracts

`generated/` is a copy of `isanomed-contracts/generated/typescript/`: TypeScript types generated
from the IsanoMed JSON Schemas (one module per schema, `index.ts` re-exports each as a namespace).
**They are generated. Do not edit them here**; change the schema in isanomed-contracts, run its
`npm run generate`, then copy again.

Copy (from the root of this repo, with isanomed-contracts checked out next to it):

```sh
rm -rf src/contracts/generated && cp -r ../isanomed-contracts/generated/typescript src/contracts/generated
```

Check the copy is current (fails when a file differs, is missing or is extra; skips when
`../isanomed-contracts` is not there; `CONTRACTS_DIR` overrides the source folder):

```sh
npm run contracts:check
# without Node on the host (mounts the parent folder so ../isanomed-contracts is visible):
docker run --rm -v "$PWD/..":/w -w /w/careconect-frontend node:22 npm run contracts:check
```

`compat.ts` asserts at compile time that the app's own API types (src/lib/api, src/types) agree
with the contract for every call that has one in `isanomed-contracts/schemas/catalogue.json`:
what the server sends must fit what the app reads, and what the app sends must be allowed by the
contract. `npx tsc --noEmit` fails when a contract change is not followed. Pairs left out because
the contract looks wrong are marked `// MISMATCH:` there.

ESLint ignores `generated/` (eslint.config.mjs).
