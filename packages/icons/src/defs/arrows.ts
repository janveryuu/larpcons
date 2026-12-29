import { arc, box, join, poly, stroke, turn, type Vertex } from "../../../geometry/src/index.ts"
import { body, facet, lit, pass, set, shade, shift, spin, tilt } from "../define.ts"

const icon = set("Arrows")
const W = 3
const sides = [["right", 0, 1, 0], ["down", 90, 0, 1], ["left", 180, -1, 0], ["up", 270, 0, -1]] as const
const r = (deg: number, ...v: Vertex[]): Vertex[] => turn(deg, 12, 12, v)

export const arrowIcons = [
  ...sides.map(([name, deg, x, y]) =>
    icon(`arrow-${name}`, `${name} direction move next`,
      body("shaft", stroke(W, ...r(deg, [2.8, 12], [19, 12])), { move: pass(x * 7, y * 7) }),
      lit("head", stroke(W, ...r(deg, [12.6, 4.4], [20.4, 12, 0, 0.5], [12.6, 19.6])), { cut: "keep", move: pass(x * 7, y * 7) }))),
  ...sides.map(([name, deg, x, y]) =>
    icon(`chevron-${name}`, `${name} caret expand arrow`,
      lit("stroke", stroke(W, ...r(deg, [8, 3.8], [16.4, 12, 0, 0.6], [8, 20.2])), { move: shift(x * 2.4, y * 2.4) }))),
  icon("external", "open new tab outside",
    body("window", box(1.8, 4.6, 19.4, 22.2, 0.4, 4)),
    facet("window", "bar", 3, box(0, 0, 24, 9.4, 0)),
    lit("arrow", join(stroke(W, [10.6, 13.4], [20, 4]), stroke(W, [13, 3.2], [20.8, 3.2, 0, 0.5], [20.8, 11])), { clear: 0.9, move: shift(0.9, -0.9) })),
  icon("refresh", "reload sync update retry",
    lit("top", join(arc(12, 12, 8.6, 184, 318, W), poly([22.2, 1.8, 0.2, 1.3], [22.2, 10.4, 0.2, 1.3], [13.6, 10.4, 0.2, 1.3])), { line: "ink", move: spin(180) }),
    body("bottom", join(arc(12, 12, 8.6, 4, 138, W), poly([1.8, 22.2, 0.2, 1.3], [1.8, 13.6, 0.2, 1.3], [10.4, 13.6, 0.2, 1.3])), { line: "ink", move: spin(180) })),
  icon("undo", "back revert previous",
    body("path", stroke(W, [5, 8.6], [15.2, 8.6, 0.5, 5.6], [20.6, 8.6, 0.5, 5.6], [20.6, 19.8, 0.5, 5.6], [8.2, 19.8]), { move: tilt(-10, 12, 14) }),
    lit("head", poly([1.6, 8.6, 0.3, 1.2], [10.6, 1.6, 0.3, 1.6], [10.6, 15.6, 0.3, 1.6]), { cut: "keep", move: shift(-1.2, 0) })),
  icon("redo", "forward repeat next",
    body("path", stroke(W, [19, 8.6], [8.8, 8.6, 0.5, 5.6], [3.4, 8.6, 0.5, 5.6], [3.4, 19.8, 0.5, 5.6], [15.8, 19.8]), { move: tilt(10, 12, 14) }),
    lit("head", poly([22.4, 8.6, 0.3, 1.2], [13.4, 1.6, 0.3, 1.6], [13.4, 15.6, 0.3, 1.6]), { cut: "keep", move: shift(1.2, 0) })),
  icon("swap", "exchange transfer switch",
    lit("out", join(stroke(W, [2.8, 7.2], [20.2, 7.2]), stroke(W, [15.8, 2.3], [20.9, 7.2, 0, 0.5])), { move: shift(1.4, 0) }),
    body("in", join(stroke(W, [21.2, 16.8], [3.8, 16.8]), stroke(W, [8.2, 21.7], [3.1, 16.8, 0, 0.5])), { move: shift(-1.4, 0) })),
  icon("expand", "fullscreen maximize enlarge",
    shade("screen", box(5.6, 5.6, 18.4, 18.4, 0.4, 3), { cut: "skip", line: "skip" }),
    lit("up", join(stroke(W, [13.4, 3.2], [20.8, 3.2, 0, 0.6], [20.8, 10.6]), stroke(W, [20.2, 3.8], [13.8, 10.2])), { clear: 0.8, move: shift(1, -1) }),
    body("down", join(stroke(W, [10.6, 20.8], [3.2, 20.8, 0, 0.6], [3.2, 13.4]), stroke(W, [3.8, 20.2], [10.2, 13.8])), { clear: 0.8, move: shift(-1, 1) })),
]
