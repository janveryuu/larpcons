import { arc, box, circle, join, place, poly, stroke, turn, type Vertex } from "../../../geometry/src/index.ts"
import { body, facet, grow, lit, on, set, shade, shift, swing, type Motion } from "../define.ts"

const icon = set("Files")
const W = 3
const sheet = poly([3.4, 1.4, 0.4, 3.8], [13, 1.4, 0, 0.6], [20.6, 9, 0, 0.6], [20.6, 22.6, 0.4, 3.8], [3.4, 22.6, 0.4, 3.8])
const fold = poly([12.8, 1.2, 0, 0.3], [20.8, 9.2, 0, 0.3], [12.8, 9.2, 0.3, 2.4])
const cover = [[1.8, 3, 0.4, 2.8], [9.4, 3, 0.3, 1.6], [12, 6, 0.3, 1.6], [22.2, 6, 0.4, 2.8]] as Vertex[]
const tray = poly([1.6, 13.4, 0.4, 1.6], [6.4, 13.4, 0.3, 1.4], [6.4, 17.4, 0.2, 1.2], [17.6, 17.4, 0.2, 1.2], [17.6, 13.4, 0.3, 1.4], [22.4, 13.4, 0.4, 1.6], [22.4, 22.4, 0.5, 4], [1.6, 22.4, 0.5, 4])
const open: Motion = {
  frames: [
    { transform: "none", easing: "cubic-bezier(.22,1,.36,1)" },
    { transform: "skewX(-9deg) scaleY(.84)", offset: 0.45, easing: "cubic-bezier(.65,0,.35,1)" },
    { transform: "none" },
  ],
  duration: 600, origin: "12px 21.6px",
}

