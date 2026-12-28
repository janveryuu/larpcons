---
name: shipcons-motion
description: Decide whether something in an interface should move, then choose what moves, how long and on which curve, and write it with a reduced-motion version. Use when adding, fixing or tuning animation in a web interface - hover and press feedback, menus, dialogs, tabs, lists, page changes, drag gestures, loading states - or when motion feels slow, heavy, jumpy or generic.
---

# Motion that earns its place

Work through the steps in order. Most bad motion comes from skipping step 1.

## 1. Should it move?

Ask how often one person will see it.

| Seen | Do this |
|---|---|
| Over 100 times a day (command menu, keyboard actions, typing) | No animation |
| Tens of times a day (hover, tabs, menus) | 120 to 200 ms, small distance |
| A few times a day (dialogs, sheets, messages) | 200 to 450 ms |
| Rarely (first visit, success, empty state) | Up to 900 ms, room for character |

Then name what the motion explains: where something came from, what changed, that a press worked, or how far along something is. If you cannot name one, leave it still and say so.

## 2. What moves?

- Move `transform`, `opacity`, `filter` and `clip-path`. Avoid `width`, `height`, `top` and `left` on large areas: they force layout on every frame.
- Start from where the thing lives. A menu grows from its button (`transform-origin`), a panel from the card that was pressed.
- Never scale from 0. Start at 0.94 to 0.98 with `opacity: 0`.
- Prefer small distances: 4 to 12 px for something appearing, the full size only for sheets and drawers.
- Move one thing. If several must move, stagger by 30 to 80 ms and keep the total under 500 ms.

## 3. Which curve?

| Case | Curve |
|---|---|
| Appearing, or answering a press | `cubic-bezier(.22, 1, .36, 1)` |
| Moving from one place on screen to another | `cubic-bezier(.65, 0, .35, 1)` |
| Sheets and drawers | `cubic-bezier(.32, .72, 0, 1)` |
| Colour and opacity on hover | `ease`, 120 to 160 ms |
| Anything a finger or pointer can grab or interrupt | A spring, no fixed duration |
| Progress and holding | `linear` |

Never use `ease-in` for something appearing. The slow start reads as lag.
Leaving is quicker than arriving: about 70% of the time.

Springs: `{ type: "spring", duration: 0.4, bounce: 0 }` by default. Add bounce (0.1 to 0.2) only after a throw or a playful, rare moment.

## 4. Can it be interrupted?

Open and close it quickly five times. It must turn around from where it is, never jump or finish first. CSS transitions and springs do this. CSS keyframes do not, so use them only for motion that plays once.

For drags: follow the finger exactly, resist past the end, and decide by speed as well as position when released.

## 5. Less motion

Always write it.

```css
@media (prefers-reduced-motion: reduce) { … }
```

Keep changes of colour and opacity. Remove travel, scaling, blur and parallax. Progress still has to show progress. Nothing may stay hidden because its animation did not run.

## 6. Check by watching

1. Slow it to 10% in the browser's animation panel. Look for jumps at the start and end.
2. Use it with the keyboard. Focus must never wait for an animation.
3. Throttle the processor 4 times. If it stutters, move less.

## Before you hand over

Tell the person, in a few lines: what moves, why, the duration and curve, and what happens with reduced motion. If you decided against an animation, say which and why.

Shipcons has ready components for the common cases (`hold-button`, `morph-tabs`, `sheet`, `toast-stack` and others). Install one instead of rebuilding it when it fits.
