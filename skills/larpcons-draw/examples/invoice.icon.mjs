import { box, circle, poly, stroke } from "../scripts/geometry.mjs"

// A receipt with a torn edge and two printed lines. The total lies across it like a label, with room around it.
export default {
  name: "invoice",
  parts: [
    {
      id: "sheet",
      tone: 2,
      shape: poly(
        [2.4, 1.4, 0.4, 3.6], [18.6, 1.4, 0.4, 3.6],
        [18.6, 22.4, 0.2, 0.8], [15.9, 20.2, 0.2, 0.9], [13.2, 22.4, 0.2, 0.9], [10.5, 20.2, 0.2, 0.9], [7.8, 22.4, 0.2, 0.9], [5.1, 20.2, 0.2, 0.9], [2.4, 22.4, 0.2, 0.8]
      ),
    },
    { id: "name", tone: 1, in: "sheet", shape: stroke(2.1, [6, 6.2], [14.8, 6.2]) },
    { id: "date", tone: 1, in: "sheet", shape: stroke(2.1, [6, 10], [9.6, 10]) },
    {
      id: "total",
      tone: 1,
      clear: 0.7,
      shape: box(8.2, 12.7, 22.6, 18.3, 0.4, 2.8),
      move: {
        frames: [{ transform: "none" }, { transform: "translateX(1px)", offset: 0.42 }, { transform: "none" }],
        duration: 560,
        origin: "12px 15px",
      },
    },
    { id: "coin", tone: 3, in: "total", shape: circle(18.9, 15.5, 1.25) },
  ],
}
