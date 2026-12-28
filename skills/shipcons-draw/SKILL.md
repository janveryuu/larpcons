---
name: shipcons-draw
description: Draw a new icon that matches the Shipcons set, as clean SVG and a React component, and prove it follows the rules with a checker script. Use when someone needs an icon that Shipcons does not have, asks for a custom or missing icon, or wants an existing icon redrawn in the Shipcons style.
---

# Draw a Shipcons icon

You write points, not path strings. A script turns them into SVG and measures the result.
Do not hand over an icon until `check.mjs` prints `PASS`.

## 1. Decide what to draw

1. Look for it first. If the project has `@shipcons/react`, search its exports. A synonym often exists ("bin" is `trash`).
2. Name the one object people picture. If you need two objects to explain the idea, pick the more common one.
3. Split it into **two or three parts**. One part is the front (`tone: 1`), the rest are the back (`tone: 2`). The front is the piece that carries the meaning or would move: the flap of an envelope, the clapper of a bell.

Never trace, convert or edit another set's paths. Work from the object.

## 2. Rules the checker measures

| Rule | Value |
|---|---|
| Grid | 24 × 24, y grows downwards |
| Edge margin | Nothing closer than 0.4 to the edge |
| Overall size | Longest side between 17 and 23 units |
| Gap between parts | 1.35 units, everywhere two parts face each other |
| Thinnest piece | 1.2 units |
| Parts | 2 to 5 |

Shapes that read heavier (squares) go to about 20 units. Lighter ones (circles, triangles) go to about 21.

## 3. Write the drawing

Create `<name>.icon.mjs`. Read `examples/invoice.icon.mjs` once before your first icon.

```js
import { box, circle, poly, ring, stroke } from "<this skill>/scripts/geometry.mjs"

export default {
  name: "invoice",
  parts: [
    { id: "sheet", tone: 2, shape: poly([x, y, sharp, round], …) },
    { id: "total", tone: 1, shape: box(x1, y1, x2, y2, sharp, round) },
  ],
}
```

- Every corner is `[x, y, sharp, round]`: its radius when the set is sharp and when it is round.
- Outer corners: about `0.5` to `4`. Inner or small corners: about `0.2` to `1`. A corner that touches a gap: `0.1` to `0.6`.
- `stroke(width, …points)` draws a bent line with width 2 to 2.6. `circle(x, y, r)`, `ring(x, y, r, width)`, `arc(x, y, r, from, to, width)` do what they say. `join(a, b)` makes one part from two shapes. `hole(outer, inner)` cuts a shape out.
- `shape` also accepts a plain path string, for the rare curve that points cannot describe.
- Parts never overlap. Leave the gap in the points themselves.

## 4. Check, look, fix

```bash
node <this skill>/scripts/check.mjs invoice.icon.mjs --svg invoice.svg --react invoice.tsx --sheet invoice.html
```

1. Fix every line marked `FAIL`. Move points. Do not change the limits.
2. Open the sheet, or take a screenshot of it, and look at the icon at 16 pixels. Can you still name it? If not, remove detail.
3. Compare it with three icons from the set on the same sheet. It should be neither the darkest nor the lightest.

## 5. Add motion

One small move that belongs to the object: a lid lifts, a needle turns. Put it on the front part.

```js
move: { frames: [{ transform: "none" }, { transform: "translateY(-1.5px)", offset: 0.45 }, { transform: "none" }], duration: 560, origin: "12px 12px" }
```

It starts and ends at rest, takes 400 to 900 ms, and plays once. If nothing about the object moves, leave `move` out.

## Hand over

Give the person the files, the `PASS` line, and one sentence on what the icon shows.
