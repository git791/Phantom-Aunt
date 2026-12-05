---
name: quality-gate
description: Reviews PhantomAunt against the six scoring criteria before submission. Use before each attempt.
---

# Quality gate

Work in this order and report pass or fail with evidence.

| Criterion         | Check                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------- |
| Problem alignment | README table matches real files; one scam only                                            |
| Code quality      | `npm run lint` clean; no dead code; small functions                                       |
| Security          | `SECURITY.md` items verified; headers visible on the live site; no secrets in git history |
| Efficiency        | One model call per step; AI code lazy-loaded; check bundle size                           |
| Testing           | `npm test` passes; failure paths covered                                                  |
| Accessibility     | `docs/FRONTEND.md` checklist; Lighthouse run recorded                                     |

## Do not

- Tick an item you did not run.
- Add features during this pass.
