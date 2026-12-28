import { arc, box, circle, hole, join, poly, ring, stroke, turn, type Geo, type Vertex } from "../../../geometry/src/index.ts"
import { back, blink, front, grow, mark, pass, pop, set, shift, swing, tilt } from "../define.ts"

const icon = set("Communication")
const bell = [[5, 3.4, 3.4, 6.8], [19, 3.4, 3.4, 6.8], [19, 11.8, 1, 5], [21.8, 18, 0.3, 1.8], [2.2, 18, 0.3, 1.8], [5, 11.8, 1, 5]] as Vertex[]
const knob = box(10.4, 1.4, 13.6, 5, 0.3, 1.6)
const clapper = poly([8, 19.5, 0.1, 0.6], [16, 19.5, 0.1, 0.6], [14.6, 22.6, 0.3, 2.2], [9.4, 22.6, 0.3, 2.2])
const bubble = (x: number, y: number, x2: number, y2: number, tail: number, dir: 1 | -1): Vertex[] =>
  dir === 1
    ? [[x, y, 0.5, 4.6], [x2, y, 0.5, 4.6], [x2, y2, 0.5, 4.6], [x + tail + 4.6, y2, 0.1, 0.8], [x + tail - 0.2, y2 + 4.2, 0.2, 1], [x + tail - 0.2, y2, 0.1, 0.4], [x, y2, 0.5, 4.2]]
    : [[x, y, 0.5, 4.6], [x2, y, 0.5, 4.6], [x2, y2, 0.5, 4.2], [x2 - tail + 0.2, y2, 0.1, 0.4], [x2 - tail + 0.2, y2 + 4.2, 0.2, 1], [x2 - tail - 4.6, y2, 0.1, 0.8], [x, y2, 0.5, 4.6]]

/** Handset: a thick curve with a pad at each end, both measured from one centre */
const CX = 20.6, CY = 3.4
const polar = (r: number, deg: number): [number, number] => [CX + r * Math.cos((deg * Math.PI) / 180), CY + r * Math.sin((deg * Math.PI) / 180)]
const ridge = (w: number): Geo => (ctx) => arc(CX, CY, 15, 100, 170, w)({ round: ctx.round })
const pad = (deg: number): Geo =>
  poly([...polar(18.2, deg - 10), 0.4, 2.4], [...polar(18.2, deg + 10), 0.4, 2.4], [...polar(10.4, deg + 15), 0.3, 1.8], [...polar(10.4, deg - 15), 0.3, 1.8])

