import { arc, box, circle, join, path, poly, stroke, type Geo } from "../../../geometry/src/index.ts"
import { body, facet, grow, lit, on, pop, set, shade, shift, type Motion } from "../define.ts"

const icon = set("People")
const bust = (x: number, x2: number, y: number, y2: number, k = 1): Geo =>
  poly([x, y, 1.6 * k, 6.4 * k], [x2, y, 1.6 * k, 6.4 * k], [x2, y2, 0.4, 3 * k], [x, y2, 0.4, 3 * k])
const lens = path("M.5 12C3.2 6.9 7.2 4.2 12 4.2C16.8 4.2 20.8 6.9 23.5 12C20.8 17.1 16.8 19.8 12 19.8C7.2 19.8 3.2 17.1 .5 12Z")
const guard = (d: number): Geo => poly([12, 0.9 + d * 1.2, 0.3, 2.4], [22 - d, 4.6 + d * 0.8, 0.3, 2], [21.2 - d, 16.4 - d * 0.3, 1.5, 8], [12, 23.3 - d * 1.2, 0.3, 2], [2.8 + d, 16.4 - d * 0.3, 1.5, 8], [2 + d, 4.6 + d * 0.8, 0.3, 2])
const look: Motion = {
  frames: [{ transform: "none" }, { transform: "translateX(-2.2px)", offset: 0.25 }, { transform: "translateX(2.2px)", offset: 0.65 }, { transform: "none" }],
  duration: 900, easing: "ease-in-out",
}
const hasp = (end: number): Geo => stroke(3, [7, 14], [7, 2.7, 2.4, 5], [17, 2.7, 2.4, 5], [17, end])
const chest = [
  body("case", box(2.6, 9.4, 21.4, 22.6, 0.4, 4), { clear: 0.7 }),
  on("case", "keyhole", join(circle(12, 14.6, 2.3), box(10.8, 14.6, 13.2, 19.2, 0.2, 1.1)), { line: "ink" }),
]

export const peopleIcons = [
  icon("user", "person account profile",
    body("shoulders", bust(2.4, 21.6, 12.6, 22.6), { move: shift(0, 0.3) }),
    lit("head", box(6.4, 1.2, 17.6, 12.4, 2.8, 5.6), { clear: 0.8, move: shift(0, -0.8) })),
  icon("users", "team people group members",
    shade("back-body", bust(11, 23.4, 11.4, 20.8, 0.85), { move: shift(0.7, 0) }),
    body("back-head", box(12.8, 2, 21.4, 10.6, 2.2, 4.3), { clear: 0.6, move: shift(0.7, -0.6) }),
    body("front-body", bust(0.6, 17.4, 13, 22.6, 0.95), { clear: 0.8, move: shift(-0.5, 0) }),
    lit("front-head", box(4, 2.8, 14, 12.8, 2.5, 5), { clear: 0.8, move: shift(-0.5, -0.8) })),
  icon("user-plus", "invite add member",
    body("shoulders", bust(0.6, 18, 13, 22.6, 0.95)),
    lit("head", box(4, 1.6, 14.6, 12.2, 2.6, 5.3), { clear: 0.8 }),
    lit("plus", join(stroke(2.7, [19.4, 4.2], [19.4, 11.8]), stroke(2.7, [15.6, 8], [23.2, 8])), { clear: 0.8, move: pop(19.4, 8, 480) })),
  icon("id", "card identity badge profile",
    lit("clip", box(8.8, 1.4, 15.2, 8, 0.4, 1.8)),
    body("card", box(1.2, 4.2, 22.8, 21.8, 0.4, 3.8), { clear: 0.7 }),
    on("card", "face", circle(7.8, 10.7, 2.5), { move: shift(0, -0.5) }),
    on("card", "neck", poly([3.9, 14.4, 0.8, 2.8], [11.7, 14.4, 0.8, 2.8], [11.7, 18.2, 0.2, 1.1], [3.9, 18.2, 0.2, 1.1])),
    on("card", "a", stroke(2.1, [14.6, 11], [19, 11]), { move: grow(0.4, 1, 14.4, 11) }),
    on("card", "b", stroke(2.1, [14.6, 15.6], [17.2, 15.6]), { move: grow(0.4, 1, 14.4, 15.6, 560, 80) })),
  icon("lock", "secure private password",
    lit("hasp", hasp(14), { move: shift(0, 1) }), ...chest),
  icon("unlock", "open access unsecure",
    lit("hasp", hasp(6.6), { move: shift(0, -0.8) }), ...chest),
  icon("shield", "security protect safe verified",
    shade("rim", guard(0)),
    body("plate", guard(2.4), { cut: "skip", line: "skip" }),
    on("rim", "tick", stroke(2.8, [7.4, 12.2], [10.8, 15.5, 0, 0.3], [16.8, 8.7]), { move: pop(10.9, 15.4, 480) })),
  icon("eye", "view show visible watch",
    body("white", lens),
    lit("iris", circle(12, 12, 4.8), { clear: 0.8, move: look }),
    on("iris", "pupil", circle(12, 12, 2), { tone: 3, cut: "keep", move: look })),
  icon("eye-off", "hide hidden invisible",
    shade("white", lens),
    body("iris", circle(12, 12, 4.6), { clear: 0.8 }),
    lit("slash", stroke(2.9, [3.4, 2.8], [20.6, 21.2]), { clear: 1.1, move: grow(0.2, 0.2, 3, 2.8) })),
  icon("scan", "qr focus face id",
    body("corners", join(
      stroke(2.9, [3, 8.4], [3, 3, 0.4, 3.6], [8.4, 3]), stroke(2.9, [15.6, 3], [21, 3, 0.4, 3.6], [21, 8.4]),
      stroke(2.9, [21, 15.6], [21, 21, 0.4, 3.6], [15.6, 21]), stroke(2.9, [8.4, 21], [3, 21, 0.4, 3.6], [3, 15.6])), { move: grow(0.92, 0.92, 12, 12) }),
    shade("glow", box(6.8, 6.8, 17.2, 17.2, 0.3, 2.2), { cut: "skip", line: "skip" }),
    lit("beam", stroke(2.9, [5.4, 12], [18.6, 12]), { clear: 0.7, move: {
      frames: [{ transform: "none" }, { transform: "translateY(-3.4px)", offset: 0.25 }, { transform: "translateY(4px)", offset: 0.7 }, { transform: "none" }],
      duration: 1000, easing: "ease-in-out",
    } })),
]
void arc; void facet
