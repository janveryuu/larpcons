import { arc, box, circle, join, path, poly, ring, stroke, type Geo, type Vertex } from "../../../geometry/src/index.ts"
import { blink, body, facet, grow, lit, on, pass, pop, set, shade, shift, swing, tilt } from "../define.ts"

const icon = set("Communication")
const dome = [[5, 3.2, 3.4, 7], [19, 3.2, 3.4, 7], [19, 11.6, 1, 5], [21.4, 18.4], [2.6, 18.4], [5, 11.6, 1, 5]] as Vertex[]
const knob = box(10, 1.2, 14, 6, 0.4, 2)
const clapper = poly([8.4, 18], [15.6, 18], [14.8, 22.8, 0.3, 2.4], [9.2, 22.8, 0.3, 2.4])
const brim = box(1.6, 15.8, 22.4, 19.2, 0.4, 1.7)
const bubble = (x: number, y: number, x2: number, y2: number, tail: number, dir: 1 | -1): Vertex[] =>
  dir === 1
    ? [[x, y, 0.5, 4.8], [x2, y, 0.5, 4.8], [x2, y2, 0.5, 4.8], [x + tail + 4.8, y2, 0.1, 0.8], [x + tail - 0.2, y2 + 4.4, 0.2, 1], [x + tail - 0.2, y2, 0.1, 0.4], [x, y2, 0.5, 4.4]]
    : [[x, y, 0.5, 4.8], [x2, y, 0.5, 4.8], [x2, y2, 0.5, 4.4], [x2 - tail + 0.2, y2, 0.1, 0.4], [x2 - tail + 0.2, y2 + 4.4, 0.2, 1], [x2 - tail - 4.8, y2, 0.1, 0.8], [x, y2, 0.5, 4.8]]

/** Handset: a thick curve with a pad at each end, both measured from one centre */
const CX = 20.6, CY = 3.4
const polar = (r: number, deg: number): [number, number] => [CX + r * Math.cos((deg * Math.PI) / 180), CY + r * Math.sin((deg * Math.PI) / 180)]
const ridge = (w: number): Geo => (ctx) => arc(CX, CY, 15.2, 98, 172, w)({ round: ctx.round })
const pad = (deg: number): Geo =>
  poly([...polar(18.2, deg - 9), 0.4, 2.6], [...polar(18.2, deg + 9), 0.4, 2.6], [...polar(10.4, deg + 14), 0.3, 2], [...polar(10.4, deg - 14), 0.3, 2])

