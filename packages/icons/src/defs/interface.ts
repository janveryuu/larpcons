import { arc, box, circle, hole, join, place, poly, rect, ring, stroke, loop, turn, type Vertex } from "../../../geometry/src/index.ts"
import { body, facet, grow, lit, on, pop, set, shade, shift, spin, swing, tilt } from "../define.ts"

const icon = set("Interface")
const W = 3

const cog = (r: number, inner: number, teeth: number): Vertex[] => {
  const step = (Math.PI * 2) / teeth
  const at = (radius: number, a: number, lo: number, hi: number): Vertex =>
    [12 + radius * Math.sin(a), 12 - radius * Math.cos(a), lo, hi]
  return Array.from({ length: teeth }, (_, i) => {
    const a = i * step
    return [
      at(inner, a - step * 0.34, 0.1, 1.2), at(r, a - step * 0.21, 0.3, 1.4),
      at(r, a + step * 0.21, 0.3, 1.4), at(inner, a + step * 0.34, 0.1, 1.2),
    ]
  }).flat()
}

/** Star points, tip first */
export const starPoints = (cx: number, cy: number, r: number, inner: number, n: number, tip: [number, number], valley: [number, number]): Vertex[] =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = (i * Math.PI) / n
    const radius = i % 2 ? inner : r
    return [cx + radius * Math.sin(a), cy - radius * Math.cos(a), ...(i % 2 ? valley : tip)] as Vertex
  })

const star = starPoints(12, 12.8, 11.4, 5.7, 5, [0.3, 1.7], [0.1, 1.4])
const heart: Vertex[] = [
  [12, 22.2, 0.3, 1.4], [22.6, 11.8, 1, 4.4], [22.6, 2.4, 2, 5.6], [13.8, 2.4, 1.4, 4.6], [12, 5.9, 0.1, 0.7],
  [10.2, 2.4, 1.4, 4.6], [1.4, 2.4, 2, 5.6], [1.4, 11.8, 1, 4.4],
]
const plate = (y: number) => poly([12, y - 6.2, 0.3, 2.6], [22.6, y, 0.3, 1.9], [12, y + 6.2, 0.3, 2.6], [1.4, y, 0.3, 1.9])
const pencil = (g: Parameters<typeof place>[0]) => place(g, { turn: 45, scale: 1.05, x: 0.3, y: -0.3 })
const pinned = (g: Parameters<typeof place>[0]) => place(g, { turn: 32, scale: 0.96, x: 0.1, y: 0.3 })

