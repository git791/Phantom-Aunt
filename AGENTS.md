# Agent Instructions

Build PhantomAunt exactly as specified. Read `docs/PRD.md`, `docs/TECHNICAL.md` and `docs/FRONTEND.md` first. If they conflict, TECHNICAL wins for names and rules.

## Rules

1. Strict TypeScript. No `any`, no dead code, no commented-out code.
2. `src/domain/` is pure.
3. Never add a "safe", "genuine" or "verified" result.
4. Risk level only rises until "Start over".
5. No secrets in the repo. No `innerHTML` with model or user text.
6. Every AI call has a timeout and a non-AI fallback.
7. Follow the colour and font tokens. Light theme only.
8. Add no dependency without a clear need.
9. Do not claim something works until it has been run.

## Build order

| Step | Work                                    | Skill                                             | Deadline (Dec 5) |
| ---- | --------------------------------------- | ------------------------------------------------- | ---------------- |
| 1    | Scaffold and deploy skeleton            | `deploy-and-submit`                               | 12:00            |
| 2    | Domain rules, AI client, screens        | `build-core`, `gemini-integration`, `frontend-ui` | 12:35            |
| 3    | Tests, security, accessibility, cleanup | `quality-gate`                                    | 12:55            |
| 4    | README truth check, attempt 1           | `deploy-and-submit`                               | 1:10             |
| 5    | Fix weakest scores, attempt 2           | `quality-gate`                                    | 1:50             |

If behind: cut LeashCheck, then audio recording. Manual buttons must work.

## Roles (if running several agents)

| Agent    | Owns                                   | Must not touch |
| -------- | -------------------------------------- | -------------- |
| Core     | `src/domain/`, `src/ai/`, `src/media/` | styles         |
| UI       | `src/ui/`                              | verdict rules  |
| Reviewer | `tests/`, docs, security headers       | new features   |

## Done means

Lint, tests and build pass; the deployed link works on a phone; the manual path works offline after load.
