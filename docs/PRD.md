# PhantomAunt: Product Requirements

## 1. Problem

A caller pretends to be a relative, a police officer or a bank employee, and pushes the target to pay or share details before they can think. PhantomAunt works at the **hook stage**: during the call, before money or data leaves.

**Scope:** impersonation calls only. Messages, links and investment offers are out of scope.

## 2. Insight

Guessing whether a voice is fake is hard. Testing the caller is simpler:

1. **PhantomAunt:** ask about a person or event that does not exist. A caller who confirms it is bluffing or not listening.
2. **LeashCheck:** say you will call back. Note whether the caller lets you go.

## 3. Users

| User                       | Situation                           | Need                          |
| -------------------------- | ----------------------------------- | ----------------------------- |
| Elderly parent             | Frightened, reading without glasses | One big instruction at a time |
| First-time smartphone user | Unsure what to tap                  | No jargon, no sign-up         |
| Student or job seeker      | Rushed by an "official" caller      | A fast, private check         |

## 4. Goals and non-goals

**Goals**

- First question on screen within 2 taps.
- A clear next action after every reply.
- Works when the microphone or AI fails.

**Non-goals:** call interception, voice deepfake detection, accounts, storing recordings, declaring any caller safe.

## 5. User stories and acceptance criteria

| ID  | Story                                      | Accepted when                                               |
| --- | ------------------------------------------ | ----------------------------------------------------------- |
| U1  | I choose who is calling                    | Three large buttons: Family, Police, Bank                   |
| U2  | I get a question to ask                    | One question in very large type, with a "Read aloud" button |
| U3  | The made-up name happens to be real for me | "I know this name" shows a different question               |
| U4  | I report the reply by voice                | Recording stops by itself at 10 seconds                     |
| U5  | I report the reply by tapping              | Five reply buttons work with no mic and no network          |
| U6  | I learn what to do                         | Verdict, spoken warning and 1930 button appear              |
| U7  | I run the second test                      | Callback line shown; reaction is recorded or tapped         |
| U8  | I start again                              | One "Start over" button clears everything                   |

## 6. Functional requirements

| ID  | Requirement                                                              | Priority              |
| --- | ------------------------------------------------------------------------ | --------------------- |
| F1  | Caller type selection                                                    | Must                  |
| F2  | Question with invented detail from Gemini, with a built-in fallback list | Must                  |
| F3  | Reply capture: audio or manual buttons                                   | Must                  |
| F4  | Gemini classifies the reply into a fixed label set                       | Must                  |
| F5  | Pure code rules decide the verdict; risk can only go up in a session     | Must                  |
| F6  | LeashCheck second step                                                   | Should (first to cut) |
| F7  | Spoken warning and `tel:1930` button                                     | Must                  |
| F8  | Privacy notice before first recording                                    | Must                  |

## 7. Verdicts and wording

| Level        | Shown when                                         | Headline               | Action line                                    |
| ------------ | -------------------------------------------------- | ---------------------- | ---------------------------------------------- |
| `caught`     | Caller confirmed the invention                     | CAUGHT. Hang up now.   | They agreed to something we made up.           |
| `danger`     | Pressure, threats, secrecy, or refusing a callback | Danger. Hang up.       | Do not pay. Do not share any code.             |
| `suspicious` | Caller dodged the question                         | Be careful.            | Hang up and call back on a saved number.       |
| `verify`     | Denied, unclear, or let you go                     | Not proven either way. | Still call back on a number you already trust. |

**Rule:** the words "safe", "genuine" and "verified" never appear as a result.

## 8. Non-functional requirements

| Area          | Target (to be measured, not yet verified)                 |
| ------------- | --------------------------------------------------------- |
| Speed         | Verdict within 4 seconds on 4G; manual verdict instant    |
| Size          | Initial JavaScript under 200 KB gzipped; repo under 10 MB |
| Accessibility | WCAG 2.2 AA; touch targets at least 48 px                 |
| Privacy       | No accounts, no database, no stored audio                 |
| Reliability   | Every failure path ends on a usable screen                |

## 9. Success measures

- Evaluation set of 20 samples (10 scam, 10 genuine). Report real results, including misses.
- Main safety measure: no sample ever produces a "safe" message.
- A new user reaches a question without help.

## 10. AI score criteria mapping

| Criterion                   | Requirement that serves it  | Evidence in repo               |
| --------------------------- | --------------------------- | ------------------------------ |
| Problem Statement Alignment | Sections 1 to 7             | README requirement table       |
| Code Quality                | Strict types, pure rules    | `src/domain/`, lint config     |
| Security                    | F8, input limits, App Check | `SECURITY.md`, `firebase.json` |
| Efficiency                  | One model call per reply    | `src/ai/`                      |
| Testing                     | F5 and failure paths        | `tests/`                       |
| Accessibility               | U2, U5, U6                  | `docs/FRONTEND.md` checklist   |

## 11. Risks and limits

| Risk                                           | Handling                                                        |
| ---------------------------------------------- | --------------------------------------------------------------- |
| A prepared scammer denies the fake detail      | Result is only "Not proven either way"; LeashCheck follows      |
| A genuine relative says "yes" out of confusion | Advice is to hang up and call a saved number, which is low cost |
| The invented name matches a real person        | "I know this name" button                                       |
| One phone cannot record its own call           | Speakerphone with a second device, or manual buttons            |
| Model mislabels the reply                      | User can correct the label; the higher risk stays               |

## 12. Release plan

Attempt 1 by 1:10 PM. Attempt 2 by 1:50 PM only if verified, because only the latest counts. Cut order: LeashCheck, then audio recording. Keep tests, README and cleanup.
