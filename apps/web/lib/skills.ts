export const SKILLS = [
  {
    slug: "shipcons-draw",
    name: "Draw",
    job: "Draws a new icon that matches the set.",
    detail: "Your agent learns the grid, the gap and the parts, writes the drawing as points, then runs a checker. The checker measures gaps, bounds and stroke weight, and refuses the icon until they pass.",
    ask: "Draw an icon for an invoice.",
  },
  {
    slug: "shipcons-motion",
    name: "Motion",
    job: "Picks motion that suits the moment, or none at all.",
    detail: "It starts by asking how often people will see the animation. Then it chooses what moves, for how long and on which curve, and adds the version for people who prefer less motion.",
    ask: "Animate this menu opening.",
  },
  {
    slug: "shipcons-review",
    name: "Review",
    job: "Finds what makes an interface look unfinished.",
    detail: "It reads your screens and lists what to fix, worst first, each with the file, the line and the change. It covers states, spacing, type, motion, contrast and wording.",
    ask: "Review the settings page before I ship it.",
  },
] as const
