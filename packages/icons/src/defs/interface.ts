import { arc, box, circle, hole, join, loop, poly, rect, ring, stroke, turn, type Vertex } from "../../../geometry/src/index.ts"
import { back, front, grow, mark, pass, pop, set, shift, spin, swing, tilt } from "../define.ts"

const icon = set("Interface")
const W = 2.7

const cog = (r: number, inner: number, teeth: number): Vertex[] => {
  const step = (Math.PI * 2) / teeth
  const at = (radius: number, a: number, lo: number, hi: number): Vertex =>
    [12 + radius * Math.sin(a), 12 - radius * Math.cos(a), lo, hi]
  return Array.from({ length: teeth }, (_, i) => {
    const a = i * step
    return [
      at(inner, a - step * 0.33, 0.1, 0.9), at(r, a - step * 0.2, 0.2, 1.2),
      at(r, a + step * 0.2, 0.2, 1.2), at(inner, a + step * 0.33, 0.1, 0.9),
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

const star = starPoints(12, 12.9, 11.2, 5.5, 5, [0.3, 1.5], [0.1, 1.2])

const heart: Vertex[] = [
  [12, 22.2, 0.3, 1.4], [22.4, 11.8, 1, 4.4], [22.4, 2.5, 2, 5.4], [13.8, 2.5, 1.4, 4.6], [12, 5.9, 0.1, 0.7],
  [10.2, 2.5, 1.4, 4.6], [1.6, 2.5, 2, 5.4], [1.6, 11.8, 1, 4.4],
]

export const interfaceIcons = [
  icon("home", "house main start dashboard",
    back("house", poly([12, 1.9, 0.3, 2.4], [21.6, 9.9, 0.3, 2.4], [21.6, 21.8, 0.4, 4.4], [2.4, 21.8, 0.4, 4.4], [2.4, 9.9, 0.3, 2.4]), { gap: ["door"] }),
    front("door", poly([8.7, 13.8, 0.3, 3.1], [15.3, 13.8, 0.3, 3.1], [15.3, 21.8, 0, 0.3], [8.7, 21.8, 0, 0.3]), { move: grow(1, 1.22, 12, 21.8) })),
  icon("search", "find magnifier lookup zoom",
    back("lens", circle(10.4, 10.4, 5.9), { only: ["duo"], move: tilt(-16, 12, 12) }),
    front("ring", ring(10.4, 10.4, 8.6, 2.5), { ink: true, touch: true, move: tilt(-16, 12, 12) }),
    front("handle", stroke(3.1, [17.5, 17.5], [21.3, 21.3]), { ink: true, move: tilt(-16, 12, 12) })),
  icon("settings", "gear cog preferences options",
    back("gear", hole(poly(...cog(10.6, 8, 8)), circle(12, 12, 4.7)), { lineGeo: poly(...cog(10.6, 8, 8)), move: spin(90) }),
    front("axle", circle(12, 12, 3.2))),
  icon("menu", "hamburger navigation lines",
    front("top", stroke(W, [2.6, 5.4], [21.4, 5.4]), { ink: true, move: grow(0.6, 1, 2.6, 5.4) }),
    back("middle", stroke(W, [2.6, 12], [21.4, 12]), { ink: true, move: grow(0.75, 1, 2.6, 12, 560, 40) }),
    front("bottom", stroke(W, [2.6, 18.6], [14.4, 18.6]), { ink: true, move: grow(1.55, 1, 2.6, 18.6, 560, 80) })),
  icon("filter", "funnel sort refine",
    front("bowl", poly([2.2, 2.6, 0.3, 2], [21.8, 2.6, 0.3, 2], [21.8, 5.4, 0.3, 1.6], [15.3, 12.4, 0.2, 1.4], [8.7, 12.4, 0.2, 1.4], [2.2, 5.4, 0.3, 1.6]), { move: shift(0, 0.8) }),
    back("spout", poly([8.8, 13.9, 0.1, 0.4], [15.2, 13.9, 0.1, 0.4], [15.2, 19, 0.3, 1.6], [8.8, 22, 0.3, 1.6]), { move: shift(0, 1.4, 560, 60) })),
  icon("close", "x cancel dismiss remove",
    back("under", stroke(W, [19.4, 4.6], [4.6, 19.4]), { ink: true, gap: ["over"], move: spin(90) }),
    front("over", stroke(W, [4.6, 4.6], [19.4, 19.4]), { ink: true, move: spin(90) })),
  icon("check", "tick done success confirm",
    back("short", stroke(W, [2.8, 12.9], [9, 19]), { ink: true, gap: ["long"], move: pop(3, 13, 300) }),
    front("long", stroke(W, [9, 19], [21.2, 5.6]), { ink: true, move: pop(9, 19, 420, 120) })),
  icon("plus", "add new create",
    back("across", stroke(W, [2.6, 12], [21.4, 12]), { ink: true, gap: ["down"], move: spin(180) }),
    front("down", stroke(W, [12, 2.6], [12, 21.4]), { ink: true, move: spin(180) })),
  icon("minus", "remove subtract less",
    front("bar", stroke(W, [2.6, 12], [21.4, 12]), { ink: true, move: grow(0.55, 1, 12, 12) })),
  icon("more", "ellipsis dots options overflow",
    back("left", circle(4.4, 12, 2.4), { ink: true, move: shift(0, -3, 480) }),
    front("centre", circle(12, 12, 2.4), { ink: true, move: shift(0, -3, 480, 70) }),
    back("right", circle(19.6, 12, 2.4), { ink: true, move: shift(0, -3, 480, 140) })),
  icon("grid", "apps dashboard tiles layout",
    front("a", box(2.2, 2.2, 11.2, 11.2, 0.3, 3), { move: grow(0.82, 0.82, 6.7, 6.7) }),
    back("b", box(12.8, 2.2, 21.8, 11.2, 0.3, 3), { move: grow(0.82, 0.82, 17.3, 6.7, 560, 50) }),
    back("c", box(2.2, 12.8, 11.2, 21.8, 0.3, 3), { move: grow(0.82, 0.82, 6.7, 17.3, 560, 50) }),
    back("d", box(12.8, 12.8, 21.8, 21.8, 0.3, 3), { move: grow(0.82, 0.82, 17.3, 17.3, 560, 100) })),
  icon("list", "bullets items rows",
    front("dots", join(box(2.2, 3.6, 5.8, 7.2, 0.2, 1.8), box(2.2, 10.2, 5.8, 13.8, 0.2, 1.8), box(2.2, 16.8, 5.8, 20.4, 0.2, 1.8)), { ink: true, move: shift(0.9, 0) }),
    back("one", stroke(W, [8.8, 5.4], [21.6, 5.4]), { ink: true, move: grow(0.72, 1, 8.8, 5.4) }),
    back("two", stroke(W, [8.8, 12], [21.6, 12]), { ink: true, move: grow(0.72, 1, 8.8, 12, 560, 50) }),
    back("three", stroke(W, [8.8, 18.6], [21.6, 18.6]), { ink: true, move: grow(0.72, 1, 8.8, 18.6, 560, 100) })),
  icon("layers", "stack levels depth",
    front("top", poly([12, 1.6, 0.3, 2.6], [22.4, 7.6, 0.2, 1.6], [12, 13.6, 0.3, 2.6], [1.6, 7.6, 0.2, 1.6]), { move: shift(0, -1.2) }),
    back("mid", stroke(2.2, [2.6, 12.3], [12, 17.6, 0.2, 1.8], [21.4, 12.3]), { ink: true }),
    back("low", stroke(2.2, [2.6, 16.5], [12, 21.8, 0.2, 1.8], [21.4, 16.5]), { ink: true, move: shift(0, 1.1) })),
  icon("sliders", "controls adjust tune equalizer",
    back("track-a", stroke(W, [2.6, 7.2], [21.4, 7.2]), { ink: true, gap: ["knob-a"] }),
    back("track-b", stroke(W, [2.6, 16.8], [21.4, 16.8]), { ink: true, gap: ["knob-b"] }),
    front("knob-a", box(12.6, 3.4, 20.2, 11, 0.5, 3.8), { move: shift(-1.1, 0) }),
    front("knob-b", box(3.8, 13, 11.4, 20.6, 0.5, 3.8), { move: shift(1.1, 0) })),
  icon("star", "favourite rate featured",
    front("whole", poly(...star), { only: ["cut", "line"], move: spin(72, 12, 12.9) }),
    front("left", poly(...star.slice(5), star[0]!, [12, 12.9]), { only: ["duo"], move: swing(9, 12, 13) }),
    back("right", poly(...star.slice(0, 6)), { only: ["duo"], gap: ["left"], move: swing(9, 12, 13) })),
  icon("heart", "love like favourite",
    front("whole", poly(...heart), { only: ["cut", "line"], move: grow(1.12, 1.12, 12, 13) }),
    front("left", poly(...heart.slice(4), [12, 22.2]), { only: ["duo"], move: grow(1.12, 1.12, 12, 13) }),
    back("right", poly(...heart.slice(0, 5)), { only: ["duo"], gap: ["left"], move: grow(1.12, 1.12, 12, 13) })),
  icon("bookmark", "save ribbon later",
    front("top", poly([4.6, 1.8, 0.4, 3.6], [19.4, 1.8, 0.4, 3.6], [19.4, 8.6, 0.1, 0.4], [4.6, 8.6, 0.1, 0.4]), { move: shift(0, -0.9) }),
    back("tail", poly([4.6, 10.1, 0.1, 0.4], [19.4, 10.1, 0.1, 0.4], [19.4, 22.2, 0.2, 1.5], [12, 17.2, 0.2, 1.4], [4.6, 22.2, 0.2, 1.5]), { move: shift(0, 0.7) })),
  icon("pin", "pushpin stick keep",
    front("head", poly([6.4, 1.8, 0.3, 1.8], [17.6, 1.8, 0.3, 1.8], [16.1, 8.8, 0.3, 2], [19.8, 14.4, 0.3, 1.6], [4.2, 14.4, 0.3, 1.6], [7.9, 8.8, 0.3, 2]), { move: shift(0, -1.8) }),
    back("needle", poly([10.6, 15.9, 0.1, 0.3], [13.4, 15.9, 0.1, 0.3], [13.4, 20.6, 0.2, 1.2], [12, 22.6, 0.2, 0.9], [10.6, 20.6, 0.2, 1.2]), { ink: true, move: shift(0, -1) })),
  icon("link", "url chain connect",
    back("under", loop(2.5, ...turn(-45, 12, 12, rect(10, 8.3, 22.4, 15.7, 0.5, 3.7))), { ink: true, gap: ["over"], move: shift(0.9, -0.9) }),
    front("over", loop(2.5, ...turn(-45, 12, 12, rect(1.6, 8.3, 14, 15.7, 0.5, 3.7))), { ink: true, move: shift(-0.9, 0.9) })),
  icon("copy", "duplicate clone",
    back("under", box(2, 2, 15.6, 15.6, 0.4, 3.6), { gap: ["over"], move: shift(1, 1) }),
    front("over", box(8.4, 8.4, 22, 22, 0.4, 3.6), { move: shift(-1, -1) })),
  icon("trash", "delete bin remove",
    front("lid", join(box(2.6, 4.2, 21.4, 7.4, 0.3, 1.6), poly([8.2, 1.6, 0.3, 1.6], [15.8, 1.6, 0.3, 1.6], [15.8, 5, 0, 0], [8.2, 5, 0, 0])), { move: tilt(-12, 3, 7.4) }),
    back("pail", poly([4.4, 8.9, 0.1, 0.4], [19.6, 8.9, 0.1, 0.4], [18.6, 22.2, 0.4, 3.2], [5.4, 22.2, 0.4, 3.2])),
    mark("ribs", "pail", join(stroke(1.8, [9.6, 12.4], [9.9, 18.6]), stroke(1.8, [14.4, 12.4], [14.1, 18.6])))),
  icon("edit", "pencil write compose modify",
    front("body", poly(...turn(45, 12, 12, [[8.5, 5.9, 0.1, 0.4], [15.5, 5.9, 0.1, 0.4], [15.5, 17, 0.2, 1.4], [12, 23.6, 0.3, 1.3], [8.5, 17, 0.2, 1.4]])), { move: tilt(-9, 3.8, 20.2) }),
    back("cap", poly(...turn(45, 12, 12, [[8.5, 0.6, 0.3, 1.9], [15.5, 0.6, 0.3, 1.9], [15.5, 4.4, 0.1, 0.4], [8.5, 4.4, 0.1, 0.4]])), { move: tilt(-9, 3.8, 20.2) }),
    back("line", stroke(2.4, [13.6, 20.8], [21.4, 20.8]), { ink: true, move: grow(0.4, 1, 13.6, 20.8) })),
  icon("share", "network send nodes",
    back("links", join(stroke(2.3, [18, 5.2], [5.6, 12]), stroke(2.3, [5.6, 12], [18, 18.8])), { ink: true, gap: ["from", "up", "down"] }),
    front("from", circle(5.6, 12, 3.7), { move: grow(0.86, 0.86, 5.6, 12) }),
    front("up", circle(18, 5.2, 3.5), { move: grow(1.16, 1.16, 18, 5.2, 560, 80) }),
    front("down", circle(18, 18.8, 3.5), { move: grow(1.16, 1.16, 18, 18.8, 560, 140) })),
  icon("info", "about details notice",
    back("disc", circle(12, 12, 10.2)),
    mark("dot", "disc", box(10.5, 5.8, 13.5, 8.8, 0.3, 1.5), { move: shift(0, -1.2) }),
    mark("stem", "disc", stroke(2.6, [12, 10.9], [12, 17.8]))),
  icon("warning", "alert caution error danger",
    back("sign", poly([12, 1.4, 0.4, 3.4], [23, 21.4, 0.4, 3.4], [1, 21.4, 0.4, 3.4]), { move: swing(5, 12, 21.4, 640) }),
    mark("stem", "sign", stroke(2.6, [12, 8.4], [12, 14.2])),
    mark("dot", "sign", box(10.5, 15.8, 13.5, 18.8, 0.3, 1.5), { move: shift(0, 0.9) })),
  icon("help", "question support faq",
    back("disc", circle(12, 12, 10.2)),
    mark("hook", "disc", stroke(2.4, [8.9, 9.4], [8.9, 6.6, 0.4, 2.8], [15.1, 6.6, 0.4, 2.8], [15.1, 11.2, 0.4, 2.2], [12, 11.2, 0.4, 1.2], [12, 14.4]), { move: swing(12, 12, 14.4, 700) }),
    mark("dot", "disc", box(10.6, 15.8, 13.4, 18.6, 0.3, 1.4))),
  icon("login", "sign in enter access",
    back("door", stroke(2.6, [12.6, 3.3], [20.7, 3.3, 0.4, 3.4], [20.7, 20.7, 0.4, 3.4], [12.6, 20.7]), { ink: true }),
    front("arrow", join(stroke(W, [1.8, 12], [14, 12]), stroke(W, [9.4, 6.9], [14.6, 12, 0, 0.4], [9.4, 17.1])), { ink: true, move: shift(2.2, 0) })),
  icon("logout", "sign out exit leave",
    back("door", stroke(2.6, [11.4, 3.3], [3.3, 3.3, 0.4, 3.4], [3.3, 20.7, 0.4, 3.4], [11.4, 20.7]), { ink: true }),
    front("arrow", join(stroke(W, [8.8, 12], [21, 12]), stroke(W, [16.2, 6.9], [21.4, 12, 0, 0.4], [16.2, 17.1])), { ink: true, move: shift(1.6, 0) })),
  icon("sidebar", "panel layout drawer",
    front("panel", poly([1.9, 3.2, 0.4, 4.2], [8.4, 3.2, 0.1, 0.4], [8.4, 20.8, 0.1, 0.4], [1.9, 20.8, 0.4, 4.2]), { move: grow(0.6, 1, 1.9, 12) }),
    back("page", poly([9.9, 3.2, 0.1, 0.4], [22.1, 3.2, 0.4, 4.2], [22.1, 20.8, 0.4, 4.2], [9.9, 20.8, 0.1, 0.4]))),
  icon("sparkle", "ai magic new generate",
    front("big", poly(...starPoints(10, 13.4, 9.2, 3.5, 4, [0.2, 0.9], [0.1, 2.6])), { move: spin(90, 10, 13.4) }),
    back("small", poly(...starPoints(19, 5, 4.2, 1.7, 4, [0.1, 0.5], [0.1, 1.2])), { move: pop(19, 5, 520, 120) })),
]
void arc; void pass
