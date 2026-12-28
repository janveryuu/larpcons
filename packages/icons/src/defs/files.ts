import { box, circle, hole, join, poly, rect, stroke, turn, type Vertex } from "../../../geometry/src/index.ts"
import { back, front, grow, mark, set, shift, swing, tilt } from "../define.ts"

const icon = set("Files")
const W = 2.7
const sheet = poly([3.8, 1.8, 0.4, 4], [12.6, 1.8, 0.1, 0.4], [12.6, 9.6, 0.2, 1.4], [20.2, 9.6, 0.1, 0.4], [20.2, 22.2, 0.4, 4], [3.8, 22.2, 0.4, 4])
const fold = poly([14.1, 2.2, 0.1, 0.8], [19.8, 8.1, 0.1, 0.8], [14.1, 8.1, 0.1, 0.8])
const tab = [[2.6, 3.4, 0.3, 2.6], [9.6, 3.4, 0.3, 1.4], [12.1, 6.2, 0.3, 1.4], [21.4, 6.2, 0.3, 2.6]] as Vertex[]
const tray = stroke(2.7, [3.35, 14.6], [3.35, 20.6, 0.5, 4], [20.65, 20.6, 0.5, 4], [20.65, 14.6])

export const fileIcons = [
  icon("folder", "directory project files",
    back("back", poly(...tab, [21.4, 18, 0.3, 2], [2.6, 18, 0.3, 2]), { gap: ["front"] }),
    front("front", poly([1.6, 10.2, 0.3, 2.2], [22.4, 10.2, 0.3, 2.2], [21, 20.8, 0.3, 3], [3, 20.8, 0.3, 3]), {
      move: {
        frames: [
          { transform: "none", easing: "cubic-bezier(.22,1,.36,1)" },
          { transform: "skewX(-9deg) scaleY(.86)", offset: 0.45, easing: "cubic-bezier(.65,0,.35,1)" },
          { transform: "none" },
        ],
        duration: 600, origin: "12px 20.8px",
      },
    })),
  icon("folder-plus", "new folder create directory",
    back("body", poly(...tab, [21.4, 20.8, 0.3, 3.4], [2.6, 20.8, 0.3, 3.4])),
    mark("plus", "body", join(stroke(2.3, [12, 9.6], [12, 17.6]), stroke(2.3, [8, 13.6], [16, 13.6])), { move: grow(1.25, 1.25, 12, 13.6) })),
  icon("file", "document page paper",
    back("sheet", sheet),
    front("fold", fold, { move: shift(-0.9, 0.9) })),
  icon("file-text", "document article text",
    back("sheet", sheet),
    front("fold", fold),
    mark("a", "sheet", stroke(2, [7.6, 13.4], [16.2, 13.4]), { move: grow(0.4, 1, 7.6, 13.4) }),
    mark("b", "sheet", stroke(2, [7.6, 17.6], [13.2, 17.6]), { move: grow(0.4, 1, 7.6, 17.6, 560, 80) })),
  icon("file-code", "source script document",
    back("sheet", sheet),
    front("fold", fold),
    mark("left", "sheet", stroke(2, [10.4, 12.6], [7.6, 15.6, 0, 0.3], [10.4, 18.6]), { move: shift(-0.9, 0) }),
    mark("right", "sheet", stroke(2, [13.6, 12.6], [16.4, 15.6, 0, 0.3], [13.6, 18.6]), { move: shift(0.9, 0) })),
  icon("archive", "box store storage",
    front("lid", box(1.8, 3, 22.2, 8.2, 0.3, 2), { move: shift(0, -1.3) }),
    back("box", poly([3.2, 9.7, 0.1, 0.4], [20.8, 9.7, 0.1, 0.4], [20.8, 21.4, 0.4, 3.6], [3.2, 21.4, 0.4, 3.6])),
    mark("slot", "box", stroke(2.2, [9.2, 13.4], [14.8, 13.4]))),
  icon("clipboard", "paste task list",
    back("board", box(3.8, 3.6, 20.2, 22.2, 0.4, 4), { gap: ["clip"] }),
    front("clip", box(7.8, 1.6, 16.2, 6.8, 0.3, 2.2), { move: shift(0, -0.9) }),
    mark("a", "board", stroke(2, [8, 12.4], [16, 12.4]), { move: grow(0.4, 1, 8, 12.4) }),
    mark("b", "board", stroke(2, [8, 16.8], [13, 16.8]), { move: grow(0.4, 1, 8, 16.8, 560, 80) })),
  icon("download", "save get arrow",
    back("tray", tray, { ink: true }),
    front("arrow", join(stroke(W, [12, 2], [12, 14.4]), stroke(W, [6.4, 9.6], [12, 15.2, 0, 0.5], [17.6, 9.6])), { ink: true, move: shift(0, 1.9) })),
  icon("upload", "send publish arrow",
    back("tray", tray, { ink: true }),
    front("arrow", join(stroke(W, [12, 16.4], [12, 4]), stroke(W, [6.4, 8.8], [12, 3.2, 0, 0.5], [17.6, 8.8])), { ink: true, move: shift(0, -1.6) })),
  icon("save", "floppy disk store",
    back("disk", poly([2.2, 2.2, 0.4, 3.8], [16.8, 2.2, 0.3, 2], [21.8, 7.2, 0.3, 2], [21.8, 21.8, 0.4, 3.8], [2.2, 21.8, 0.4, 3.8]), { gap: ["label", "slot"] }),
    front("label", poly([7, 13.4, 0.3, 1.8], [17, 13.4, 0.3, 1.8], [17, 21.8, 0, 0.3], [7, 21.8, 0, 0.3]), { move: grow(1, 1.14, 12, 21.8) }),
    front("slot", poly([7, 2.2, 0, 0.3], [14.4, 2.2, 0, 0.3], [14.4, 7.4, 0.3, 1.6], [7, 7.4, 0.3, 1.6]), { move: grow(1, 0.72, 11, 2.2) })),
  icon("paperclip", "attach attachment",
    front("clip", stroke(2.4, ...turn(42, 12, 12, [[16.6, 6.4], [16.6, 21.2, 1.6, 4.6], [7.4, 21.2, 1.6, 4.6], [7.4, 2, 1.2, 3.4], [14.2, 2, 1.2, 3.4], [14.2, 17.4, 0.4, 1.6], [10.8, 17.4, 0.4, 1.6], [10.8, 7]])), { ink: true, move: swing(10, 12, 4) })),
  icon("book", "read docs guide",
    front("left", poly([1.8, 3.2, 0.3, 2.6], [11.2, 5.4, 0.1, 0.5], [11.2, 21.4, 0.1, 0.5], [1.8, 19.2, 0.3, 2.2]), { move: grow(0.8, 1, 11.2, 12) }),
    back("right", poly([22.2, 3.2, 0.3, 2.6], [12.8, 5.4, 0.1, 0.5], [12.8, 21.4, 0.1, 0.5], [22.2, 19.2, 0.3, 2.2]), { move: grow(0.8, 1, 12.8, 12) })),
  icon("note", "sticky memo write",
    back("sheet", poly([2.4, 2.4, 0.4, 4], [21.6, 2.4, 0.4, 4], [21.6, 12.8, 0.1, 0.4], [12.8, 12.8, 0.2, 2], [12.8, 21.6, 0.1, 0.4], [2.4, 21.6, 0.4, 4])),
    front("curl", poly([14.3, 14.3, 0.2, 1.6], [21.4, 14.3, 0.1, 0.8], [14.3, 21.4, 0.1, 0.8]), { move: shift(-1, -1) })),
  icon("inbox", "mail tray receive",
    back("tray", poly([5.6, 3.2, 0.4, 2.8], [18.4, 3.2, 0.4, 2.8], [22.2, 12, 0.1, 0.4], [16.8, 12, 0.2, 1], [15, 15.4, 0.2, 1.4], [9, 15.4, 0.2, 1.4], [7.2, 12, 0.2, 1], [1.8, 12, 0.1, 0.4])),
    front("front", poly([1.8, 13.5, 0.1, 0.4], [6.3, 13.5, 0.2, 1], [8.1, 16.9, 0.2, 1.4], [15.9, 16.9, 0.2, 1.4], [17.7, 13.5, 0.2, 1], [22.2, 13.5, 0.1, 0.4], [22.2, 21.2, 0.4, 3.8], [1.8, 21.2, 0.4, 3.8]), { move: shift(0, 0.8) })),
]
void circle; void hole; void rect; void tilt
