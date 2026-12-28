import type { Geo } from "../../geometry/src/index.ts"

export type Style = "cut" | "duo" | "line"
export type Group =
  | "Interface" | "Arrows" | "Files" | "Communication"
  | "Development" | "Media" | "People" | "Everyday"

export type Motion = {
  /** transform or opacity keyframes, played once */
  frames: Keyframe[]
  duration: number
  delay?: number
  easing?: string
  origin?: string
}

export type Part = {
  id: string
  /** 1 is the front, 2 is the back (38% in Duo) */
  tone: 1 | 2
  geo: Geo
  /** Parts that push a gap into this one */
  gap?: string[]
  /** A mark that sits on another part: cut out of it in Cut, drawn on it in Duo */
  on?: string
  /** Already a stroke, so Line fills it instead of outlining it */
  ink?: boolean
  /** Different shape for Line */
  lineGeo?: Geo
  only?: Style[]
  /** Meant to sit directly on its neighbour, so the gap check skips it */
  touch?: boolean
  move?: Motion
}

export type IconDef = { name: string; group: Group; tags: string[]; parts: Part[] }

type Extra = Omit<Part, "id" | "tone" | "geo">
export const front = (id: string, geo: Geo, x: Extra = {}): Part => ({ id, tone: 1, geo, ...x })
export const back = (id: string, geo: Geo, x: Extra = {}): Part => ({ id, tone: 2, geo, ...x })
export const mark = (id: string, on: string, geo: Geo, x: Extra = {}): Part => ({
  id, tone: 1, geo, on, ink: true, ...x,
})

export const set =
  (group: Group) =>
  (name: string, tags: string, ...parts: Part[]): IconDef => ({
    name, group, tags: tags.split(" ").filter(Boolean), parts,
  })

/* ---- motion vocabulary: every move starts and ends at rest -------------- */

const OUT = "cubic-bezier(.22,1,.36,1)"
const INOUT = "cubic-bezier(.65,0,.35,1)"
const o = (x: number, y: number): string => `${x}px ${y}px`

/** Pendulum that settles */
export const swing = (deg: number, x: number, y: number, duration = 820, delay = 0): Motion => ({
  frames: [0, 1, -0.72, 0.42, -0.18, 0].map((k) => ({ transform: `rotate(${+(deg * k).toFixed(2)}deg)` })),
  duration, delay, easing: "ease-in-out", origin: o(x, y),
})

/** Goes somewhere, waits a beat, returns */
export const shift = (x: number, y: number, duration = 560, delay = 0): Motion => ({
  frames: [
    { transform: "translate(0,0)", easing: OUT },
    { transform: `translate(${x}px,${y}px)`, offset: 0.45, easing: INOUT },
    { transform: "translate(0,0)" },
  ],
  duration, delay,
})

/** Scales from an anchor and returns */
export const grow = (sx: number, sy: number, x: number, y: number, duration = 560, delay = 0): Motion => ({
  frames: [
    { transform: "scale(1,1)", easing: OUT },
    { transform: `scale(${sx},${sy})`, offset: 0.42, easing: INOUT },
    { transform: "scale(1,1)" },
  ],
  duration, delay, origin: o(x, y),
})

/** Rotates to a pose and returns */
export const tilt = (deg: number, x: number, y: number, duration = 560, delay = 0): Motion => ({
  frames: [
    { transform: "rotate(0deg)", easing: OUT },
    { transform: `rotate(${deg}deg)`, offset: 0.42, easing: INOUT },
    { transform: "rotate(0deg)" },
  ],
  duration, delay, origin: o(x, y),
})

/** One full step of a shape that looks the same afterwards */
export const spin = (deg: number, x = 12, y = 12, duration = 720, delay = 0): Motion => ({
  frames: [{ transform: "rotate(0deg)" }, { transform: `rotate(${deg}deg)` }],
  duration, delay, easing: "cubic-bezier(.5,0,.15,1)", origin: o(x, y),
})

/** Arrives from nothing at an anchor */
export const pop = (x: number, y: number, duration = 460, delay = 0): Motion => ({
  frames: [
    { transform: "scale(0)" },
    { transform: "scale(1.12)", offset: 0.6 },
    { transform: "scale(1)" },
  ],
  duration, delay, easing: "ease-out", origin: o(x, y),
})

/** Leaves one side and enters from the other */
export const pass = (x: number, y: number, duration = 620, delay = 0): Motion => ({
  frames: [
    { transform: "translate(0,0)", opacity: 1, easing: "cubic-bezier(.6,0,.9,.4)" },
    { transform: `translate(${x}px,${y}px)`, opacity: 0, offset: 0.42, easing: "steps(1)" },
    { transform: `translate(${-x}px,${-y}px)`, opacity: 0, offset: 0.43, easing: OUT },
    { transform: "translate(0,0)", opacity: 1 },
  ],
  duration, delay,
})

/** Blinks */
export const blink = (duration = 700, delay = 0): Motion => ({
  frames: [{ opacity: 1 }, { opacity: 0, offset: 0.25 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.75 }, { opacity: 1 }],
  duration, delay, easing: "steps(1)",
})
