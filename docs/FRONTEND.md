# PhantomAunt: Frontend Design

## 1. Brief

The user is frightened and on a call. The screen should feel like a calm, printed instruction card: warm paper, dark ink, one decision at a time. No neon, no robots or shields-with-circuits, no dark theme.

## 2. 2026 styles reviewed

Drawn from [daisyUI trends](https://trends.daisyui.com/ui-design-trends-2026/), [Lummi](https://staticpages.lummi.ai/blog/ui-trends-2026), [Adobe](https://adobe.com/express/learn/blog/design-trends-2026) and [Fireart](https://fireart.studio/blog/the-best-web-design-trends/). This is a selection, not every style in existence. The fit column is our judgement.

| Style                            | Fit                             | Reason                           |
| -------------------------------- | ------------------------------- | -------------------------------- |
| Editorial / type-first           | **Use**                         | Big words carry the message      |
| Soft light, warm neutrals        | **Use**                         | Calm and readable                |
| Selective tactile cues           | **Use**                         | Buttons look pressable           |
| Claymorphism                     | Skip                            | Playful for a threat moment      |
| Soft UI / neumorphism            | Skip                            | Weak edges and contrast          |
| Neubrutalism                     | Borrow solid offset shadow only | Full style feels loud            |
| Tactile brutalism                | Skip                            | Cold and technical               |
| Bento grid                       | Skip                            | Many tiles compete for attention |
| Liquid glass / chrome            | Skip                            | Transparency hurts legibility    |
| Y2K                              | Skip                            | Tiny type and gloss              |
| Collage / scrapbook              | Skip                            | Visual noise                     |
| Biophilic                        | Borrow colour warmth only       | Imagery distracts                |
| Wood or manuscript skeuomorphism | Skip                            | Decoration without purpose       |
| Kinetic typography               | Skip                            | Moving text is hard to read      |

**Chosen direction: "Calm Notice"**, editorial type on warm paper with tactile buttons.

## 3. Colour tokens

```css
:root {
  --paper: #fbf6ec; /* page */
  --card: #ffffff;
  --ink: #23201c; /* main text */
  --ink-soft: #55504a; /* helper text */
  --line: #8a8073; /* control borders */
  --primary: #1f5c4d; /* deep green: main action */
  --danger: #9e2a1f; /* brick red: caught, danger */
  --danger-bg: #fbe9e5;
  --warn: #7a4b00; /* brown amber: suspicious */
  --warn-bg: #fff0cc;
  --info: #274c77; /* slate blue: not proven */
  --info-bg: #e8eff7;
}
```

Green is for actions only. It never marks a result, so nothing reads as "safe". Every verdict uses a word and an icon as well as colour.

## 4. Typography

| Role                  | Font                                                                                   | Size / weight                    |
| --------------------- | -------------------------------------------------------------------------------------- | -------------------------------- |
| Headline and question | Fraunces                                                                               | clamp(2rem, 8vw, 3.5rem) / 600   |
| Verdict               | Fraunces                                                                               | clamp(2.25rem, 10vw, 4rem) / 700 |
| Body and buttons      | [Atkinson Hyperlegible Next](https://fonts.adobe.com/fonts/atkinson-hyperlegible-next) | 1.25rem / 400 and 700            |
| Helper text           | Atkinson Hyperlegible Next                                                             | 1.0625rem minimum                |

Self-host with `@fontsource-variable/fraunces` and `@fontsource-variable/atkinson-hyperlegible-next` (confirm package names on install). Fallbacks: `Georgia, serif` and `system-ui, sans-serif`. Line height 1.5 body, 1.15 headlines. No all-caps except the one word CAUGHT.

## 5. Layout and components

- Single column, max width 34rem, 20px padding, spacing steps 8/16/24/32.
- Primary button: full width, 64px tall, radius 14px, solid shadow `0 4px 0 var(--ink)`; moves down 4px when pressed.
- Secondary button: 56px, 2px `--line` border.
- Cards: white, radius 20px, 1px border, no blur.
- Icons: simple inline SVG line icons, each with a text label.

## 6. Screens

| Screen     | Content                              | Primary action         |
| ---------- | ------------------------------------ | ---------------------- |
| Home       | "Who is calling you?" plus 1930 link | Family / Police / Bank |
| Question   | "Ask them this:" and the question    | Record their reply     |
| Reply      | Countdown and five manual buttons    | Stop recording         |
| Result     | Verdict card, quote, action line     | Call 1930              |
| LeashCheck | "Say this:" callback line            | Record or tap reaction |

Home wireframe:

```text
PhantomAunt
Who is calling you?
[  Family member   ]
[  Police          ]
[  Bank            ]
Need help now? Call 1930
```

Result wireframe:

```text
| CAUGHT. Hang up now.            |
| They agreed to something        |
| we made up.                     |
[ Call 1930 ]
[ Try the callback test ]
[ Start over ]
```

## 7. Words

| Use                                   | Avoid                     |
| ------------------------------------- | ------------------------- |
| Ask them this                         | Generate challenge prompt |
| Hang up now                           | Threat detected           |
| Not proven either way                 | Safe / Verified           |
| We could not hear. Tap what happened. | Error 500                 |

Privacy line: "Your recording is sent to Google's AI to be checked. On the free service Google may use it to improve its products. Do not say real account or ID numbers." Buttons: "Record" and "Use buttons only".

## 8. Motion

150ms button press; 200ms fade between screens; no flashing. Honour `prefers-reduced-motion`.

## 9. Accessibility checklist

- [ ] Contrast: text 4.5:1, control borders 3:1
- [ ] Targets at least 48px
- [ ] Verdict in `role="alert"`; status in `aria-live="polite"`
- [ ] Focus moves to the new screen heading
- [ ] 3px visible focus ring in `--info`
- [ ] Full keyboard use
- [ ] Usable at 200% zoom and 320px width
- [ ] "Read aloud" via browser speech; warning spoken once, with a repeat button
- [ ] `<html lang="en">`, one `h1` per screen
