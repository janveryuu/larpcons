import { box, hole, poly } from "../scripts/geometry.mjs"

// A receipt with a torn edge and one printed line. The total sticks out as the front part, and the sheet leaves room for it.
export default {
  name: "invoice",
  parts: [
    {
      id: "sheet",
      tone: 2,
      shape: hole(
        poly(
          [3, 1.6, 0.5, 3.6], [18, 1.6, 0.5, 3.6], [18, 10.65, 0.1, 0.6], [9.15, 10.65, 0.3, 2.6], [9.15, 17.95, 0.3, 2.6], [18, 17.95, 0.1, 0.6],
          [18, 22.4, 0.3, 1], [15.5, 20.4, 0.2, 0.8], [13, 22.4, 0.3, 1], [10.5, 20.4, 0.2, 0.8], [8, 22.4, 0.3, 1], [5.5, 20.4, 0.2, 0.8], [3, 22.4, 0.3, 1]
        ),
        box(6.6, 5, 14.4, 7, 0.1, 1)
      ),
    },
    {
      id: "total",
      tone: 1,
      shape: box(10.5, 12, 22.4, 16.6, 0.4, 2.3),
      move: {
        frames: [{ transform: "none" }, { transform: "translateX(1.2px)", offset: 0.42 }, { transform: "none" }],
        duration: 560,
        origin: "12px 14px",
      },
    },
  ],
}
