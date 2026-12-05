---
name: deploy-and-submit
description: Deploys PhantomAunt to Firebase Hosting and prepares the hackathon submission. Use for setup, deploy or submission.
---

# Deploy and submit

1. Scaffold Vite with TypeScript; connect Firebase Hosting, AI Logic and App Check (add the live domain to reCAPTCHA).
2. `npm run build && firebase deploy --only hosting`.
3. Test the live link on a phone.
4. Confirm: public repo, one branch, under 10 MB, no `node_modules`, `dist` or secrets.
5. Update README status, link and results truthfully.
6. Post on LinkedIn, then submit repo, live link and post.

## LinkedIn draft (post only after the link works)

> AI can copy a voice. It cannot know that your aunt does not exist.
> I built PhantomAunt, solo, at today's hackathon: it gives you a made-up question to ask a suspicious caller. If they play along, hang up.
> Try it: [link] · Code: [repo]
> #BuildWithAI #Gemini #ScamPrevention

Add any hashtags or tags the organisers require.

## Warning

There are 2 attempts and only the latest counts. Never submit an unverified build second.
