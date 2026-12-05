---
name: build-core
description: Builds PhantomAunt's types, verdict rules, session reducer and parsers. Use when creating or changing files in src/domain.
---

# Build core

1. Read `docs/TECHNICAL.md` sections 2 to 6 and 9.
2. Create types, `verdict.ts`, `session.ts`, `parse.ts` as pure modules.
3. Parsers return `unclear` for anything unexpected.
4. Write `verdict`, `parse` and `session` tests from section 12.

## Do not

- Import DOM, Firebase or timers into `src/domain`.
- Add any path that lowers a level.

## Check

`npm test` passes and every label has a test.
