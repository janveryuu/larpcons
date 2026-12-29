import { arc, box, circle, join, poly, ring, stroke, type Geo } from "../../../geometry/src/index.ts"
import { blink, body, facet, grow, lit, on, pop, set, shade, shift, spin } from "../define.ts"

const icon = set("Media")
const speaker = poly([1.4, 7.6, 0.4, 2.4], [6, 7.6, 0.1, 0.6], [13, 2, 0.3, 1.6], [13, 22, 0.3, 1.6], [6, 16.4, 0.1, 0.6], [1.4, 16.4, 0.4, 2.4])
const dabs = [[7.2, 13.8], [7.8, 8.2], [13, 5.8], [17.6, 9.8]] as const
const around = spin(360, 12, 12, 900)

export const mediaIcons = [
  icon("play", "start video music",
    body("whole", poly([4.2, 1.4, 0.3, 3], [22.6, 12, 0.3, 3], [4.2, 22.6, 0.3, 3]), { move: shift(1.2, 0) }),
    facet("whole", "upper", 1, box(0, 0, 24, 12, 0), { move: shift(1.2, 0) })),
  icon("pause", "stop hold video",
    lit("left", box(3.8, 2.2, 10.4, 21.8, 0.4, 2.6), { move: grow(1, 0.72, 7.1, 12) }),
    body("right", box(13.6, 2.2, 20.2, 21.8, 0.4, 2.6), { move: grow(1, 0.72, 16.9, 12, 560, 90) })),
  icon("skip", "next forward track",
    body("whole", poly([2.6, 2.2, 0.3, 2.8], [17.6, 12, 0.3, 2.8], [2.6, 21.8, 0.3, 2.8]), { move: shift(1.2, 0) }),
    facet("whole", "upper", 1, box(0, 0, 24, 12, 0), { move: shift(1.2, 0) }),
    lit("bar", stroke(3.2, [20.2, 3.6], [20.2, 20.4]), { move: shift(0.7, 0) })),
  icon("camera", "photo picture capture",
    lit("hump", poly([7, 8], [8.6, 2.4, 0.4, 1.8], [15.4, 2.4, 0.4, 1.8], [17, 8]), { cut: "keep" }),
    body("case", box(1.2, 5.8, 22.8, 21.4, 0.4, 3.8), { clear: 0.7, cut: "keep" }),
    on("case", "flash", box(17.6, 8.4, 20.4, 10.4, 0.3, 1), { line: "ink" }),
    on("case", "rim", ring(12, 13.6, 5.4, 2.2), { move: grow(0.9, 0.9, 12, 13.6, 420) }),
    on("case", "glass", circle(12, 13.6, 2.2), { tone: 3, cut: "skip", line: "skip" })),
  icon("image", "picture photo gallery",
    body("frame", box(1.4, 2.6, 22.6, 21.4, 0.4, 4.2)),
    on("frame", "sun", circle(16.8, 7.8, 2.3), { move: shift(0, -1) }),
    on("frame", "far", poly([8, 24, 0, 0], [16.4, 11.6, 0.3, 2], [26, 24, 0, 0]), { tone: 3, cut: "hole", line: "skip" }),
    lit("near", poly([-2, 24, 0, 0], [8.2, 9.4, 0.3, 2], [18.6, 24, 0, 0]), { in: "frame", clear: 0.7, cut: "hole", move: grow(1, 1.08, 12, 21) })),
  icon("mic", "microphone voice record audio",
    shade("stand", join(stroke(2.6, [12, 17], [12, 22]), stroke(2.6, [7.6, 21.9], [16.4, 21.9]))),
    body("cradle", stroke(2.6, [3.8, 10], [3.8, 18.2, 1, 7.8], [20.2, 18.2, 1, 7.8], [20.2, 10]), { cut: "keep" }),
    lit("capsule", box(7.4, 1, 16.6, 15, 0.8, 4.6), { clear: 0.6, move: shift(0, -0.6) }),
    on("capsule", "grille", join(stroke(1.7, [7, 5.8], [11, 5.8]), stroke(1.7, [7, 9.4], [11, 9.4])), { tone: 3, move: shift(0, -0.6) })),
  icon("headphones", "audio listen music",
    body("band", stroke(2.9, [3.4, 15], [3.4, 2.6, 2, 8.6], [20.6, 2.6, 2, 8.6], [20.6, 15])),
    lit("left", box(1.4, 12, 8.4, 22.2, 0.5, 2.8), { clear: 0.7, move: shift(0.8, 0) }),
    facet("left", "pad-l", 3, box(6.2, 0, 24, 24, 0), { move: shift(0.8, 0) }),
    lit("right", box(15.6, 12, 22.6, 22.2, 0.5, 2.8), { clear: 0.7, move: shift(-0.8, 0) }),
    facet("right", "pad-r", 3, box(0, 0, 17.8, 24, 0), { move: shift(-0.8, 0) })),
  icon("volume", "sound speaker audio",
    body("speaker", speaker, { move: grow(0.94, 0.94, 2, 12) }),
    facet("speaker", "cone", 1, box(6, 0, 24, 24, 0), { move: grow(0.94, 0.94, 2, 12) }),
    body("near", arc(11.8, 12, 5.4, -44, 44, 2.5), { move: pop(12, 12, 420) }),
    shade("far", arc(11.8, 12, 9.4, -46, 46, 2.5), { move: pop(12, 12, 420, 90) })),
  icon("mute", "sound off silent volume",
    body("speaker", speaker),
    facet("speaker", "cone", 1, box(6, 0, 24, 24, 0)),
    body("under", stroke(2.6, [22.2, 8.8], [16.2, 15.2]), { move: spin(90, 19.2, 12) }),
    lit("over", stroke(2.6, [16.2, 8.8], [22.2, 15.2]), { clear: 0.7, cut: "keep", move: spin(90, 19.2, 12) })),
  icon("music", "song note audio",
    body("stem", join(stroke(2.6, [8.6, 18], [8.6, 4]), stroke(2.6, [20.6, 15.6], [20.6, 3]), poly([7.3, 4.4, 0.3, 1.8], [21.9, 1.4, 0.3, 1.8], [21.9, 7.2, 0, 0.3], [7.3, 10.2, 0, 0.3])), { line: "edge" }),
    lit("a", circle(5.9, 18.4, 4.2), { cut: "keep", move: shift(0, -1.2, 480) }),
    lit("b", circle(17.9, 16, 4.2), { cut: "keep", move: shift(0, -1.2, 480, 90) })),
  icon("video", "camera record film call",
    lit("lens", poly([14, 11.2], [21, 6, 0.3, 1.4], [22.9, 6, 0.3, 1.4], [22.9, 18, 0.3, 1.4], [21, 18, 0.3, 1.4], [14, 12.8]), { move: grow(1.06, 1.1, 15.4, 12) }),
    body("case", box(1.1, 4, 16.4, 20, 0.4, 4), { clear: 0.7 }),
    on("case", "rec", circle(5.7, 8.6, 1.9), { move: blink(900) }),
    on("case", "low", box(0, 15.6, 20, 24, 0), { tone: 3, cut: "skip", line: "skip" })),
  icon("palette", "colour design theme art",
    body("board", (ctx) => {
      const thumb = poly([13, 15.4, 0.6, 2.4], [19, 15.4, 0.4, 2], [16.8, 19.8, 0.4, 1.8], [13, 20, 0.6, 2.2])(ctx)
      return [circle(12, 12, 10.6)(ctx)[0]! + thumb[0]!]
    }, { move: around }),
    ...dabs.map(([x, y], i) => on("board", `dab-${i}`, circle(x, y, 2), { tone: i === 1 ? 3 : 1, line: "ink", move: around }))),
  icon("monitor", "screen display desktop computer",
    lit("foot", poly([9.6, 15], [14.4, 15], [15.2, 19.4, 0.1, 0.6], [18, 19.4, 0.4, 1.5], [18, 22.6, 0.4, 1.5], [6, 22.6, 0.4, 1.5], [6, 19.4, 0.4, 1.5], [8.8, 19.4, 0.1, 0.6]), { move: grow(1.12, 1, 12, 20) }),
    body("case", box(1.2, 1.8, 22.8, 17.4, 0.4, 3.8), { clear: 0.7 }),
    on("case", "screen", box(3.8, 4.4, 20.2, 14.8, 0.3, 1.8), { tone: 3, cut: "skip", line: "skip" }),
    on("case", "glare", poly([7, 12.2], [12.4, 6.8], [15, 6.8], [9.6, 12.2]), { cut: "skip", line: "skip" })),
]
void (0 as unknown as Geo)
