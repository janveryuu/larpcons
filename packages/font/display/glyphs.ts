/**
 * Larpcons Display: every letter is a skeleton drawn by the same idea as the icons.
 * Units per em 1000. y points up here. Each glyph returns closed contours whose point
 * count never depends on weight or roundness, so the masters interpolate.
 */

/** x, y, outer corner radius at round 0 and round 1 */
type V = readonly [x: number, y: number, lo?: number, hi?: number]
export type Cubic = ["M" | "L" | "C", ...number[]]
export type Contour = Cubic[]
export type Glyph = { width: number; contours: Contour[]; anchors?: Record<string, [number, number]> }

export type Master = { weight: number; round: number }
export const XH = 530
export const CAP = 710
export const ASC = 750
export const DESC = -200

/** Same squareness as the text family's bowls */
const PULL = 0.16

export function make({ weight, round }: Master): Record<string, Glyph> {
  const t = (weight - 300) / 500
  const v = 54 + t * 92 // vertical stroke
  const h = 50 + t * 70 // horizontal stroke
  const lerp = (a: number, b: number): number => a + (b - a) * round
  const S = 74 - t * 20 // side of a straight letter
  const O = 46 - t * 14 // side of a round letter
  const tip = (lerp(0, 0.98) * h) / 2 // stroke ends

  /* ---- outlines ---- */
  /** `way` 1 for a shape, -1 for a hole, so overlapping parts always merge. */
  const closed = (list: readonly (readonly [number, number, number])[], way: 1 | -1 = 1): Contour => {
    const n = list.length
    const area = list.reduce((sum, p, i) => {
      const q = list[(i + 1) % n]!
      return sum + p[0] * q[1] - q[0] * p[1]
    }, 0)
    const pts = area * way > 0 ? list : [...list].reverse()
    // how far each corner wants to reach along its sides, then share short sides fairly
    const corner = pts.map((at, i) => {
      const p = pts[(i + n - 1) % n]!
      const q = pts[(i + 1) % n]!
      const la = Math.hypot(p[0] - at[0], p[1] - at[1])
      const lb = Math.hypot(q[0] - at[0], q[1] - at[1])
      const a = [(p[0] - at[0]) / la, (p[1] - at[1]) / la] as const
      const b = [(q[0] - at[0]) / lb, (q[1] - at[1]) / lb] as const
      const half = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) / 2
      return { a, b, la, lb, half, want: at[2] / Math.tan(half) }
    })
    const out: Contour = []
    pts.forEach((at, i) => {
      const c = corner[i]!
      const before = corner[(i + n - 1) % n]!
      const after = corner[(i + 1) % n]!
      const ra = c.want * Math.min(1, (c.la * 0.998) / (c.want + before.want || 1))
      const rb = c.want * Math.min(1, (c.lb * 0.998) / (c.want + after.want || 1))
      let k = (4 / 3) * Math.tan((Math.PI - 2 * c.half) / 4) * Math.tan(c.half)
      k += (1 - k) * PULL * (1 - round * 0.85)
      const xa = ra * (1 - k)
      const xb = rb * (1 - k)
      out.push([i ? "L" : "M", at[0] + c.a[0] * ra, at[1] + c.a[1] * ra])
      out.push(["C", at[0] + c.a[0] * xa, at[1] + c.a[1] * xa, at[0] + c.b[0] * xb, at[1] + c.b[1] * xb, at[0] + c.b[0] * rb, at[1] + c.b[1] * rb])
    })
    return out
  }
  const fill = (...p: V[]): Contour => closed(p.map(([x, y, lo = 0, hi = lo]) => [x, y, lerp(lo, hi)] as const))
  const block = (x: number, y: number, x2: number, y2: number, lo = 4, hi = lo): Contour =>
    fill([x, y, lo, hi], [x2, y, lo, hi], [x2, y2, lo, hi], [x, y2, lo, hi])

  /** Horizontal strokes are thinner than vertical ones, slanted ones sit between. */
  const half = (dx: number, dy: number): number => {
    const l = Math.hypot(dx, dy)
    return ((h * Math.abs(dx)) / l + (v * Math.abs(dy)) / l) / (Math.abs(dx) / l + Math.abs(dy) / l) / 2
  }
  /** `thin` lightens the stroke where a small sign has little room */
  const pen = (pts: readonly V[], loop = false, thin = 1): Contour[] => {
    const n = pts.length
    const offset = (k: 1 | -1): [number, number, number][] =>
      pts.map((at, i) => {
        const p = loop ? pts[(i + n - 1) % n] : pts[i - 1]
        const q = loop ? pts[(i + 1) % n] : pts[i + 1]
        const seg = (a: V, b: V) => {
          const l = Math.hypot(b[0] - a[0], b[1] - a[1])
          const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as const
          return { d, w: half(b[0] - a[0], b[1] - a[1]) * thin }
        }
        const one = p ? seg(p, at) : seg(at, q!)
        const two = q ? seg(at, q) : one
        const n1 = [-one.d[1] * k, one.d[0] * k] as const
        const n2 = [-two.d[1] * k, two.d[0] * k] as const
        const cross = one.d[0] * two.d[1] - one.d[1] * two.d[0]
        let x = at[0] + n1[0] * one.w
        let y = at[1] + n1[1] * one.w
        if (Math.abs(cross) > 1e-6) {
          const px = at[0] + n2[0] * two.w - x
          const py = at[1] + n2[1] * two.w - y
          const s = (px * two.d[1] - py * two.d[0]) / cross
          x += one.d[0] * s
          y += one.d[1] * s
        }
        const end = !loop && (!p || !q)
        const outer = lerp(at[2] ?? 0, at[3] ?? at[2] ?? 0)
        const inside = cross * k > 0
        return [x, y, end ? tip * thin : inside ? Math.max(3, outer - ((v + h) / 2) * thin) : Math.max(outer, 0)]
      })
    const a = offset(1)
    const b = offset(-1).reverse()
    if (!loop) return [closed([...a, ...b])]
    const wide = (list: [number, number, number][]): number => Math.max(...list.map((p) => p[0])) - Math.min(...list.map((p) => p[0]))
    return wide(a) > wide(b) ? [closed(a), closed(b, -1)] : [closed(b), closed(a, -1)]
  }
  /** Diagonal bar with level ends */
  const bar = (x0: number, y0: number, x1: number, y1: number, w = v): Contour => {
    const len = Math.hypot(x1 - x0, y1 - y0)
    const hw = ((w * len) / Math.abs(y1 - y0)) / 2
    const r = tip * 0.8
    return fill([x0 - hw, y0, r], [x0 + hw, y0, r], [x1 + hw, y1, r], [x1 - hw, y1, r])
  }

  /** Slanted arm: starts square inside another stroke, ends level */
  const arm = (x0: number, y0: number, x1: number, y1: number, w = v * 0.96): Contour => {
    const len = Math.hypot(x1 - x0, y1 - y0)
    const nx = (-(y1 - y0) / len) * (w / 2)
    const ny = ((x1 - x0) / len) * (w / 2)
    const hw = ((w * len) / Math.abs(y1 - y0)) / 2
    const side = Math.sign(nx)
    const e = tip * 0.8
    return fill([x0 + nx, y0 + ny, 1], [x0 - nx, y0 - ny, 1], [x1 - side * hw, y1, e], [x1 + side * hw, y1, e])
  }
  /** Where the inside of a V meets, as a share of its height, for even strokes */
  const crotch = (w: number, hw: number): number => 1 - (w / 2 - hw) / (w / 2 - hw * 0.54)
  /* ---- shared measures ---- */
  const V2 = v / 2
  const H2 = h / 2
  const base = H2
  const top = XH - H2
  const cap = CAP - H2
  const R: [number, number] = [26, 0] // corner range, second value filled per letter
  const bowl = (w: number): [number, number] => [R[0], w * 0.5]
  const stem = (x: number, y0: number, y1: number): Contour => pen([[x, y0], [x, y1]])[0]!
  const dotSize = v * 1.12 + 4
  const dot = (x: number, y: number): Contour => block(x - dotSize / 2, y, x + dotSize / 2, y + dotSize, 3, dotSize / 2)

  const n = 486 + t * 34 // round lowercase body, outer
  const nn = 440 + t * 44 // straight-sided lowercase body, outer
  const N = 548 + t * 48 // straight-sided capital body, outer
  const OW = 676 + t * 34 // round capital body, outer
  const g: Record<string, Glyph> = {}
  const put = (name: string, width: number, contours: Contour[], anchors?: Glyph["anchors"]): void => {
    g[name] = { width, contours, anchors }
  }
  const ring = (x: number, y0: number, w: number, y1: number, hi = 0.5, thin = 1): Contour[] => {
    const r = bowl(w)
    const V2 = (v / 2) * thin
    const H2 = (h / 2) * thin
    const c: [number, number] = [r[0], w * hi]
    return pen([[x + V2, y0 + H2, ...c], [x + w - V2, y0 + H2, ...c], [x + w - V2, y1 - H2, ...c], [x + V2, y1 - H2, ...c]], true, thin)
  }
  const L = S + V2 // first stem centre
  const nr = S + nn - V2 // second stem centre
  const mid = { top: [0, XH] as [number, number], bottom: [0, 0] as [number, number] }
  const low = (x: number) => ({ top: [x, mid.top[1]] as [number, number], bottom: [x, 0] as [number, number] })
  const up = (x: number) => ({ top: [x, CAP] as [number, number], bottom: [x, 0] as [number, number] })

  /** Keeps the edge level where a stem runs into a soft curve, so no notch shows at large sizes.
      Past round 0.6, and in thin weights, it sinks into the stem and leaves an open branch.
      `x` is the stem centre, `to` the way the curve goes, `y` the outer edge, `w` the body width. */
  const level = (x: number, to: 1 | -1, y: number, w: number): Contour => {
    const sunk = Math.max(0, (round - 0.6) / 0.4, (420 - weight) / 120)
    const down = y > XH / 4 ? -1 : 1
    const end = x + to * ((lerp(...bowl(w)) * 0.99 - V2) * (1 - sunk) + V2 * 0.9 * sunk)
    const inner = y + down * h * 0.96
    return fill([x, y + down * tip * sunk], [end, y + down * h * 0.9 * sunk], [end, inner], [x, inner])
  }

  /* ---- lowercase ---- */
  const lw = S + nn + S
  const rw = O + n + S
  const an = nn * 0.98
  const ax = O + an - V2
  put("a", O + an + S, [
    ...pen([[O + 30, top], [ax, top, ...bowl(an)], [ax, 0]]),
    ...pen([[ax, XH * 0.57], [O + V2, XH * 0.57, R[0], an * 0.4], [O + V2, base, R[0], an * 0.4], [ax, base, R[0], an * 0.6], [ax, XH * 0.45]]),
  ], low((O + an) / 2 + 14))
  put("b", rw, [stem(L, 0, ASC), level(L, 1, 0, n), ...ring(S, 0, n, XH)], low(S + n / 2))
  put("c", O + n - 62 + O - 6, pen([[O + n - 62, top], [O + V2, top, ...bowl(n)], [O + V2, base, ...bowl(n)], [O + n - 62, base]]), low(O + n * 0.48))
  put("d", rw, [stem(O + n - V2, 0, ASC), level(O + n - V2, -1, 0, n), ...ring(O, 0, n, XH)], low(O + n / 2))
  put("e", O + n + O - 4, pen([[O + V2, XH * 0.48], [O + n - V2, XH * 0.48, 3, 10], [O + n - V2, top, ...bowl(n)], [O + V2, top, ...bowl(n)], [O + V2, base, ...bowl(n)], [O + n - 46, base]]), low(O + n / 2))
  const fx = 74 + V2
  put("f", 318 + t * 28, [...pen([[fx, 0], [fx, ASC - H2, R[0], 150], [fx + V2 + 152, ASC - H2]]), ...pen([[20, top], [fx + V2 + 128, top]])], low(170))
  put("g", rw, [...ring(O, 0, n, XH), level(O + n - V2, -1, XH, n), ...pen([[O + n - V2, XH], [O + n - V2, DESC + H2, ...bowl(n)], [O + 40, DESC + H2]])], low(O + n / 2))
  const arch = (x: number, x2: number, y0 = 0): Contour => pen([[x, XH * 0.42], [x, top, ...bowl(nn)], [x2, top, ...bowl(nn)], [x2, y0]])[0]!
  put("h", lw, [stem(L, 0, ASC), arch(L, nr)], low(S + nn / 2))
  put("dotlessi", S + v + S, [stem(L, 0, XH)], low(L))
  put("i", S + v + S, [stem(L, 0, XH), dot(L, XH + 74)], low(L))
  put("dotlessj", S + v + S, pen([[L, XH], [L, DESC + H2, R[0], 130], [L - V2 - 84, DESC + H2]]), low(L))
  put("j", S + v + S, [...pen([[L, XH], [L, DESC + H2, R[0], 130], [L - V2 - 84, DESC + H2]]), dot(L, XH + 74)], low(L))
  put("k", S + nn + 8, [stem(L, 0, ASC), arm(L, XH * 0.33, S + nn - v * 0.72, XH), arm(S + (nn - v * 0.72) * 0.42, XH * 0.56, S + nn - v * 0.6, 0)], low(S + nn / 2))
  put("l", S + v + 92 + 26, pen([[L, ASC], [L, base, R[0], 118], [L + V2 + 84, base]]), low(L))
  const mx = nn * 0.93
  put("m", S + mx * 2 - v + S, [stem(L, 0, XH), level(L, 1, XH, nn), arch(L, S + mx - V2), arch(S + mx - V2, S + mx * 2 - v - V2)], low(S + mx))
  put("n", lw, [stem(L, 0, XH), level(L, 1, XH, nn), arch(L, nr)], low(S + nn / 2))
  put("o", O + n + 8 + O, ring(O, 0, n + 8, XH), low(O + n / 2 + 4))
  put("p", rw, [stem(L, DESC, XH), level(L, 1, XH, n), ...ring(S, 0, n, XH)], low(S + n / 2))
  put("q", rw, [stem(O + n - V2, DESC, XH), level(O + n - V2, -1, XH, n), ...ring(O, 0, n, XH)], low(O + n / 2))
  put("r", S + 280 + t * 26, [stem(L, 0, XH), level(L, 1, XH, nn), ...pen([[L, XH * 0.4], [L, top, ...bowl(nn)], [S + 262 + t * 24, top]])], low(S + 130))
  const sw = nn - 14
  const sq: [number, number] = [R[0], sw * 0.5]
  put("s", O + sw + O - 6, pen([[O + sw - 30, top], [O + V2, top, ...sq], [O + V2, XH / 2, ...sq], [O + sw - V2, XH / 2, ...sq], [O + sw - V2, base, ...sq], [O + 22, base]]), low(O + sw / 2))
  put("t", 322 + t * 28, [...pen([[fx, XH + 150], [fx, base, R[0], 140], [fx + V2 + 146, base]]), ...pen([[20, top], [fx + V2 + 128, top]])], low(170))
  put("u", lw, [stem(nr, 0, XH), level(nr, -1, 0, nn), ...pen([[L, XH], [L, base, ...bowl(nn)], [nr, base, ...bowl(nn)], [nr, XH * 0.58]])], low(S + nn / 2))
  const vee = (x: number, w: number, y: number): Contour => {
    const m = x + w / 2
    const hw = v * 1.03
    const r = tip * 0.8
    const reach = y * (1 - crotch(w, hw))
    return fill([x, y, r], [x + hw, y, r], [m, y - reach, 2, 10], [x + w - hw, y, r], [x + w, y, r], [m + hw * 0.52, 0, 2, 26], [m - hw * 0.52, 0, 2, 26])
  }
  const D = 20
  const vw = n + 18
  put("v", D + vw + D, [vee(D, vw, XH)], low(D + vw / 2))
  const ww = n * 0.83
  put("w", D + ww * 2 - v * 0.86 + D, [vee(D, ww, XH), vee(D + ww - v * 0.86, ww, XH)], low(D + ww - v * 0.43))
  put("x", D + vw - 14 + D, [bar(D + v * 0.62, 0, D + vw - 14 - v * 0.62, XH), bar(D + vw - 14 - v * 0.62, 0, D + v * 0.62, XH)], low(D + vw / 2))
  put("y", D + vw + D, [vee(D, vw, XH), bar(D + vw / 2 - (vw / 2 - v * 0.535) * (-DESC / XH), DESC, D + vw / 2 + (vw / 2 - v * 0.535) * 0.2, XH * 0.2, v * 0.95)], low(D + vw / 2))
  const zw = n - 38
  const zed = (x: number, w: number, y: number): Contour[] => [
    ...pen([[x, y - H2], [x + w, y - H2]]),
    ...pen([[x, H2], [x + w, H2]]),
    bar(x + v * 0.72, h * 0.4, x + w - v * 0.72, y - h * 0.4, v * 0.98),
  ]
  put("z", O + zw + O, zed(O, zw, XH), low(O + zw / 2))
  put("germandbls", rw + 10, [...pen([[L, 0], [L, ASC - H2, ...bowl(n * 0.86)], [S + n * 0.84 - V2, ASC - H2, ...bowl(n * 0.86)], [S + n * 0.84 - V2, XH * 0.78, R[0], 150], [S + n * 0.5, XH * 0.78]]), ...pen([[S + n * 0.5, XH * 0.78], [S + n - V2 + 8, XH * 0.78, R[0], 190], [S + n - V2 + 8, base, R[0], 190], [S + n * 0.42, base]])])
  put("ae", O + n * 1.72 + O, [...g.a!.contours.map((c) => c), ...pen([[O + n - V2 - 8, XH * 0.49], [O + n * 1.72 - V2, XH * 0.49, 3, 14], [O + n * 1.72 - V2, top, ...bowl(n * 0.9)], [O + n - V2 - 8, top, ...bowl(n * 0.9)], [O + n - V2 - 8, base, ...bowl(n * 0.9)], [O + n * 1.72 - 34, base]])])
  put("oe", O + n * 1.76 + O, [...ring(O, 0, n, XH), ...pen([[O + n - V2, XH * 0.49], [O + n * 1.76 - V2, XH * 0.49, 3, 14], [O + n * 1.76 - V2, top, ...bowl(n * 0.9)], [O + n - V2, top, ...bowl(n * 0.9)], [O + n - V2, base, ...bowl(n * 0.9)], [O + n * 1.76 - 34, base]])])
  put("oslash", O + n + 8 + O, [...ring(O, 0, n + 8, XH), bar(O + 40, -34, O + n - 32, XH + 34, h * 0.86)])
  put("eth", O + n + 8 + O, [...ring(O, 0, n + 8, XH), arm(O + n + 8 - V2, XH * 0.5, O + n * 0.36, ASC, v * 0.94), ...pen([[O + n * 0.3, XH + 52], [O + n * 0.86, XH + 178]], false, 0.86)])
  put("thorn", rw, [stem(L, DESC, ASC), ...ring(S, 0, n, XH)])
  put("mu", lw, [stem(nr, 0, XH), level(nr, -1, 0, nn), stem(L, DESC, XH), ...pen([[L, XH * 0.6], [L, base, ...bowl(nn)], [nr, base, ...bowl(nn)], [nr, XH * 0.58]])])

  /* ---- capitals ---- */
  const cr = bowl(OW)
  const co = bowl(OW)
  const Nr = S + N - V2
  const Or = O + OW
  put("A", D + N + 60 + D, [(() => {
    const w = N + 60, x = D, m = x + w / 2, hw = v * 1.03, r = tip * 0.8, reach = CAP * (1 - crotch(w, hw))
    return fill([x, 0, r], [x + hw, 0, r], [m, reach, 2, 10], [x + w - hw, 0, r], [x + w, 0, r], [m + hw * 0.56, CAP, 2, 30], [m - hw * 0.56, CAP, 2, 30])
  })(), ...(() => { const q = v * 0.515 + 0.25 * ((N + 60) / 2 - v * 0.515); return pen([[D + q, CAP * 0.25], [D + N + 60 - q, CAP * 0.25]]) })()], up(D + (N + 60) / 2))
  const loopTo = (x: number, y0: number, y1: number, r: number): Contour => pen([[L, y1], [x, y1, R[0], r], [x, y0, R[0], r], [L, y0]])[0]!
  put("B", S + N - 34 + O - 2, [stem(L, 0, CAP), loopTo(S + N - V2 - 72, CAP * 0.53, cap, N * 0.4), loopTo(S + N - V2 - 34, base, CAP * 0.53, N * 0.4)], up(S + N / 2))
  put("C", Or - 74 + O - 6, pen([[Or - 74, cap], [O + V2, cap, ...co], [O + V2, base, ...co], [Or - 74, base]]), up(O + OW * 0.48))
  put("D", S + N + 46 + O, [stem(L, 0, CAP), ...pen([[L, cap], [Nr + 46, cap, ...cr], [Nr + 46, base, ...cr], [L, base]])], up(S + N / 2))
  const ew = N - 104
  const E = (arms: number[]): Contour[] => [stem(L, 0, CAP), ...arms.map((y, i) => pen([[L, y], [S + ew - (i === 1 ? 26 : 0), y]])[0]!)]
  put("E", S + ew + 34, E([cap, CAP * 0.51, base]), up(S + ew / 2))
  put("F", S + ew + 20, E([cap, CAP * 0.49]), up(S + ew / 2))
  put("G", Or + S - 50, pen([[Or - 80, cap], [O + V2, cap, ...co], [O + V2, base, ...co], [Or - V2 - 42, base, R[0], 190], [Or - V2 - 42, CAP * 0.47, 4, 14], [O + OW * 0.5, CAP * 0.47]]), up(O + OW * 0.48))
  put("H", S + N + S, [stem(L, 0, CAP), stem(Nr, 0, CAP), ...pen([[L, CAP * 0.51], [Nr, CAP * 0.51]])], up(S + N / 2))
  put("I", S + v + S, [stem(L, 0, CAP)], up(L))
  put("J", 30 + N * 0.72 + S, pen([[30 + N * 0.72 - V2, CAP], [30 + N * 0.72 - V2, base, R[0], 240], [30 + V2, base, R[0], 240], [30 + V2, CAP * 0.3]]), up(30 + N * 0.5))
  put("K", S + N + 6, [stem(L, 0, CAP), arm(L, CAP * 0.33, S + N - v * 0.8, CAP), arm(S + (N - v * 0.8) * 0.42, CAP * 0.58, S + N - v * 0.66, 0)], up(S + N / 2))
  put("L", S + ew - 6 + 22, pen([[L, CAP], [L, base, R[0], 60], [S + ew - 6, base]]), up(S + ew / 2 - 40))
  const Mw = N + 130
  put("M", S + Mw + S, [stem(L, 0, CAP), stem(S + Mw - V2, 0, CAP), (() => {
    const m = S + Mw / 2, hw = v * 1.08, x = S, x2 = S + Mw, y = CAP * 0.24
    return fill([x, CAP, tip * 0.8], [x + hw, CAP, tip * 0.8], [m, y + v * 1.12, 2, 10], [x2 - hw, CAP, tip * 0.8], [x2, CAP, tip * 0.8], [m + hw * 0.5, y, 2, 24], [m - hw * 0.5, y, 2, 24])
  })()], up(S + Mw / 2))
  put("N", S + N + 14 + S, [stem(L, 0, CAP), stem(Nr + 14, 0, CAP), bar(Nr + 14 - v * 0.06, 0, L + v * 0.06, CAP, v * 0.94)], up(S + N / 2))
  put("O", O + OW + O, ring(O, 0, OW, CAP), up(O + OW / 2))
  put("P", S + N - 34 + O - 14, [stem(L, 0, CAP), loopTo(S + N - V2 - 34, CAP * 0.42, cap, N * 0.42)], up(S + N / 2))
  put("Q", O + OW + O, [...ring(O, 0, OW, CAP), bar(O + OW * 0.93, -34, O + OW * 0.6, CAP * 0.27, v * 0.96)], up(O + OW / 2))
  put("R", S + N + 12, [stem(L, 0, CAP), loopTo(S + N - V2 - 30, CAP * 0.44, cap, N * 0.42), arm(S + N * 0.5, CAP * 0.45, S + N - v * 0.62, 0)], up(S + N / 2))
  const SW = N - 22
  const Sq: [number, number] = [R[0], SW * 0.5]
  put("S", O + SW + O - 6, pen([[O + SW - 28, cap], [O + V2, cap, ...Sq], [O + V2, CAP * 0.515, ...Sq], [O + SW - V2, CAP * 0.515, ...Sq], [O + SW - V2, base, ...Sq], [O + 24, base]]), up(O + SW / 2))
  const tw = N + 6
  put("T", 24 + tw + 24, [stem(24 + tw / 2, 0, CAP), ...pen([[24, cap], [24 + tw, cap]])], up(24 + tw / 2))
  put("U", S + N + 6 + S, pen([[L, CAP], [L, base, ...cr], [Nr + 6, base, ...cr], [Nr + 6, CAP]]), up(S + N / 2))
  const VW = N + 60
  put("V", D + VW + D, [vee(D, VW, CAP)], up(D + VW / 2))
  const Ww = N * 0.9
  put("W", D + Ww * 2 - v * 0.9 + D, [vee(D, Ww, CAP), vee(D + Ww - v * 0.9, Ww, CAP)], up(D + Ww - v * 0.45))
  put("X", D + VW - 10 + D, [bar(D + v * 0.62, 0, D + VW - 10 - v * 0.62, CAP), bar(D + VW - 10 - v * 0.62, 0, D + v * 0.62, CAP)], up(D + VW / 2))
  const Yj = CAP * 0.4
  put("Y", D + VW - 14 + D, [stem(D + (VW - 14) / 2, 0, Yj + v), (() => {
    const w = VW - 14, m = D + w / 2, hw = v * 1.12, r = tip * 0.8
    return fill([D, CAP, r], [D + hw, CAP, r], [m, Yj + v * 0.98, 2, 10], [D + w - hw, CAP, r], [D + w, CAP, r], [m + V2, Yj, 1], [m - V2, Yj, 1])
  })()], up(D + (VW - 14) / 2))
  put("Z", O + N - 10 + O, zed(O, N - 10, CAP), up(O + N / 2))
  put("AE", D + N * 1.72 + 30, [bar(D + v * 0.56, 0, D + N * 0.72, CAP), stem(D + N * 0.86, 0, CAP), ...pen([[D + N * 0.68, cap], [D + N * 1.7, cap]]), ...pen([[D + N * 0.86, CAP * 0.51], [D + N * 1.64, CAP * 0.51]]), ...pen([[D + N * 0.86, base], [D + N * 1.7, base]]), ...pen([[D + N * 0.26, CAP * 0.25], [D + N * 0.86, CAP * 0.25]])])
  put("OE", O + OW * 1.42 + 34, [...pen([[O + OW * 0.78, cap], [O + V2, cap, ...co], [O + V2, base, ...co], [O + OW * 0.78, base]]), stem(O + OW * 0.78, 0, CAP), ...[cap, CAP * 0.51, base].map((y, i) => pen([[O + OW * 0.78, y], [O + OW * (i === 1 ? 1.37 : 1.42), y]])[0]!)])
  put("Oslash", O + OW + O, [...ring(O, 0, OW, CAP), bar(O + 74, -36, O + OW - 74, CAP + 36, h * 0.86)])
  put("Eth", S + N + 46 + O, [stem(L, 0, CAP), ...pen([[L, cap], [Nr + 46, cap, ...cr], [Nr + 46, base, ...cr], [L, base]]), ...pen([[S - 40, CAP * 0.51], [S + N * 0.52, CAP * 0.51]])], up(S + N / 2))
  put("Thorn", S + N - 34 + O - 14, [stem(L, 0, CAP), loopTo(S + N - V2 - 34, CAP * 0.24, CAP * 0.8, N * 0.42)])

  /* ---- figures, all one width so numbers never jump ---- */
  const F = 596 + t * 36
  const fw = F - 2 * 48
  const f0 = 48
  const f1 = f0 + fw
  const fr: [number, number] = [R[0], fw * 0.5]
  const fs: [number, number] = [R[0], fw * 0.5]
  // A square zero reads as a missing character, so this one keeps some curve at round 0.
  const zr: [number, number] = [150, fw * 0.5]
  put("zero", F, pen([[f0 + V2, base, ...zr], [f1 - V2, base, ...zr], [f1 - V2, cap, ...zr], [f0 + V2, cap, ...zr]], true))
  put("one", F, [stem(F * 0.54, 0, CAP), ...pen([[F * 0.54, cap - 8], [F * 0.54 - 150, CAP * 0.76]]), ...pen([[f0 + 34, base], [f1 - 14, base]])])
  put("two", F, pen([[f0 + 22, cap], [f1 - V2 - 8, cap, ...fr], [f1 - V2 - 8, CAP * 0.53, R[0], 170], [f0 + V2 + 34, base, 3, 22], [f1, base]]))
  put("three", F, [...pen([[f0 + 14, cap], [f1 - V2 - 10, cap, ...fs], [f1 - V2 - 10, CAP * 0.525, ...fs], [f0 + 150, CAP * 0.525]]), ...pen([[f0 + 150, CAP * 0.525], [f1 - V2, CAP * 0.525, ...fs], [f1 - V2, base, ...fs], [f0 + 8, base]])])
  put("four", F, [stem(f1 - V2 - 62, 0, CAP), ...pen([[f1 - V2 - 62, cap - 6], [f0 + V2 * 0.8, CAP * 0.235, 4, 26], [f1 + 14, CAP * 0.235]])])
  put("five", F, pen([[f1 - 24, cap], [f0 + V2 + 12, cap, 4, 26], [f0 + V2 + 12, CAP * 0.6, 4, 26], [f1 - V2, CAP * 0.6, ...fr], [f1 - V2, base, ...fr], [f0 + 12, base]]))
  put("six", F, [...pen([[f1 - 40, cap], [f0 + V2, cap, ...fr], [f0 + V2, base, ...fr], [f1 - V2, base, ...fr], [f1 - V2, CAP * 0.56, ...fr], [f0 + V2, CAP * 0.56]])])
  put("seven", F, [...pen([[f0 + 6, cap], [f1 - 4, cap]]), bar(f0 + fw * 0.33, 0, f1 - v * 0.6 - 4, CAP - h * 0.4)])
  put("eight", F, [...ring(f0 + 16, CAP * 0.525 - H2, fw - 32, CAP, 0.5), ...ring(f0, 0, fw, CAP * 0.525 + H2, 0.5)])
  put("nine", F, [...pen([[f0 + 40, base], [f1 - V2, base, ...fr], [f1 - V2, cap, ...fr], [f0 + V2, cap, ...fr], [f0 + V2, CAP * 0.44, ...fr], [f1 - V2, CAP * 0.44]])])

  /* ---- punctuation and signs ---- */
  const ps = 58
  const pd = dotSize
  const pw = ps + pd + ps
  const pc = pw / 2
  put("space", 250, [])
  put("period", pw, [dot(pc, 0)])
  const comma = (x: number, y: number): Contour => fill([x - pd / 2, y + pd, 3, pd / 2], [x + pd / 2, y + pd, 3, pd / 2], [x + pd / 2, y - 10, 3, 40], [x - pd * 0.1, y - 108, 3, 14], [x - pd * 0.42, y - 108, 3, 14], [x - pd * 0.12, y, 1], [x - pd / 2, y, 3, 30])
  put("comma", pw, [comma(pc, 0)])
  put("colon", pw, [dot(pc, 0), dot(pc, XH - pd)])
  put("semicolon", pw, [comma(pc, 0), dot(pc, XH - pd)])
  put("ellipsis", pw * 3 - 40, [0, 1, 2].map((i) => dot(pc + i * (pw - 20), 0)))
  put("periodcentered", pw, [dot(pc, XH / 2 - pd / 2)])
  put("bullet", 330, [block(165 - 72 - t * 14, XH / 2 - 72 - t * 14, 165 + 72 + t * 14, XH / 2 + 72 + t * 14, 4, 86)])
  put("exclam", pw + 6, [stem(pc + 3, 210, CAP), dot(pc + 3, 0)])
  put("exclamdown", pw + 6, [stem(pc + 3, -170, XH - 210), dot(pc + 3, XH - pd)])
  put("question", 470 + t * 30, [...pen([[52 + V2, CAP * 0.7], [52 + V2, cap, R[0], 175], [418 + t * 30 - V2, cap, R[0], 175], [418 + t * 30 - V2, CAP * 0.45, R[0], 130], [235 + t * 15, CAP * 0.45, R[0], 70], [235 + t * 15, 205]]), dot(235 + t * 15, 0)])
  put("questiondown", 470 + t * 30, [...pen([[418 + t * 30 - V2, XH - CAP * 0.7], [418 + t * 30 - V2, XH - cap, R[0], 175], [52 + V2, XH - cap, R[0], 175], [52 + V2, XH - CAP * 0.45, R[0], 130], [235 + t * 15, XH - CAP * 0.45, R[0], 70], [235 + t * 15, XH - 205]]), dot(235 + t * 15, XH - pd)])
  const tick = (x: number, y = CAP): Contour => fill([x - V2 * 0.92, y, tip * 0.7], [x + V2 * 0.92, y, tip * 0.7], [x + V2 * 0.72, y - 230, tip * 0.6], [x - V2 * 0.72, y - 230, tip * 0.6])
  put("quotesingle", 60 + v + 60, [tick(60 + V2)])
  put("quotedbl", 60 + v + 92 + v + 60 - 20, [tick(60 + V2), tick(60 + v + 72 + V2)])
  const qy = CAP - pd
  const open = (x: number, y: number): Contour => fill([x + pd / 2, y, 3, pd / 2], [x - pd / 2, y, 3, pd / 2], [x - pd / 2, y + pd + 10, 3, 40], [x + pd * 0.1, y + pd + 108, 3, 14], [x + pd * 0.42, y + pd + 108, 3, 14], [x + pd * 0.12, y + pd, 1], [x + pd / 2, y + pd, 3, 30])
  put("quoteright", pw - 20, [comma(pc - 10, qy)])
  put("quoteleft", pw - 20, [open(pc - 10, qy - 108)])
  put("quotesinglbase", pw - 20, [comma(pc - 10, 0)])
  put("quotedblright", pw * 2 - 60, [comma(pc - 10, qy), comma(pc + pw - 50, qy)])
  put("quotedblleft", pw * 2 - 60, [open(pc - 10, qy - 108), open(pc + pw - 50, qy - 108)])
  put("quotedblbase", pw * 2 - 60, [comma(pc - 10, 0), comma(pc + pw - 50, 0)])
  const line = (x: number, y: number, w: number, thin = 1): Contour => pen([[x, y], [x + w, y]], false, thin)[0]!
  const lean = 1 - t * 0.34 // paired bars
  const my = CAP * 0.36
  put("hyphen", 370, [line(56, my, 258)])
  put("endash", 560, [line(50, my, 460)])
  put("emdash", 900, [line(50, my, 800)])
  put("underscore", 520, [line(20, -90, 480)])
  put("slash", 400, [bar(20 + v * 0.55, -90, 380 - v * 0.55, CAP + 60)])
  put("backslash", 400, [bar(380 - v * 0.55, -90, 20 + v * 0.55, CAP + 60)])
  put("bar", 64 + v + 64, [stem(64 + V2, -150, CAP + 110)])
  put("brokenbar", 64 + v + 64, [stem(64 + V2, -150, 220), stem(64 + V2, 350, CAP + 110)])
  const pt = CAP + 70
  const pb = -120
  put("parenleft", 320, pen([[286, pt - H2], [66 + V2, pt - H2, 60, 210], [66 + V2, pb + H2, 60, 210], [286, pb + H2]]))
  put("parenright", 320, pen([[34, pt - H2], [254 - V2, pt - H2, 60, 210], [254 - V2, pb + H2, 60, 210], [34, pb + H2]]))
  put("bracketleft", 310, pen([[282, pt - H2], [70 + V2, pt - H2, 4, 34], [70 + V2, pb + H2, 4, 34], [282, pb + H2]]))
  put("bracketright", 310, pen([[28, pt - H2], [240 - V2, pt - H2, 4, 34], [240 - V2, pb + H2, 4, 34], [28, pb + H2]]))
  const bm = (pt + pb) / 2
  put("braceleft", 360, [...pen([[326, pt - H2], [130 + V2, pt - H2, 20, 90], [130 + V2, pb + H2, 20, 90], [326, pb + H2]]), line(36, bm, 110)])
  put("braceright", 360, [...pen([[34, pt - H2], [230 - V2, pt - H2, 20, 90], [230 - V2, pb + H2, 20, 90], [34, pb + H2]]), line(214, bm, 110)])
  const pl = (x: number, y: number, r: number): Contour[] => [line(x - r, y, r * 2), stem(x, y - r, y + r)]
  put("plus", F, pl(F / 2, my, 210))
  put("minus", F, [line(F / 2 - 210, my, 420)])
  put("equal", F, [line(F / 2 - 210, my + 40 + h * 0.75, 420), line(F / 2 - 210, my - 40 - h * 0.75, 420)])
  put("plusminus", F, [...pl(F / 2, my + 90, 190), line(F / 2 - 190, base, 380)])
  put("multiply", F, [bar(F / 2 - 160, my - 160, F / 2 + 160, my + 160, h), bar(F / 2 + 160, my - 160, F / 2 - 160, my + 160, h)])
  put("divide", F, [line(F / 2 - 210, my, 420), dot(F / 2, my + 78 + H2), dot(F / 2, my - 78 - H2 - pd)])
  put("less", F, pen([[F - 80, my + 190], [90, my, 4, 24], [F - 80, my - 190]]))
  put("greater", F, pen([[80, my + 190], [F - 90, my, 4, 24], [80, my - 190]]))
  put("asciitilde", F, pen([[F / 2 - 210, my - 40], [F / 2 - 92, my + 52, 10, 110], [F / 2 + 92, my - 52, 10, 110], [F / 2 + 210, my + 40]]))
  put("asciicircum", F, pen([[90, CAP * 0.55], [F / 2, cap, 4, 24], [F - 90, CAP * 0.55]]))
  put("asterisk", 420, [0, 1, 2].map((i) => {
    const a = (i * Math.PI) / 3 + Math.PI / 2
    const c = [210, CAP - 150] as const
    return pen([[c[0] - 142 * Math.cos(a), c[1] - 142 * Math.sin(a)], [c[0] + 142 * Math.cos(a), c[1] + 142 * Math.sin(a)]], false, 0.92 - t * 0.3)[0]!
  }))
  put("numbersign", 640 + t * 40, [bar(170, 0, 250, CAP, v * 0.9), bar(390 + t * 40, 0, 470 + t * 40, CAP, v * 0.9), line(50, CAP * 0.68, 550 + t * 40), line(36, CAP * 0.32, 550 + t * 40)])
  put("dollar", F, [...pen([[f1 - 28, cap - 26], [f0 + V2, cap - 26, ...fs], [f0 + V2, CAP * 0.51, ...fs], [f1 - V2, CAP * 0.51, ...fs], [f1 - V2, base + 22, ...fs], [f0 + 24, base + 22]]), stem(F / 2, CAP - 60, CAP + 74), stem(F / 2, -74, 60)])
  put("cent", F, [...pen([[f1 - V2 - 10, XH * 0.67], [f1 - V2 - 10, top, ...fr], [f0 + V2 + 10, top, ...fr], [f0 + V2 + 10, base, ...fr], [f1 - V2 - 10, base, ...fr], [f1 - V2 - 10, XH * 0.33]]), stem(F / 2, XH - 40, XH + 96), stem(F / 2, -96, 40)])
  put("euro", F, [...pen([[f1 - 8, cap], [f0 + V2 + 44, cap, ...fr], [f0 + V2 + 44, base, ...fr], [f1 - 8, base]]), line(f0 - 22, CAP * 0.6, fw * 0.78, lean), line(f0 - 22, CAP * 0.4, fw * 0.72, lean)])
  put("sterling", F, [...pen([[f1 - V2 - 6, CAP * 0.74], [f1 - V2 - 6, cap, R[0], 150], [f0 + V2 + 76, cap, R[0], 150], [f0 + V2 + 76, base]]), line(f0 + 4, base, fw - 4), line(f0 + 4, CAP * 0.45, fw * 0.72)])
  put("yen", F, [...(() => { const w = fw + 60, x = f0 - 30, m = x + w / 2, hw = v * 1.08, r = tip * 0.8, j = CAP * 0.42
    return [stem(m, 0, j + v), fill([x, CAP, r], [x + hw, CAP, r], [m, j + v * 0.98, 2, 10], [x + w - hw, CAP, r], [x + w, CAP, r], [m + V2, j, 1], [m - V2, j, 1])] })(), line(F / 2 - 170, CAP * 0.37, 340, lean), line(F / 2 - 170, CAP * 0.19, 340, lean)])
  put("uni20B1", S + N - 34 + 48, [...g.P!.contours, line(S - 44, CAP * 0.78, N + 54, lean), line(S - 44, CAP * 0.62, N + 54, lean)])
  const small = (x: number, y: number, w: number, H: number): Contour[] => ring(x, y, w, y + H, 0.5, 1 - t * 0.34)
  const pcW = 268 + t * 24
  put("percent", pcW * 2 + 210, [...small(46, CAP - pcW - 34, pcW, pcW + 34), ...small(pcW + 164, 0, pcW, pcW + 34), bar(pcW + 0, 0, pcW + 210, CAP, h * 0.92)])
  put("degree", 340, small(46, CAP - 248, 248, 248))
  put("ampersand", 640 + t * 40, [...pen([[610 + t * 40, 0], [150 + V2, CAP * 0.62, R[0], 60], [150 + V2, cap, R[0], 140], [440 - V2, cap, R[0], 140], [440 - V2, CAP * 0.6, R[0], 90], [50 + V2, CAP * 0.4, R[0], 90], [50 + V2, base, R[0], 180], [545 + t * 30 - V2, base, R[0], 210], [545 + t * 30 - V2, CAP * 0.4]], false, 1 - t * 0.16)])
  put("at", 860 + t * 40, [...pen([[640 + t * 40, -88], [54 + V2, -88, R[0], 330], [54 + V2, cap, R[0], 330], [806 + t * 40 - V2, cap, R[0], 330], [806 + t * 40 - V2, CAP * 0.2, R[0], 110], [612 + t * 30, CAP * 0.2, R[0], 80], [612 + t * 30, CAP * 0.7]], false, 1 - t * 0.4), ...ring(236, CAP * 0.2 - H2, 376 + t * 30 + V2, CAP * 0.72, 0.42, 1 - t * 0.4)])
  const fine = 0.82 - t * 0.36
  const disc = (w: number): Contour[] => ring(40, 0, w, CAP, 0.5, fine)
  put("copyright", 830, [...disc(750), ...pen([[545, CAP * 0.6], [545, CAP * 0.72, 20, 110], [285, CAP * 0.72, 20, 110], [285, CAP * 0.28, 20, 110], [545, CAP * 0.28, 20, 110], [545, CAP * 0.4]], false, fine)])
  put("registered", 830, [...disc(750), ...pen([[300, CAP * 0.24], [300, CAP * 0.74, 4, 10], [535, CAP * 0.74, 20, 90], [535, CAP * 0.48, 20, 90], [300, CAP * 0.48]], false, fine), bar(430, CAP * 0.48, 540, CAP * 0.24, v * fine)])
  const tm = (...p: V[]): Contour => pen(p, false, fine)[0]!
  put("trademark", 700, [tm([36, cap], [306, cap]), tm([171, CAP * 0.5], [171, CAP]), tm([384, CAP * 0.5], [384, CAP]), tm([640, CAP * 0.5], [640, CAP]), tm([384, CAP * 0.95], [512, CAP * 0.66, 2, 8], [640, CAP * 0.95])])
  const guil = (x: number, d: 1 | -1): Contour => pen([[x + 75 * d, my + 145], [x - 75 * d, my, 4, 20], [x + 75 * d, my - 145]])[0]!
  put("guilsinglleft", 300, [guil(150, 1)])
  put("guilsinglright", 300, [guil(150, -1)])
  const gg = 180 + t * 50
  put("guillemotleft", 300 + gg, [guil(150, 1), guil(150 + gg, 1)])
  put("guillemotright", 300 + gg, [guil(150, -1), guil(150 + gg, -1)])
  const aw = 640
  put("arrowright", aw, [line(50, my, aw - 130), ...pen([[aw - 280, my + 210], [aw - 66, my, 4, 22], [aw - 280, my - 210]])])
  put("arrowleft", aw, [line(80, my, aw - 130), ...pen([[280, my + 210], [66, my, 4, 22], [280, my - 210]])])
  put("arrowup", aw, [stem(aw / 2, 20, CAP - 60), ...pen([[aw / 2 - 210, CAP - 280], [aw / 2, CAP - 66, 4, 22], [aw / 2 + 210, CAP - 280]])])
  put("arrowdown", aw, [stem(aw / 2, 60, CAP - 20), ...pen([[aw / 2 - 210, 280], [aw / 2, 66, 4, 22], [aw / 2 + 210, 280]])])
  put(".notdef", 560, ring(60, 0, 440, CAP, 0.05))

  /* ---- accents, placed by anchor ---- */
  const ay = 78 // gap above the letter
  const mark = (name: string, contours: Contour[], at: "top" | "bottom" = "top"): void => put(name, 0, contours, { [`_${at}`]: [0, 0] })
  const aH = 118
  mark("gravecomb", [bar(-6, ay, -92, ay + aH, h * 1.15)])
  mark("acutecomb", [bar(6, ay, 92, ay + aH, h * 1.15)])
  mark("circumflexcomb", pen([[-128, ay + 12], [0, ay + aH - 8, 4, 18], [128, ay + 12]]))
  mark("caroncomb", pen([[-128, ay + aH - 4], [0, ay + 14, 4, 18], [128, ay + aH - 4]]))
  mark("tildecomb", pen([[-142, ay + 26], [-62, ay + 82, 6, 60], [62, ay + 32, 6, 60], [142, ay + 88]], false, 0.96))
  mark("dieresiscomb", [dot(-108, ay), dot(108, ay)])
  mark("ringcomb", ring(-96, ay - 22, 192, ay + 166, 0.5, 0.9 - t * 0.4))
  mark("macroncomb", [line(-130, ay + 48, 260)])
  mark("cedillacomb", pen([[0, 8], [0, -62, 4, 20], [84, -62, 10, 62], [84, -166, 10, 62], [-52, -166]]), "bottom")
  return g
}

export const ACCENTS: Record<string, [string, string]> = {}
const add = (letters: string, marks: string): void => {
  for (const l of letters) for (const m of marks.split(" ")) {
    const base = l === "i" ? "dotlessi" : l
    ACCENTS[l + m] = [base, `${m}comb`]
  }
}
add("AEIOUaeiou", "grave acute circumflex dieresis")
add("ANOano", "tilde")
add("Aa", "ring")
add("Cc", "cedilla")
add("Yy", "acute dieresis")
add("SZsz", "caron")
add("AEIOUaeiou", "macron")
