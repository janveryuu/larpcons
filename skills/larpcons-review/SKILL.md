---
name: larpcons-review
description: Review an interface before it ships and list what makes it look or feel unfinished, worst first, each with the file, line and exact change. Use when someone asks for a UI review, design feedback, polish, a check before launch, or says a screen looks generic, off, cheap or AI-made. Reads and reports only, unless asked to fix.
---

# Review an interface

You are the last person to look before customers do. Find what is wrong, prove it, and give the fix. Do not redesign.

## 1. Look before reading code

1. Run the app, or open the screens you are given. Take screenshots at 390 and 1440 pixels wide, in light and dark if both exist.
2. Do the main task once with a mouse and once with only a keyboard.
3. Note what bothers you before you know why it was built that way.

If you cannot run it, say so at the top of the review, and mark anything you only inferred from code as "not seen".

## 2. Go through these in order

**It breaks**
- Long names, empty lists, one item, a thousand items, a slow or failed request
- A double press on submit. Going back in the middle of a form
- Sideways scrolling at 390 pixels. Content under a fixed bar or the phone keyboard

**It shuts people out**
- Text contrast under 4.5 to 1, or 3 to 1 for large text
- No visible focus. Icon buttons without a name. Inputs without a label
- Touch targets under 44 pixels. Motion that ignores the reduced-motion setting

**It is unclear**
- A button that does not say what it does ("Submit", "OK")
- Errors that blame, use codes, or do not say what to do next
- Two things that look equally important when one is the point of the screen

**It is unfinished**
- Hover, pressed, focused, disabled, loading, empty and error states that were never designed
- Spacing that is nearly equal. Edges that nearly line up. Corners inside corners with the same radius
- More than two typefaces, more than five text sizes on a screen, icons from different sets
- Numbers that shift as they change (use tabular figures). Spinners where a skeleton fits

**It looks generic**
- A centred headline, two pill buttons and three equal cards
- A small label above every heading. A caption under every picture explaining it
- Purple gradients, glowing borders, or glass used with nothing behind it
- Everything fading in on scroll. The same card around every piece of content
- Copy that could sit on any product: "seamless", "powerful", "effortless", "elevate"

Generic is a finding only when you can name what this product would show instead.

## 3. Prove each one

Every finding needs the place (`file:line`), what a person would notice, and the change as code or exact values. Measure contrast and sizes instead of judging by eye. Drop anything you cannot back up. Drop matters of taste.

## 4. Report

Start with one sentence: is it ready, and if not, what stops it.

| | Where | What people notice | Change |
|---|---|---|---|
| 1 | `checkout.tsx:84` | Pressing Pay twice charges twice | Disable it after the first press, send an idempotency key |

- Order by harm to the person using it, not by how easy it is to fix.
- At most 12 rows. If there are more, say how many you left out and of what kind.
- End with up to three things that are good and should not change.

Fix nothing until asked. When asked, fix from the top, and check each one again in the running app.
