---
name: larpcons-draw
description: Draw a new icon that matches the Larpcons set, as clean SVG and a React component, and prove it follows the rules with a checker script. Use when someone needs an icon that Larpcons does not have, asks for a custom or missing icon, or wants an existing icon redrawn in the Larpcons style.
---

# Draw a Larpcons icon

You write points, not path strings. A script turns them into SVG and measures the result.
Do not hand over an icon until `check.mjs` prints `PASS`.

## 1. Decide what to draw

1. Look for it first. If the project has `@larpcons/react`, search its exports. A synonym often exists ("bin" is `trash`).
2. Name the one object people picture. If you need two objects to explain the idea, pick the more common one.
3. Think of the real thing on a desk, seen from the front, with light from above. What lies at the back, what lies on top, which small part tells people what it is?

Never trace, convert or edit another set's paths. Work from the object.

## 2. Build it in layers

List the parts back to front, as if you cut them from card and stacked them. Overlapping is right: it is what makes the icon look like an object.

| Tone | Use it for |
|---|---|
| `1` lit | The part that catches the light and says what this is: a lid, a clapper, a label |
| `2` body | The main mass |
| `3` shade | What lies behind, inside or underneath |

- `clear: 0.7` keeps a thin space around a part, taken from everything behind it. Give it to a part that lies on top of others.
- `in: "body"` keeps a detail inside another part, like a line of text on a sheet.
- Three to six parts. One or two real details are enough: a handle, a screw, a fold.

## 3. Rules the checker measures

| Rule | Value |
|---|---|
| Grid | 24 × 24, y grows downwards |
| Edge margin | Nothing closer than 0.3 to the edge |
| Overall size | Longest side between 15 and 23.4 units |
| Thinnest piece | 1.2 units, 2.1 or more for a line people should read |
| Same tone | Two parts of one tone never overlap without `clear` |
| Light | 4 to 85% of the icon is lit |
| Parts | 2 to 7, and every one can be seen |

Shapes that read heavier (squares) go to about 20 units. Lighter ones (circles, triangles) go to about 22.

## 4. Write the drawing

Create `<name>.icon.mjs`. Read `examples/invoice.icon.mjs` once before your first icon.

```js
import { box, poly, stroke } from "<this skill>/scripts/geometry.mjs"

export default {
  name: "invoice",
  parts: [
    { id: "sheet", tone: 2, shape: poly([x, y, sharp, round], …) },
    { id: "name", tone: 1, in: "sheet", shape: stroke(2.1, [6, 6], [14, 6]) },
    { id: "total", tone: 1, clear: 0.7, shape: box(x1, y1, x2, y2, sharp, round) },
  ],
}
```

- Every corner is `[x, y, sharp, round]`: its radius when the set is sharp and when it is round.
- Outer corners: about `0.4` to `3.8`. Small corners: about `0.2` to `1.6`.
- `stroke(width, …points)` draws a bent line. `circle(x, y, r)`, `oval(x, y, rx, ry)`, `ring(x, y, r, width)`, `arc(x, y, r, from, to, width)` do what they say. `join(a, b)` makes one part from two shapes. `hole(outer, inner)` cuts a shape out.
- `shape` also accepts a plain path string, for the rare curve that points cannot describe.

## 5. Check, look, fix

```bash
node <this skill>/scripts/check.mjs invoice.icon.mjs --svg invoice.svg --react invoice.tsx --sheet invoice.html
```

1. Fix every line marked `FAIL`. Move points. Do not change the limits.
2. Open the sheet, or take a screenshot of it, and look at the icon at 16 pixels. Can you still name it? If not, remove detail.
3. Squint. The lit part should be the first thing you see.

## 6. Add motion

One small move that belongs to the object: a lid lifts, a needle turns. Put it on the lit part.

```js
move: { frames: [{ transform: "none" }, { transform: "translateY(-1.5px)", offset: 0.45 }, { transform: "none" }], duration: 560, origin: "12px 12px" }
```

It starts and ends at rest, takes 400 to 900 ms, and plays once. If nothing about the object moves, leave `move` out.

## Hand over

Give the person the files, the `PASS` line, and one sentence on what the icon shows.
