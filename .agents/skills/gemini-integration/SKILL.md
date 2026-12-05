---
name: gemini-integration
description: Connects PhantomAunt to Gemini through Firebase AI Logic with App Check, schemas and fallbacks. Use for work in src/ai or src/media.
---

# Gemini integration

1. Read `docs/TECHNICAL.md` sections 7 to 10.
2. Check the current model names in the Firebase docs.
3. Initialise App Check before AI Logic.
4. Copy the prompts into `prompts.ts`; use response schemas.
5. Add the 6 s timeout, size limits and fallbacks.
6. Record at most 10 s; stop all microphone tracks afterwards.
7. Mock the model in `client.test.ts`.

## Do not

- Put a Gemini API key in code.
- Let the model choose the verdict level.
- Retry in a loop on quota errors.

## Check

With the network off, the user still reaches a question and a verdict (after first load).