export const interfaceIcons = [
  icon("home", "house main start dashboard",
    shade("chimney", box(16.2, 3, 19.4, 9, 0.2, 0.9)),
    body("walls", poly([12, 4.6], [20.2, 11.6, 0, 0.6], [20.2, 22, 0.4, 3.6], [3.8, 22, 0.4, 3.6], [3.8, 11.6, 0, 0.6])),
    on("walls", "door", poly([9.1, 14.2, 0.3, 2.9], [14.9, 14.2, 0.3, 2.9], [14.9, 22.6, 0, 0], [9.1, 22.6, 0, 0]), { move: grow(1, 1.16, 12, 22) }),
    lit("roof", stroke(2.9, [2, 11.2], [12, 3.1, 0.2, 1.8], [22, 11.2]), { clear: 0.8, move: shift(0, -0.9) })),
  icon("search", "find magnifier lookup zoom",
    body("handle", stroke(4, [16.4, 16.4], [20.9, 20.9]), { line: "ink", move: tilt(-14, 12, 12) }),
    shade("lens", circle(10.1, 10.1, 7), { cut: "skip", line: "skip", move: tilt(-14, 12, 12) }),
    lit("ring", ring(10.1, 10.1, 8.9, 2.5), { move: tilt(-14, 12, 12) }),
    lit("glint", arc(10.1, 10.1, 4, 185, 262, 1.7), { cut: "keep", move: tilt(-14, 12, 12) })),
  icon("settings", "gear cog preferences options",
    body("gear", hole(poly(...cog(10.9, 8.5, 8)), circle(12, 12, 2.7)), { lineGeo: poly(...cog(10.9, 8.5, 8)), move: spin(90) }),
    on("gear", "hub", ring(12, 12, 5.7, 3), { move: spin(90) })),
  icon("menu", "hamburger navigation lines",
    lit("top", stroke(W, [2.8, 5], [21.2, 5]), { move: grow(0.6, 1, 2.6, 5) }),
    body("middle", stroke(W, [2.8, 12], [21.2, 12]), { move: grow(0.75, 1, 2.6, 12, 560, 40) }),
    lit("bottom", stroke(W, [2.8, 19], [14.2, 19]), { move: grow(1.55, 1, 2.6, 19, 560, 80) })),
  icon("filter", "funnel sort refine",
    body("cone", poly([2.8, 4.6, 0, 0.4], [21.2, 4.6, 0, 0.4], [21.2, 7, 0.3, 1.4], [14.9, 14, 0.3, 1.4], [14.9, 19.4, 0.3, 1.4], [9.1, 22.4, 0.3, 1.4], [9.1, 14, 0.3, 1.4], [2.8, 7, 0.3, 1.4])),
    facet("cone", "side", 3, poly([12.4, 4, 0, 0], [24, 4, 0, 0], [24, 24, 0, 0], [12.4, 24, 0, 0])),
    lit("rim", box(1.4, 1.8, 22.6, 6.2, 0.4, 2.2), { move: shift(0, 1.1) })),
  icon("close", "x cancel dismiss remove",
    body("under", stroke(W, [19.2, 4.8], [4.8, 19.2]), { move: spin(90) }),
    lit("over", stroke(W, [4.8, 4.8], [19.2, 19.2]), { clear: 0.9, move: spin(90) })),
  icon("check", "tick done success confirm",
    body("short", stroke(3.2, [2.9, 12.7], [9.2, 19]), { move: pop(3, 13, 300) }),
    lit("long", stroke(3.2, [9.1, 19], [21.1, 5.4]), { cut: "keep", move: pop(9, 19, 420, 120) })),
  icon("plus", "add new create",
    body("across", stroke(W, [2.8, 12], [21.2, 12]), { move: spin(180) }),
    lit("down", stroke(W, [12, 2.8], [12, 21.2]), { clear: 0.9, move: spin(180) })),
  icon("minus", "remove subtract less",
    lit("bar", stroke(W, [2.8, 12], [21.2, 12]), { move: grow(0.55, 1, 12, 12) })),
  icon("more", "ellipsis dots options overflow",
    lit("left", circle(4.4, 12, 2.7), { line: "ink", move: shift(0, -3, 480) }),
    body("centre", circle(12, 12, 2.7), { line: "ink", move: shift(0, -3, 480, 70) }),
    shade("right", circle(19.6, 12, 2.7), { line: "ink", move: shift(0, -3, 480, 140) })),
  icon("grid", "apps dashboard tiles layout",
    body("a", box(2, 2, 11.1, 11.1, 0.4, 3), { move: grow(0.82, 0.82, 6.5, 6.5) }),
    lit("b", circle(17.4, 6.6, 4.7), { move: grow(0.82, 0.82, 17.4, 6.6, 560, 50) }),
    shade("c", box(2, 12.9, 11.1, 22, 0.4, 3), { move: grow(0.82, 0.82, 6.5, 17.4, 560, 50) }),
    body("d", box(12.9, 12.9, 22, 22, 0.4, 3), { move: grow(0.82, 0.82, 17.4, 17.4, 560, 100) })),
  icon("list", "bullets items rows",
    lit("dots", join(box(2, 2.9, 6.2, 7.1, 0.3, 2.1), box(2, 9.9, 6.2, 14.1, 0.3, 2.1), box(2, 16.9, 6.2, 21.1, 0.3, 2.1)), { line: "ink", move: shift(0.9, 0) }),
    body("one", stroke(W, [10, 5], [21.2, 5]), { move: grow(0.72, 1, 8.8, 5) }),
    body("two", stroke(W, [10, 12], [21.2, 12]), { move: grow(0.72, 1, 8.8, 12, 560, 50) }),
    shade("three", stroke(W, [10, 19], [17, 19]), { move: grow(0.72, 1, 8.8, 19, 560, 100) })),
  icon("layers", "stack levels depth",
    shade("low", plate(16.4), { move: shift(0, 1) }),
    body("mid", plate(12), { clear: 0.9 }),
    lit("top", plate(7.6), { clear: 0.9, move: shift(0, -1.1) })),
  icon("sliders", "controls adjust tune equalizer",
    shade("track-a", stroke(3.2, [2.8, 7], [21.2, 7])),
    body("fill-a", stroke(3.2, [2.8, 7], [15, 7]), { cut: "skip", line: "skip", move: shift(-0.6, 0) }),
    shade("track-b", stroke(3.2, [2.8, 17], [21.2, 17])),
    body("fill-b", stroke(3.2, [2.8, 17], [8, 17]), { cut: "skip", line: "skip", move: shift(0.6, 0) }),
    lit("knob-a", box(11.6, 2.8, 20, 11.2, 0.6, 4.2), { clear: 0.8, move: shift(-1.6, 0) }),
    lit("knob-b", box(5, 12.8, 13.4, 21.2, 0.6, 4.2), { clear: 0.8, move: shift(1.6, 0) })),
  icon("star", "favourite rate featured",
    body("whole", poly(...star), { move: spin(72, 12, 12.8) }),
    ...[0, 2, 4, 6, 8].map((i) => {
      const [tip, valley] = [star[i]!, star[(i + 9) % 10]!]
      return facet("whole", `ray-${i}`, 1, poly([12, 12.8, 0, 0], [tip[0], tip[1], 0, 0], [valley[0], valley[1], 0, 0]), { move: spin(72, 12, 12.8) })
    })),
  icon("heart", "love like favourite",
    body("whole", poly(...heart), { move: grow(1.12, 1.12, 12, 13) }),
    facet("whole", "left", 1, poly(...heart.slice(4), [12, 22.2]), { move: grow(1.12, 1.12, 12, 13) })),
  icon("bookmark", "save ribbon later",
    body("ribbon", poly([4.6, 1.6, 0.4, 3.6], [19.4, 1.6, 0.4, 3.6], [19.4, 22.6, 0.3, 1.6], [12, 17.2, 0.2, 1.4], [4.6, 22.6, 0.3, 1.6])),
    facet("ribbon", "turn", 3, poly([12, 0], [24, 0], [24, 24], [12, 24])),
    on("ribbon", "star", poly(...starPoints(12, 9.6, 4.5, 2.2, 5, [0.1, 0.6], [0.1, 0.5])), { move: spin(72, 12, 9.6) })),
  icon("pin", "pushpin stick keep",
    body("needle", pinned(poly([10.8, 14], [13.2, 14], [13.2, 20.4, 0.1, 0.6], [12, 23.4, 0.1, 0.5], [10.8, 20.4, 0.1, 0.6])), { line: "ink", move: shift(0.6, -0.9) }),
    body("neck", pinned(poly([8.6, 3], [15.4, 3], [16.6, 14], [7.4, 14])), { move: shift(0.9, -1.4) }),
    facet("neck", "side", 3, pinned(poly([12.4, 2], [18, 2], [18, 15], [12.4, 15])), { move: shift(0.9, -1.4) }),
    lit("cap", pinned(box(6.6, 0.9, 17.4, 5, 0.4, 2)), { clear: 0.7, move: shift(0.9, -1.4) }),
    lit("skirt", pinned(box(4.8, 11.6, 19.2, 15.6, 0.4, 2)), { clear: 0.7, move: shift(0.9, -1.4) })),
  icon("link", "url chain connect",
    body("under", loop(3, ...turn(-45, 12, 12, rect(9.6, 8.2, 22, 15.8, 0.5, 3.8))), { move: shift(0.9, -0.9) }),
    lit("over", loop(3, ...turn(-45, 12, 12, rect(2, 8.2, 14.4, 15.8, 0.5, 3.8))), { clear: 0.8, move: shift(-0.9, 0.9) })),
  icon("copy", "duplicate clone",
    body("under", box(1.8, 1.8, 15.6, 15.6, 0.4, 3.8), { move: shift(1, 1) }),
    lit("over", box(7.6, 7.6, 22.2, 22.2, 0.4, 3.8), { clear: 0.9, move: shift(-1, -1) }),
    on("over", "a", stroke(1.9, [11.4, 13], [18.4, 13]), { tone: 3, move: shift(-1, -1) }),
    on("over", "b", stroke(1.9, [11.4, 16.8], [15.8, 16.8]), { tone: 3, move: shift(-1, -1) })),
  icon("trash", "delete bin remove",
    body("pail", poly([4.2, 6.4], [19.8, 6.4], [18.5, 22.4, 0.4, 3.2], [5.5, 22.4, 0.4, 3.2])),
    on("pail", "ribs", join(stroke(1.8, [9, 11.4], [9.4, 18.6]), stroke(1.8, [15, 11.4], [14.6, 18.6]))),
    shade("grip", stroke(2.1, [8.4, 5.6], [8.4, 2.4, 0.3, 2], [15.6, 2.4, 0.3, 2], [15.6, 5.6]), { move: tilt(-12, 3, 8) }),
    lit("lid", box(1.9, 4.6, 22.1, 8.4, 0.4, 1.9), { clear: 0.7, move: tilt(-12, 3, 8) })),
  icon("edit", "pencil write compose modify",
    body("shaft", pencil(box(8.5, 4, 15.5, 17.4, 0)), { move: tilt(-9, 3.8, 20.2) }),
    facet("shaft", "side", 3, pencil(box(12.6, 3, 16, 18, 0)), { move: tilt(-9, 3.8, 20.2) }),
    lit("tip", pencil(poly([8.5, 16.6], [15.5, 16.6], [12.6, 23.4, 0.2, 0.7], [11.4, 23.4, 0.2, 0.7])), { cut: "gap", move: tilt(-9, 3.8, 20.2) }),
    lit("rubber", pencil(box(8.5, 0.4, 15.5, 4.4, 0.4, 2)), { clear: 0.7, move: tilt(-9, 3.8, 20.2) }),
    body("line", stroke(2.3, [13.6, 21.3], [21.6, 21.3]), { move: grow(0.4, 1, 13.6, 21.3) })),
  icon("share", "network send nodes",
    body("links", join(stroke(2.4, [18, 5.4], [5.8, 12]), stroke(2.4, [5.8, 12], [18, 18.6]))),
    lit("from", circle(5.7, 12, 4.1), { clear: 0.8, move: grow(0.86, 0.86, 5.6, 12) }),
    lit("up", circle(18.2, 5.3, 3.9), { clear: 0.8, move: grow(1.14, 1.14, 18, 5.2, 560, 80) }),
    lit("down", circle(18.2, 18.7, 3.9), { clear: 0.8, move: grow(1.14, 1.14, 18, 18.8, 560, 140) })),
  icon("info", "about details notice",
    body("disc", circle(12, 12, 10.4)),
    on("disc", "dot", box(10.3, 5.6, 13.7, 9, 0.3, 1.7), { move: shift(0, -1.2) }),
    on("disc", "stem", stroke(2.9, [12, 11.4], [12, 18]))),
  icon("warning", "alert caution error danger",
    body("sign", poly([12, 1.2, 0.4, 3.6], [23.4, 21.8, 0.4, 3.6], [0.6, 21.8, 0.4, 3.6]), { move: swing(5, 12, 21.4, 640) }),
    on("sign", "stem", stroke(2.9, [12, 8.8], [12, 14])),
    on("sign", "dot", box(10.3, 15.8, 13.7, 19.2, 0.3, 1.7), { move: shift(0, 0.9) })),
  icon("help", "question support faq",
    body("disc", circle(12, 12, 10.4)),
    on("disc", "hook", stroke(2.6, [8.7, 9.4], [8.7, 6.5, 0.4, 2.9], [15.3, 6.5, 0.4, 2.9], [15.3, 11.1, 0.4, 2.2], [12, 11.1, 0.4, 1.2], [12, 14.2]), { move: swing(12, 12, 14.4, 700) }),
    on("disc", "dot", box(10.4, 15.8, 13.6, 19, 0.3, 1.6))),
  icon("login", "sign in enter access",
    body("door", box(9, 1.8, 22, 22.2, 0.4, 3.6)),
    facet("door", "frame", 3, box(17.6, 0, 24, 24, 0)),
    lit("arrow", join(stroke(W, [2, 12], [13.4, 12]), stroke(W, [9.2, 7], [14.4, 12, 0, 0.4], [9.2, 17])), { clear: 0.9, move: shift(1.8, 0) })),
  icon("logout", "sign out exit leave",
    body("door", box(2, 1.8, 15, 22.2, 0.4, 3.6)),
    facet("door", "frame", 3, box(0, 0, 6.4, 24, 0)),
    lit("arrow", join(stroke(W, [9.4, 12], [20.4, 12]), stroke(W, [16, 7], [21.2, 12, 0, 0.4], [16, 17])), { clear: 0.9, move: shift(1.4, 0) })),
  icon("sidebar", "panel layout drawer",
    body("window", box(1.6, 2.8, 22.4, 21.2, 0.4, 4.4)),
    lit("panel", box(1.6, 2.8, 9.6, 21.2, 0), { in: "window", move: grow(0.7, 1, 1.6, 12) }),
    on("panel", "a", stroke(1.7, [4.6, 7.4], [7, 7.4]), { tone: 3 }),
    on("panel", "b", stroke(1.7, [4.6, 11], [7, 11]), { tone: 3 })),
  icon("sparkle", "ai magic new generate",
    lit("big", poly(...starPoints(10, 13.6, 9.6, 3.7, 4, [0.2, 1], [0.1, 2.8])), { move: spin(90, 10, 13.6) }),
    body("small", poly(...starPoints(19, 5.2, 4.6, 1.8, 4, [0.1, 0.5], [0.1, 1.3])), { move: pop(19, 5, 520, 120) }),
    shade("tiny", circle(20.4, 20, 1.8), { move: pop(20.4, 20, 520, 220) })),
]
