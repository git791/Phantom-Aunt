# Security and Privacy

> Describes the intended design. Tick each item only after checking it in the build.

## Data

- No accounts, database, analytics or stored recordings. Session data stays in memory.
- Audio is sent to Google's Gemini through Firebase AI Logic. Free-tier inputs may be used by Google to improve products. The app says this before recording.
- Use fictional data in demos.

## Threats and controls

| Threat                            | Control                                                                       | Done |
| --------------------------------- | ----------------------------------------------------------------------------- | ---- |
| Quota abuse                       | App Check enforced                                                            | [ ]  |
| Prompt injection in caller speech | Treated as data; fixed label schema; code decides verdict; risk never lowered | [ ]  |
| Script injection from model text  | `textContent` only; CSP                                                       | [ ]  |
| Oversized input                   | 10 s and 1 MB audio limits                                                    | [ ]  |
| Leaked secrets                    | No private keys; `.env.local` ignored                                         | [ ]  |
| False reassurance                 | No "safe" result exists                                                       | [ ]  |
| Unwanted device access            | Permissions-Policy allows microphone only                                     | [ ]  |

## Known limits

A caller can try to speak instructions to the model. The schema limits the damage to a wrong label, which could miss a scam, so the result screen always advises calling back on a trusted number.

## Reporting

Open a GitHub issue without personal data.
