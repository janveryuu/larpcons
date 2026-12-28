import { box, poly } from "../scripts/geometry.mjs"

// A sheet with a torn bottom edge, and the total lifted out as the front part.
export default {
  name: "invoice",
  parts: [
    {
      id: "sheet",
      tone: 2,
      shape: poly(
        [3.6, 1.6, 0.5, 4], [20.4, 1.6, 0.5, 4], [20.4, 10.65, 0.1, 0.6], [3.6, 10.65, 0.1, 0.6]
      ),
    },
    {
      id: "stub",
      tone: 2,
      shape: poly(
        [3.6, 17.35, 0.1, 0.6], [20.4, 17.35, 0.1, 0.6], [20.4, 22.4, 0.3, 1.2], [16.2, 20.4, 0.2, 0.8],
        [12, 22.4, 0.3, 1.2], [7.8, 20.4, 0.2, 0.8], [3.6, 22.4, 0.3, 1.2]
      ),
    },
    {
      id: "total",
      tone: 1,
      shape: box(1.6, 12, 22.4, 16, 0.4, 2),
      move: {
        frames: [{ transform: "none" }, { transform: "scaleX(0.86)", offset: 0.42 }, { transform: "none" }],
        duration: 560,
        origin: "12px 14px",
      },
    },
  ],
}