export const communicationIcons = [
  icon("mail", "email envelope message letter",
    body("envelope", box(1.4, 3.6, 22.6, 20.4, 0.4, 3.8)),
    facet("envelope", "folds", 3, join(poly([0, 24], [0, 8], [10, 14.4], [0, 22]), poly([24, 24], [24, 8], [14, 14.4], [24, 22]))),
    lit("flap", poly([0, 0], [24, 0], [24, 5.4], [12, 14.6, 0.3, 3], [0, 5.4]), { in: "envelope", clear: 0.7, move: grow(1, 0.6, 12, 4) })),
  icon("mail-open", "email read envelope",
    shade("inside", poly([12, 1.2, 0.3, 3], [22.4, 8.6, 0.3, 1.6], [22.4, 21, 0.4, 3.6], [1.6, 21, 0.4, 3.6], [1.6, 8.6, 0.3, 1.6])),
    lit("letter", box(4.6, 4.2, 19.4, 19, 0.4, 2.2), { clear: 0.7, move: shift(0, -1.2) }),
    on("letter", "text", stroke(1.8, [8.4, 8.2], [15.6, 8.2]), { tone: 3, move: shift(0, -1.2) }),
    body("pocket", poly([1.6, 9.6, 0.2, 1], [12, 16.6, 0.3, 2.6], [22.4, 9.6, 0.2, 1], [22.4, 22.2, 0.4, 3.8], [1.6, 22.2, 0.4, 3.8]), { clear: 0.7 })),
  icon("chat", "message comment bubble talk",
    body("bubble", poly(...bubble(1.5, 2, 22.5, 17.8, 4.8, 1)), { move: grow(1.04, 1.04, 6, 21) }),
    on("bubble", "a", circle(7.2, 9.9, 1.8), { line: "ink", move: shift(0, -1.8, 480) }),
    on("bubble", "b", circle(12, 9.9, 1.8), { line: "ink", move: shift(0, -1.8, 480, 80) }),
    on("bubble", "c", circle(16.8, 9.9, 1.8), { line: "ink", move: shift(0, -1.8, 480, 160) })),
  icon("chats", "conversation messages discussion",
    body("them", poly(...bubble(7.2, 1.4, 22.8, 12.6, 3.8, -1)), { move: shift(0.9, -0.7) }),
    lit("me", poly(...bubble(1.2, 7.4, 16.6, 18.6, 3.6, 1)), { clear: 0.9, move: shift(-0.7, 0.5) }),
    on("me", "a", stroke(1.9, [5, 11.2], [12.8, 11.2]), { tone: 3, move: shift(-0.7, 0.5) }),
    on("me", "b", stroke(1.9, [5, 14.8], [9.8, 14.8]), { tone: 3, move: shift(-0.7, 0.5) })),
  icon("bell", "notification alert reminder",
    lit("knob", knob, { move: swing(12, 12, 2) }),
    shade("clapper", clapper, { move: shift(1.8, 0, 420, 90) }),
    body("dome", poly(...dome), { move: swing(12, 12, 2) }),
    facet("dome", "side", 3, path("M14.4 0H24V24H18C16 18 16.6 8 14.4 0Z"), { move: swing(12, 12, 2) }),
    lit("brim", brim, { clear: 0.7, move: swing(12, 12, 2) })),
  icon("bell-off", "mute silence notification",
    shade("clapper", clapper),
    body("knob", knob, { cut: "keep" }),
    body("dome", poly(...dome)),
    body("brim", brim, { clear: 0.7 }),
    lit("slash", stroke(2.9, [2.8, 2.4], [21.4, 21]), { clear: 1.1, move: grow(0.2, 0.2, 2.8, 2.4) })),
  icon("send", "paper plane submit share",
    shade("keel", poly([9.2, 13], [13.4, 15.2], [9.6, 20.8, 0.2, 0.8]), { cut: "skip", move: pass(7, -7) }),
    body("far", poly([22.9, 1.1, 0.2, 0.8], [14.8, 22.6, 0.3, 1.8], [10.2, 13.8, 0, 0.2]), { move: pass(7, -7) }),
    lit("wing", poly([22.9, 1.1, 0.1, 0.5], [1.4, 9.2, 0.3, 1.8], [10.2, 13.8, 0, 0.2]), { move: pass(7, -7) })),
  icon("phone", "call telephone contact",
    body("handle", ridge(5), { line: "edge", move: swing(11, 12, 12, 640) }),
    lit("ends", join(pad(171), pad(99)), { cut: "keep", line: "skip", move: swing(11, 12, 12, 640) }),
    body("near", arc(12.6, 11.4, 5, -82, -8, 2.4), { move: blink(620) }),
    shade("far", arc(12.6, 11.4, 9, -82, -8, 2.4), { move: blink(620, 90) })),
  icon("megaphone", "announce marketing promote",
    shade("grip", poly([5, 12], [9.6, 12], [11, 21.6, 0.4, 1.8], [6.4, 21.6, 0.4, 1.8])),
    body("horn", poly([1.6, 6.8, 0.4, 3.6], [8, 6.8, 0.1, 1], [17, 2.4], [17, 18.6], [8, 14.4, 0.1, 1], [1.6, 14.4, 0.4, 3.6]), { clear: 0.7 }),
    facet("horn", "cap", 1, box(0, 0, 6.2, 24, 0)),
    lit("mouth", box(15.4, 1.4, 19, 19.6, 0.4, 1.8), { clear: 0.7, move: grow(1.1, 1.06, 15.4, 10.5) }),
    body("sound", arc(17, 10.5, 5.4, -36, 36, 2.2), { move: blink(620) })),
  icon("at", "email mention address",
    body("tail", join(arc(12, 12, 9, 56, 360, 2.8), stroke(2.8, [15.7, 7], [15.7, 16.4, 0.4, 2.6], [21, 16.4, 0.4, 2.6], [21, 12])), { move: tilt(16, 12, 12) }),
    lit("ring", ring(12, 12, 5.1, 2.7), { clear: 0.0001, cut: "keep", move: grow(0.86, 0.86, 12, 12) })),
  icon("smile", "emoji happy face reaction",
    body("face", circle(12, 12, 10.4)),
    on("face", "left", box(6.6, 6.2, 9.8, 10.8, 0.4, 1.6), { line: "ink", move: grow(1, 0.15, 8.2, 8.6, 300) }),
    on("face", "right", box(14.2, 6.2, 17.4, 10.8, 0.4, 1.6), { line: "ink", move: grow(1, 0.15, 15.8, 8.6, 300) }),
    on("face", "mouth", poly([5.8, 13], [18.2, 13], [18.2, 14.4, 1, 6], [12, 20.6, 1, 6.4], [5.8, 14.4, 1, 6]), { move: grow(1, 1.12, 12, 13) })),
  icon("broadcast", "live radio signal podcast",
    shade("far", join(arc(12, 9.4, 10, -46, 46, 2.5), arc(12, 9.4, 10, 134, 226, 2.5)), { move: pop(12, 9.4, 460, 90) }),
    body("near", join(arc(12, 9.4, 6, -48, 48, 2.5), arc(12, 9.4, 6, 132, 228, 2.5)), { move: pop(12, 9.4, 460) }),
    body("mast", poly([10.7, 10, 0.2, 0.6], [13.3, 10, 0.2, 0.6], [15.4, 22.4, 0.2, 1.3], [8.6, 22.4, 0.2, 1.3]), { line: "edge" }),
    lit("lamp", circle(12, 9.4, 3), { clear: 0.7 })),
]
