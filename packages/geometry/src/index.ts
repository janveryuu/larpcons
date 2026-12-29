/**
 * Every Larpcons shape is described once, as points with a radius range.
 * `round` (0 to 1) picks where in that range each corner sits, so one drawing
 * covers sharp to soft. The point count never changes with `round`, which is
 * what lets the display font interpolate.
 */

/** x, y, radius at round 0, radius at round 1 */
export type Vertex = readonly [x: number, y: number, min?: number, max?: number]

export type Ctx = {
  /** 0 is sharp, 1 is round */
  round: number
  /** Set for the Line style: strokes drawn at this width instead of their own */
  line?: number
}

/** Even-odd subpaths. Separate entries are united. `ink` marks shapes that are already a stroke. */
export type Geo = ((ctx: Ctx) => string[]) & { ink?: true }
const ink = (g: (ctx: Ctx) => string[]): Geo => Object.assign(g, { ink: true as const })

type Pt = [number, number]

const num = (n: number): string => String(Math.round(n * 1000) / 1000 || 0)
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t
const range = (v: Vertex, round: number): number =>
  lerp(v[2] ?? 0, v[3] ?? v[2] ?? 0, round)

/** Closed polygon with circular corners. Radii are absolute here. */
export function roundedPath(points: readonly (readonly [number, number, number])[]): string {
  const n = points.length
  let d = ""
  for (let i = 0; i < n; i++) {
    const prev = points[(i + n - 1) % n]!
    const at = points[i]!
    const next = points[(i + 1) % n]!
    const la = Math.hypot(prev[0] - at[0], prev[1] - at[1]) || 1e-6
    const lb = Math.hypot(next[0] - at[0], next[1] - at[1]) || 1e-6
    const a: Pt = [(prev[0] - at[0]) / la, (prev[1] - at[1]) / la]
    const b: Pt = [(next[0] - at[0]) / lb, (next[1] - at[1]) / lb]
    const half = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) / 2
    const tan = Math.tan(half)
    const reach = Math.min(at[2] / tan, la / 2, lb / 2)
    const r = Math.min(reach * tan, 999)
    const sweep = a[0] * b[1] - a[1] * b[0] < 0 ? 1 : 0
    d += `${i ? "L" : "M"}${num(at[0] + a[0] * reach)} ${num(at[1] + a[1] * reach)}`
    if (r > 0.004) {
      d += `A${num(r)} ${num(r)} 0 0 ${sweep} ${num(at[0] + b[0] * reach)} ${num(at[1] + b[1] * reach)}`
    }
  }
  return `${d}Z`
}

/** Offsets a skeleton into an outline. Corner radii grow outside and shrink inside. */
export function strokeOutline(
  points: readonly Vertex[],
  width: number,
  round: number,
  closed = false
): string {
  const n = points.length
  const h = width / 2
  const dir = (a: Vertex, b: Vertex): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
  }
  const side = (k: 1 | -1): [number, number, number][] =>
    points.map((at, i) => {
      const prev = closed ? points[(i + n - 1) % n] : points[i - 1]
      const next = closed ? points[(i + 1) % n] : points[i + 1]
      const into = prev ? dir(prev, at) : dir(at, next!)
      const out = next ? dir(at, next) : into
      const m: Pt = [-(into[1] + out[1]) * k, (into[0] + out[0]) * k]
      const s = (2 / (m[0] ** 2 + m[1] ** 2)) * h
      const isEnd = !closed && (!prev || !next)
      const turn = (into[0] * out[1] - into[1] * out[0]) * k
      const base = range(at, round)
      const r = isEnd ? round * h : turn > 0 ? Math.max(0, base - h) : base + Math.min(base, h)
      return [at[0] + m[0] * s, at[1] + m[1] * s, r]
    })
  const left = side(1)
  const right = side(-1).reverse()
  return closed ? roundedPath(left) + roundedPath(right) : roundedPath([...left, ...right])
}

/* ---- drawing vocabulary ------------------------------------------------ */

/** Filled polygon */
export const poly =
  (...v: Vertex[]): Geo =>
  ({ round }) => [roundedPath(v.map((p) => [p[0], p[1], range(p, round)] as const))]

/** Filled box from corner to corner */
export const box = (x: number, y: number, x2: number, y2: number, min = 0.3, max = min): Geo =>
  poly([x, y, min, max], [x2, y, min, max], [x2, y2, min, max], [x, y2, min, max])

/** Open stroke */
export const stroke =
  (width: number, ...v: Vertex[]): Geo =>
  ink(({ round, line }) => [strokeOutline(v, line ?? width, round)])

/** Closed stroke */
export const loop =
  (width: number, ...v: Vertex[]): Geo =>
  ink(({ round, line }) => [strokeOutline(v, line ?? width, round, true)])

const circlePath = (x: number, y: number, r: number): string =>
  `M${num(x - r)} ${num(y)}a${num(r)} ${num(r)} 0 1 0 ${num(2 * r)} 0a${num(r)} ${num(r)} 0 1 0 ${num(-2 * r)} 0Z`

