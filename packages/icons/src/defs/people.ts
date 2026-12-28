import { arc, box, circle, join, poly, stroke, type Geo } from "../../../geometry/src/index.ts"
import { back, blink, front, grow, mark, pop, set, shift, swing, tilt } from "../define.ts"

const icon = set("People")
const bust = (x: number, x2: number, y: number, y2: number, k = 1): Geo =>
  poly([x, y, 1.6 * k, 6 * k], [x2, y, 1.6 * k, 6 * k], [x2, y2, 0.4, 2.6 * k], [x, y2, 0.4, 2.6 * k])
const lens: Geo = () => ["M.8 12C3.4 7.2 7.3 4.6 12 4.6C16.7 4.6 20.6 7.2 23.2 12C20.6 16.8 16.7 19.4 12 19.4C7.3 19.4 3.4 16.8 .8 12Z"]
const shield = poly([12, 1.4, 0.3, 2.4], [21.2, 4.8, 0.3, 2], [20.6, 16, 1.5, 8], [12, 23, 0.3, 2], [3.4, 16, 1.5, 8], [2.8, 4.8, 0.3, 2])

export const peopleIcons = [
  icon("user", "person account profile",
    front("head", box(7, 1.6, 17, 11.8, 2.6, 5.1), { move: shift(0, -1.1) }),
    back("body", bust(3, 21, 13.4, 22.2), { move: shift(0, 0.4) })),
  icon("users", "team people group members",
    back("head-b", box(13.4, 2.8, 21.4, 11, 2, 4.1), { gap: ["head-a"], move: shift(0.7, -0.6) }),
    back("body-b", bust(12, 23.4, 12.6, 21, 0.8), { gap: ["body-a"], move: shift(0.7, 0) }),
    front("head-a", box(4, 2.6, 13, 11.8, 2.4, 4.6), { move: shift(-0.5, -0.8) }),
    front("body-a", bust(0.8, 16.2, 13.4, 22, 0.95), { move: shift(-0.5, 0) })),
  icon("user-plus", "invite add member",
    front("head", box(4.2, 1.8, 13.8, 11.6, 2.4, 4.9)),
    back("body", bust(0.8, 17.2, 13.2, 22, 0.95)),
    front("plus", join(stroke(2.5, [19.6, 4.6], [19.6, 12]), stroke(2.5, [15.9, 8.3], [23.3, 8.3])), { ink: true, move: pop(19.6, 8.3, 480) })),
  icon("id", "card identity badge profile",
    back("card", box(1.4, 3.4, 22.6, 20.6, 0.4, 4)),
    mark("face", "card", circle(7.9, 9.5, 2.3), { move: shift(0, -0.7) }),
    mark("neck", "card", poly([4.4, 13.4, 0.8, 2.6], [11.4, 13.4, 0.8, 2.6], [11.4, 16.6, 0.2, 0.9], [4.4, 16.6, 0.2, 0.9])),
    mark("a", "card", stroke(2, [14.4, 9.4], [19, 9.4]), { move: grow(0.4, 1, 14.4, 9.4) }),
    mark("b", "card", stroke(2, [14.4, 14], [17.4, 14]), { move: grow(0.4, 1, 14.4, 14, 560, 80) })),
  icon("lock", "secure private password",
    back("shackle", stroke(2.6, [7.3, 13], [7.3, 2.9, 2.4, 4.7], [16.7, 2.9, 2.4, 4.7], [16.7, 13]), { ink: true, gap: ["body"], move: shift(0, 1) }),
    front("body", box(3.4, 10.2, 20.6, 22.2, 0.4, 4.2)),
    mark("hole", "body", box(10.7, 13.9, 13.3, 18.5, 0.3, 1.3))),
  icon("unlock", "open access unsecure",
    back("shackle", stroke(2.6, [7.3, 13], [7.3, 2.9, 2.4, 4.7], [16.7, 2.9, 2.4, 4.7], [16.7, 6.4]), { ink: true, gap: ["body"], move: shift(0, -1.2) }),
    front("body", box(3.4, 10.2, 20.6, 22.2, 0.4, 4.2)),
    mark("hole", "body", box(10.7, 13.9, 13.3, 18.5, 0.3, 1.3))),
  icon("shield", "security protect safe verified",
    back("plate", shield),
    mark("tick", "plate", stroke(2.5, [7.6, 12.2], [10.9, 15.4, 0, 0.3], [16.6, 8.8]), { move: pop(10.9, 15.4, 480) })),
  icon("eye", "view show visible watch",
    back("lid", lens, { gap: ["iris"] }),
    front("iris", circle(12, 12, 3.5), { move: {
      frames: [{ transform: "none" }, { transform: "translateX(-2.6px)", offset: 0.25 }, { transform: "translateX(2.6px)", offset: 0.65 }, { transform: "none" }],
      duration: 900, easing: "ease-in-out",
    } })),
  icon("eye-off", "hide hidden invisible",
    back("lid", lens, { gap: ["iris", "slash"] }),
    back("iris", circle(12, 12, 3.5), { gap: ["slash"] }),
    front("slash", stroke(2.6, [3, 2.8], [21, 21.2]), { ink: true, move: grow(0.2, 0.2, 3, 2.8) })),
  icon("scan", "qr focus face id",
    back("corners", join(
      stroke(2.6, [3.1, 8.2], [3.1, 3.1, 0.4, 3.4], [8.2, 3.1]), stroke(2.6, [15.8, 3.1], [20.9, 3.1, 0.4, 3.4], [20.9, 8.2]),
      stroke(2.6, [20.9, 15.8], [20.9, 20.9, 0.4, 3.4], [15.8, 20.9]), stroke(2.6, [8.2, 20.9], [3.1, 20.9, 0.4, 3.4], [3.1, 15.8])), { ink: true, move: grow(0.92, 0.92, 12, 12) }),
    front("beam", stroke(2.6, [6.6, 12], [17.4, 12]), { ink: true, move: {
      frames: [{ transform: "none" }, { transform: "translateY(-4px)", offset: 0.25 }, { transform: "translateY(4px)", offset: 0.7 }, { transform: "none" }],
      duration: 1000, easing: "ease-in-out",
    } })),
]
void arc; void blink; void swing; void tilt
