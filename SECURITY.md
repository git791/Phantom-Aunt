# Security and Privacy

> Controls checked against the current build (`src/` and `firebase.json`). Items marked `[ ]` require verification outside the repo.

## Data

- No accounts, database, analytics or stored recordings. Session data stays in memory.
- Audio is sent to Google's Gemini through Firebase AI Logic. Free-tier inputs may be used by Google to improve products. The app says this before recording.
- Use fictional data in demos.

## Threats and controls

| Threat                            | Control                                                                                            | Done |
| --------------------------------- | -------------------------------------------------------------------------------------------------- | ---- |
| Quota abuse                       | App Check wired in client (`ReCaptchaEnterpriseProvider`); confirm enforcement in Firebase Console | [ ]  |
| Prompt injection in caller speech | Treated as data; fixed label schema; code decides verdict; risk never lowered                      | [x]  |
| Script injection from model text  | `textContent` only (no `innerHTML`); CSP in `firebase.json`                                        | [x]  |
| Oversized input                   | 10 s (`MAX_RECORDING_SECONDS`) and 1 MB (`MAX_AUDIO_BYTES`) audio limits                           | [x]  |
| Leaked secrets                    | No private keys in repo; `.env.local` in `.gitignore` and untracked                                | [x]  |
| False reassurance                 | No "safe" result exists in `src/domain/verdict.ts`                                                 | [x]  |
| Unwanted device access            | `Permissions-Policy` allows microphone only (`microphone=(self), camera=(), geolocation=()`)       | [x]  |

## Known limits

A caller can try to speak instructions to the model. The schema limits the damage to a wrong label, which could miss a scam, so the result screen always advises calling back on a trusted number.

## Reporting

Open a GitHub issue without personal data.