export const circle =
  (x: number, y: number, r: number): Geo =>
  () => [circlePath(x, y, r)]

/** Ring measured from its outer edge */
export const ring =
  (x: number, y: number, r: number, width: number): Geo =>
  ink(({ line }) => [circlePath(x, y, r) + circlePath(x, y, r - (line ?? width))])

/** Circular stroke from angle a to b, in degrees clockwise from 3 o'clock */
export const arc =
  (x: number, y: number, r: number, a: number, b: number, width: number): Geo =>
  ink(({ round, line }) => {
    const h = (line ?? width) / 2
    const at = (radius: number, deg: number): string => {
      const t = (deg * Math.PI) / 180
      return `${num(x + radius * Math.cos(t))} ${num(y + radius * Math.sin(t))}`
    }
    const large = b - a > 180 ? 1 : 0
    const cap = (deg: number, to: string): string =>
      round < 0.02 ? `L${to}` : `A${num(h * round)} ${num(h)} ${num(deg + 90)} 0 1 ${to}`
    return [
      `M${at(r + h, a)}A${num(r + h)} ${num(r + h)} 0 ${large} 1 ${at(r + h, b)}` +
        `${cap(b, at(r - h, b))}A${num(r - h)} ${num(r - h)} 0 ${large} 0 ${at(r - h, a)}` +
        `${cap(a, at(r + h, a))}Z`,
    ]
  })

/** Unites shapes */
export const join =
  (...g: Geo[]): Geo => {
    const all = (ctx: Ctx): string[] => g.flatMap((f) => f(ctx))
    return g.every((f) => f.ink) ? ink(all) : all
  }

/** Cuts a hole. The hole must sit fully inside the first shape. */
export const hole =
  (outer: Geo, ...inner: Geo[]): Geo =>
  (ctx) => {
    const [first, ...rest] = outer(ctx)
    return [first + inner.flatMap((f) => f(ctx)).join(""), ...rest]
  }

/** Rotates points before they become a shape */
export const turn = (deg: number, cx: number, cy: number, v: Vertex[]): Vertex[] => {
  const t = (deg * Math.PI) / 180
  const c = Math.cos(t)
  const s = Math.sin(t)
  return v.map(([x, y, ...r]) => [
    cx + (x - cx) * c - (y - cy) * s,
    cy + (x - cx) * s + (y - cy) * c,
    ...r,
  ]) as Vertex[]
}

/** Ellipse */
export const oval =
  (x: number, y: number, rx: number, ry: number): Geo =>
  () => [`M${num(x - rx)} ${num(y)}a${num(rx)} ${num(ry)} 0 1 0 ${num(2 * rx)} 0a${num(rx)} ${num(ry)} 0 1 0 ${num(-2 * rx)} 0Z`]

/** A finished path, for the rare curve points cannot describe */
export const path = (...d: string[]): Geo => () => d

/** Turns, scales and moves a finished shape around a centre, so tilted things can be drawn upright. */
export const place = (geo: Geo, { turn: deg = 0, scale = 1, x = 0, y = 0, cx = 12, cy = 12 }: { turn?: number; scale?: number; x?: number; y?: number; cx?: number; cy?: number }): Geo => {
  const t = (deg * Math.PI) / 180
  const c = Math.cos(t) * scale
  const s = Math.sin(t) * scale
  const step = (px: number, py: number): string => `${num(px * c - py * s)} ${num(px * s + py * c)}`
  const spot = (px: number, py: number): string => {
    const dx = px - cx, dy = py - cy
    return `${num(cx + x + dx * c - dy * s)} ${num(cy + y + dx * s + dy * c)}`
  }
  const moved = (ctx: Ctx): string[] =>
    geo(ctx.line ? { ...ctx, line: ctx.line / scale } : ctx).map((d) =>
      d.replace(/([MLCQAaZ])([^MLCQAaZ]*)/g, (_, op: string, rest: string) => {
        const n = (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number)
        if (op === "Z") return "Z"
        if (op === "A" || op === "a") {
          let out = ""
          for (let i = 0; i < n.length; i += 7)
            out += `${op}${num(n[i]! * scale)} ${num(n[i + 1]! * scale)} ${num(n[i + 2]! + deg)} ${n[i + 3]} ${n[i + 4]} ${(op === "A" ? spot : step)(n[i + 5]!, n[i + 6]!)}`
          return out
        }
        let out = op
        for (let i = 0; i < n.length; i += 2) out += `${i ? " " : ""}${spot(n[i]!, n[i + 1]!)}`
        return out
      })
    )
  return geo.ink ? ink(moved) : moved
}

export const rect = (x: number, y: number, x2: number, y2: number, min = 0.3, max = min): Vertex[] => [
  [x, y, min, max],
  [x2, y, min, max],
  [x2, y2, min, max],
  [x, y2, min, max],
]
