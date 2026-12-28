import { arc, box, join, poly, stroke, turn, type Vertex } from "../../../geometry/src/index.ts"
import { back, front, pass, set, shift, spin, tilt } from "../define.ts"

const icon = set("Arrows")
const W = 2.7
const sides = [["right", 0, 1, 0], ["down", 90, 0, 1], ["left", 180, -1, 0], ["up", 270, 0, -1]] as const
const r = (deg: number, ...v: Vertex[]): Vertex[] => turn(deg, 12, 12, v)

export const arrowIcons = [
  ...sides.map(([name, deg, x, y]) =>
    icon(`arrow-${name}`, `${name} direction move next`,
      back("shaft", stroke(W, ...r(deg, [2.6, 12], [20, 12])), { ink: true, gap: ["head"], move: pass(x * 7, y * 7) }),
      front("head", stroke(W, ...r(deg, [12.8, 4.4], [20.4, 12, 0, 0.5], [12.8, 19.6])), { ink: true, move: pass(x * 7, y * 7) }))),
  ...sides.map(([name, deg, x, y]) =>
    icon(`chevron-${name}`, `${name} caret expand arrow`,
      front("stroke", stroke(W, ...r(deg, [8.2, 3.8], [16.4, 12, 0, 0.6], [8.2, 20.2])), { ink: true, move: shift(x * 2.4, y * 2.4) }))),
  icon("external", "open new tab outside",
    back("frame", stroke(2.6, [10, 4.3], [3.3, 4.3, 0.4, 3.4], [3.3, 20.7, 0.4, 3.4], [19.7, 20.7, 0.4, 3.4], [19.7, 14]), { ink: true }),
    front("arrow", join(stroke(W, [10.8, 13.2], [20.4, 3.6]), stroke(W, [13.4, 3.3], [20.7, 3.3, 0, 0.5], [20.7, 10.6])), { ink: true, move: shift(1.2, -1.2) })),
  icon("refresh", "reload sync update retry",
    front("top", join(arc(12, 12, 8.4, 185, 322, W), poly([22, 2.4, 0.2, 1.1], [22, 10.2, 0.2, 1.1], [14.2, 10.2, 0.2, 1.1])), { ink: true, move: spin(180) }),
    back("bottom", join(arc(12, 12, 8.4, 5, 142, W), poly([2, 21.6, 0.2, 1.1], [2, 13.8, 0.2, 1.1], [9.8, 13.8, 0.2, 1.1])), { ink: true, move: spin(180) })),
  icon("undo", "back revert previous",
    back("path", stroke(W, [4, 8.6], [15.4, 8.6, 0.5, 5.6], [20.6, 8.6, 0.5, 5.6], [20.6, 19.8, 0.5, 5.6], [8.4, 19.8]), { ink: true, gap: ["head"], move: tilt(-14, 12, 14) }),
    front("head", stroke(W, [9.4, 2.8], [3.6, 8.6, 0, 0.5], [9.4, 14.4]), { ink: true, move: shift(-1.6, 0) })),
  icon("redo", "forward repeat next",
    back("path", stroke(W, [20, 8.6], [8.6, 8.6, 0.5, 5.6], [3.4, 8.6, 0.5, 5.6], [3.4, 19.8, 0.5, 5.6], [15.6, 19.8]), { ink: true, gap: ["head"], move: tilt(14, 12, 14) }),
    front("head", stroke(W, [14.6, 2.8], [20.4, 8.6, 0, 0.5], [14.6, 14.4]), { ink: true, move: shift(1.6, 0) })),
  icon("swap", "exchange transfer switch",
    front("out", join(stroke(W, [2.6, 7.4], [20.6, 7.4]), stroke(W, [16, 2.5], [21, 7.4, 0, 0.5])), { ink: true, move: shift(1.6, 0) }),
    back("in", join(stroke(W, [21.4, 16.6], [3.4, 16.6]), stroke(W, [8, 21.5], [3, 16.6, 0, 0.5])), { ink: true, move: shift(-1.6, 0) })),
  icon("expand", "fullscreen maximize enlarge",
    front("up", join(stroke(W, [13.6, 3.3], [20.7, 3.3, 0, 0.6], [20.7, 10.4]), stroke(W, [20.4, 3.6], [14, 10])), { ink: true, move: shift(1.1, -1.1) }),
    back("down", join(stroke(W, [10.4, 20.7], [3.3, 20.7, 0, 0.6], [3.3, 13.6]), stroke(W, [3.6, 20.4], [10, 14])), { ink: true, move: shift(-1.1, 1.1) })),
]
void box