export const communicationIcons = [
  icon("mail", "email envelope message letter",
    back("envelope", box(1.8, 4, 22.2, 20, 0.4, 4), { gap: ["flap"] }),
    front("flap", poly([1.8, 4, 0.4, 3.4], [22.2, 4, 0.4, 3.4], [22.2, 6.2, 0.2, 1.4], [12, 13.2, 0.3, 2.6], [1.8, 6.2, 0.2, 1.4]), { move: grow(1, 0.55, 12, 4) })),
  icon("mail-open", "email read envelope",
    back("pocket", poly([1.8, 9, 0.2, 1.2], [12, 16.4, 0.3, 2.4], [22.2, 9, 0.2, 1.2], [22.2, 22, 0.4, 4], [1.8, 22, 0.4, 4]), { gap: ["letter"] }),
    front("letter", poly([5, 1.8, 0.4, 3], [19, 1.8, 0.4, 3], [19, 9.4, 0.1, 0.6], [12, 14.5, 0.3, 2.2], [5, 9.4, 0.1, 0.6]), { move: shift(0, -1.2) })),
  icon("chat", "message comment bubble talk",
    back("bubble", poly(...bubble(1.8, 2.4, 22.2, 17.6, 4.8, 1)), { move: grow(1.04, 1.04, 6, 21) }),
    mark("a", "bubble", circle(7.2, 10, 1.6), { move: shift(0, -1.8, 480) }),
    mark("b", "bubble", circle(12, 10, 1.6), { move: shift(0, -1.8, 480, 80) }),
    mark("c", "bubble", circle(16.8, 10, 1.6), { move: shift(0, -1.8, 480, 160) })),
  icon("chats", "conversation messages discussion",
    back("them", poly(...bubble(6.6, 1.8, 22.4, 12.4, 3.8, -1)), { gap: ["me"], move: shift(0.9, -0.7) }),
    front("me", poly(...bubble(1.6, 8.4, 15.6, 18.4, 3.6, 1)), { move: shift(-0.7, 0.5) })),
  icon("bell", "notification alert reminder",
    back("body", join(poly(...bell), knob), { move: swing(12, 12, 2) }),
    front("clapper", clapper, { move: shift(1.8, 0, 420, 90) })),
  icon("bell-off", "mute silence notification",
    back("body", join(poly(...bell), knob), { gap: ["slash"] }),
    back("clapper", clapper, { gap: ["slash"] }),
    front("slash", stroke(2.6, [2.8, 2.4], [21.4, 21]), { ink: true, move: grow(0.2, 0.2, 2.8, 2.4) })),
  icon("send", "paper plane submit share",
    front("wing", poly([20.9, 1.6, 0.2, 1.1], [1.2, 9.2, 0.2, 1.6], [9.6, 13.4, 0.1, 0.6]), { move: pass(7, -7) }),
    back("fold", poly([22.4, 3.1, 0.2, 1.1], [14.8, 22.8, 0.2, 1.6], [10.6, 14.4, 0.1, 0.6]), { move: pass(7, -7) })),
  icon("phone", "call telephone contact",
    front("handset", join(ridge(4.6), pad(170), pad(100)), { move: swing(11, 12, 12, 640) }),
    back("wave", arc(12.4, 11.6, 8.7, -80, -10, 2.4), { ink: true, move: blink(620) })),
  icon("megaphone", "announce marketing promote",
    front("horn", poly([9.6, 6.4, 0.1, 0.5], [18.2, 2, 0.3, 1.6], [18.2, 18.6, 0.3, 1.6], [9.6, 14.2, 0.1, 0.5]), { move: grow(1.08, 1.12, 9.6, 10.3) }),
    back("cap", poly([1.8, 6.4, 0.4, 3.9], [8.1, 6.4, 0.1, 0.5], [8.1, 14.2, 0.1, 0.5], [1.8, 14.2, 0.4, 3.9])),
    back("grip", poly([4, 15.7, 0.1, 0.4], [8.1, 15.7, 0.1, 0.4], [9.6, 22.2, 0.3, 1.6], [5.4, 22.2, 0.3, 1.6])),
    back("sound", stroke(2.4, [21.5, 7.6], [21.5, 13]), { ink: true, move: blink(620) })),
  icon("at", "email mention address",
    front("ring", ring(12, 12, 4.8, 2.4), { ink: true, move: grow(0.86, 0.86, 12, 12) }),
    back("tail", join(arc(12, 12, 8.9, 58, 360, 2.5), stroke(2.5, [15.6, 7], [15.6, 16.4, 0.4, 2.6], [20.9, 16.4, 0.4, 2.6], [20.9, 12])), { ink: true, gap: ["ring"], move: tilt(16, 12, 12) })),
  icon("smile", "emoji happy face reaction",
    back("face", circle(12, 12, 10.2)),
    mark("left", "face", box(7, 7, 9.6, 10.8, 0.3, 1.3), { move: grow(1, 0.15, 8.3, 9, 300) }),
    mark("right", "face", box(14.4, 7, 17, 10.8, 0.3, 1.3), { move: grow(1, 0.15, 15.7, 9, 300) }),
    mark("mouth", "face", arc(12, 11.8, 5, 22, 158, 2.2), { move: shift(0, 0.7) })),
  icon("broadcast", "live radio signal podcast",
    front("mast", join(circle(12, 9.4, 2.8), poly([10.7, 13.4, 0.2, 1], [13.3, 13.4, 0.2, 1], [14.6, 22, 0.2, 1.2], [9.4, 22, 0.2, 1.2])), { ink: true }),
    back("near", join(arc(12, 9.4, 6, -46, 46, 2.3), arc(12, 9.4, 6, 134, 226, 2.3)), { ink: true, move: pop(12, 9.4, 460) }),
    back("far", join(arc(12, 9.4, 9.7, -44, 44, 2.3), arc(12, 9.4, 9.7, 136, 224, 2.3)), { ink: true, move: pop(12, 9.4, 460, 90) })),
]
void hole