export const fileIcons = [
  icon("folder", "directory project files",
    shade("back", poly(...cover, [22.2, 20, 0.4, 3], [1.8, 20, 0.4, 3])),
    lit("paper", box(4.6, 5.6, 19.4, 18, 0.4, 1.8), { clear: 0.6, cut: "skip", line: "skip", move: shift(0, -1.2) }),
    body("front", poly([1.2, 10, 0.4, 2.4], [22.8, 10, 0.4, 2.4], [21.8, 21.6, 0.4, 3.2], [2.2, 21.6, 0.4, 3.2]), { clear: 0.7, move: open })),
  icon("folder-plus", "new folder create directory",
    shade("back", poly(...cover, [22.2, 20, 0.4, 3], [1.8, 20, 0.4, 3])),
    body("front", poly([1.2, 8.6, 0.4, 2.4], [22.8, 8.6, 0.4, 2.4], [21.8, 21.6, 0.4, 3.2], [2.2, 21.6, 0.4, 3.2]), { clear: 0.7 }),
    on("front", "plus", join(stroke(2.6, [12, 11.2], [12, 19]), stroke(2.6, [8.1, 15.1], [15.9, 15.1])), { move: grow(1.2, 1.2, 12, 15.1) })),
  icon("file", "document page paper",
    body("sheet", sheet),
    lit("fold", fold, { in: "sheet", clear: 0.6, move: shift(-0.9, 0.9) })),
  icon("file-text", "document article text",
    body("sheet", sheet),
    lit("fold", fold, { in: "sheet", clear: 0.6 }),
    on("sheet", "a", stroke(2.1, [7.4, 13.4], [16.6, 13.4]), { move: grow(0.4, 1, 7.6, 13.4) }),
    on("sheet", "b", stroke(2.1, [7.4, 17.7], [13, 17.7]), { move: grow(0.4, 1, 7.6, 17.7, 560, 80) })),
  icon("file-code", "source script document",
    body("sheet", sheet),
    lit("fold", fold, { in: "sheet", clear: 0.6 }),
    on("sheet", "left", stroke(2.1, [10.2, 12.6], [7.2, 15.8, 0, 0.3], [10.2, 19]), { move: shift(-0.9, 0) }),
    on("sheet", "right", stroke(2.1, [13.8, 12.6], [16.8, 15.8, 0, 0.3], [13.8, 19]), { move: shift(0.9, 0) })),
  icon("archive", "box store storage",
    body("box", poly([2.8, 6], [21.2, 6], [21.2, 21.8, 0.4, 3.8], [2.8, 21.8, 0.4, 3.8])),
    on("box", "slot", box(8, 11.6, 16, 15.4, 0.4, 1.9)),
    lit("lid", box(1.4, 2.4, 22.6, 8.6, 0.4, 2.4), { clear: 0.7, move: shift(0, -1.2) })),
  icon("clipboard", "paste task list",
    body("board", box(3.2, 3, 20.8, 22.6, 0.4, 3.8)),
    on("board", "a", stroke(2.1, [7.8, 12], [16.2, 12]), { move: grow(0.4, 1, 8, 12) }),
    on("board", "b", stroke(2.1, [7.8, 16.6], [12.8, 16.6]), { move: grow(0.4, 1, 8, 16.6, 560, 80) }),
    lit("clip", poly([7.2, 4.6, 0.3, 1.4], [9.2, 4.6, 0.1, 0.6], [9.2, 1.3, 0.4, 2.4], [14.8, 1.3, 0.4, 2.4], [14.8, 4.6, 0.1, 0.6], [16.8, 4.6, 0.3, 1.4], [16.8, 8, 0.3, 1.6], [7.2, 8, 0.3, 1.6]), { clear: 0.7, move: shift(0, -0.6) }),
    on("clip", "eye", circle(12, 4.6, 1.1), { tone: 3, line: "skip", move: shift(0, -0.6) })),
  icon("download", "save get arrow",
    body("tray", tray),
    lit("arrow", join(stroke(W, [12, 2.6], [12, 12.6]), stroke(W, [6.6, 8], [12, 13.4, 0, 0.5], [17.4, 8])), { move: shift(0, 1.7) })),
  icon("upload", "send publish arrow",
    body("tray", tray),
    lit("arrow", join(stroke(W, [12, 14], [12, 4]), stroke(W, [6.6, 8.4], [12, 3, 0, 0.5], [17.4, 8.4])), { move: shift(0, -1) })),
  icon("save", "floppy disk store",
    body("disk", poly([1.8, 1.8, 0.4, 3.8], [16.6, 1.8, 0.3, 1.6], [22.2, 7.4, 0.3, 1.6], [22.2, 22.2, 0.4, 3.8], [1.8, 22.2, 0.4, 3.8])),
    on("disk", "slot", poly([7, 0, 0, 0], [15.2, 0, 0, 0], [15.2, 7.4, 0.3, 1.6], [7, 7.4, 0.3, 1.6]), { move: grow(1, 0.76, 11, 2.2) }),
    on("slot", "hole", box(11.4, 3.2, 13.4, 6, 0.2, 0.9), { tone: 3, cut: "keep", line: "skip" }),
    on("disk", "label", poly([5.8, 12.4, 0.3, 1.8], [18.2, 12.4, 0.3, 1.8], [18.2, 24, 0, 0], [5.8, 24, 0, 0]), { move: grow(1, 1.1, 12, 22) }),
    on("label", "text", stroke(1.8, [9, 16.6], [15, 16.6]), { tone: 3, cut: "keep" })),
  icon("paperclip", "attach attachment",
    body("outer", stroke(2.7, ...turn(42, 12, 12, [[7.2, 12], [7.2, 1.7, 1.4, 3.6], [14.6, 1.7, 1.4, 3.6], [14.6, 17.2, 0.4, 1.8], [10.8, 17.2, 0.4, 1.8], [10.8, 7.2]])), { move: swing(10, 12, 4) }),
    lit("inner", stroke(2.7, ...turn(42, 12, 12, [[7.2, 10], [7.2, 21.4, 1.6, 5], [17.6, 21.4, 1.6, 5], [17.6, 7]])), { cut: "keep", move: swing(10, 12, 4) })),
  icon("book", "read docs guide",
    shade("cover", poly([0.8, 5.4, 0.3, 1.6], [23.2, 5.4, 0.3, 1.6], [23.2, 22.6, 0.4, 2.2], [0.8, 22.6, 0.4, 2.2]), { cut: "skip", line: "skip" }),
    lit("left", poly([2.6, 2, 0.4, 2.2], [9.4, 2, 0.4, 2.8], [12, 4.6, 0, 0.3], [12, 20.6, 0, 0.3], [9.6, 18.8, 0.3, 2], [2.6, 18.8, 0.3, 1.2]), { clear: 0.0001, move: grow(0.86, 1, 12, 12) }),
    on("left", "text", join(stroke(1.7, [5.4, 7.4], [8.8, 7.4]), stroke(1.7, [5.4, 11.2], [8.8, 11.2])), { tone: 3 }),
    body("right", poly([21.4, 2, 0.4, 2.2], [14.6, 2, 0.4, 2.8], [12, 4.6, 0, 0.3], [12, 20.6, 0, 0.3], [14.4, 18.8, 0.3, 2], [21.4, 18.8, 0.3, 1.2]), { move: grow(0.86, 1, 12, 12) })),
  icon("note", "sticky memo write",
    body("sheet", poly([2, 2, 0.4, 4], [22, 2, 0.4, 4], [22, 14, 0, 0.8], [14, 22, 0, 0.8], [2, 22, 0.4, 4])),
    on("sheet", "a", stroke(2.1, [6.6, 7.6], [17.4, 7.6])),
    on("sheet", "b", stroke(2.1, [6.6, 12], [11.6, 12])),
    lit("curl", poly([13.8, 13.8, 0.3, 2.6], [22.2, 13.8, 0, 0.3], [13.8, 22.2, 0, 0.3]), { in: "sheet", clear: 0.7, move: shift(-1, -1) })),
  icon("inbox", "mail tray receive",
    shade("back", poly([4.8, 3.4, 0.4, 2.8], [19.2, 3.4, 0.4, 2.8], [22.4, 13, 0, 0.6], [22.4, 19, 0.4, 3], [1.6, 19, 0.4, 3], [1.6, 13, 0, 0.6])),
    lit("letter", box(6, 1.6, 18, 16, 0.4, 2), { clear: 0.7, move: shift(0, 1.6) }),
    on("letter", "text", stroke(1.9, [9.4, 5.6], [14.6, 5.6]), { tone: 3, move: shift(0, 1.6) }),
    body("front", poly([1.6, 11.6, 0.3, 1.8], [6.6, 11.6, 0.2, 1], [8.2, 15, 0.2, 1.4], [15.8, 15, 0.2, 1.4], [17.4, 11.6, 0.2, 1], [22.4, 11.6, 0.3, 1.8], [22.4, 22, 0.4, 3.8], [1.6, 22, 0.4, 3.8]), { clear: 0.7 })),
]
void arc; void place; void facet
