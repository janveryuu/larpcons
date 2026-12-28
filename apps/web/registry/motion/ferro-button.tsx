"use client"

import { useEffect, useId, useMemo, useRef, type ButtonHTMLAttributes, type PointerEvent } from "react"
import { useReducedMotion } from "motion/react"

const PAD = 44
const GAP = 15
const REACH = 36

type Spot = { x: number; y: number; nx: number; ny: number }
type Body = { valleys: Spot[]; tips: Spot[]; gap: number }

/** A point on the edge of the pill, `s` along it, with the direction that points outwards. */
function edge(s: number, w: number, h: number): Spot {
  const r = h / 2, line = w - h, half = Math.PI * r
  if (s < line) return { x: r + s, y: 0, nx: 0, ny: -1 }
  if (s < line + half) {
    const a = (s - line) / r - Math.PI / 2
    return { x: w - r + Math.cos(a) * r, y: r + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a) }
  }
  if (s < line * 2 + half) return { x: w - r - (s - line - half), y: h, nx: 0, ny: 1 }
  const a = (s - line * 2 - half) / r + Math.PI / 2
  return { x: r + Math.cos(a) * r, y: r + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a) }
}

function body(w: number, h: number): Body {
  const round = (w - h) * 2 + Math.PI * h
  const count = Math.round(round / GAP), gap = round / count
  return { gap, valleys: Array.from({ length: count }, (_, i) => edge(i * gap, w, h)), tips: Array.from({ length: count }, (_, i) => edge((i + 0.5) * gap, w, h)) }
}

/** One closed line. Every spike is two hollow curves that meet in a point, and flat when its height is 0. */
function draw({ valleys, tips, gap }: Body, heights: ArrayLike<number>, mx: number, my: number): { skin: string; glints: string } {
  const n = tips.length
  const f = (v: number): string => (v + PAD).toFixed(1)
  const foot = valleys.map((v, i) => {
    const lift = (heights[i]! + heights[(i + n - 1) % n]!) * 0.13
    return { ...v, x: v.x + v.nx * lift, y: v.y + v.ny * lift }
  })
  let skin = `M${f(foot[0]!.x)} ${f(foot[0]!.y)}`
  let glints = ""
  for (let i = 0; i < n; i++) {
    const a = foot[i]!, b = foot[(i + 1) % n]!, t = tips[i]!, h = heights[i]!
    const tx = -t.ny, ty = t.nx
    // A spike leans towards the magnet, but never further than a third of the way.
    const away = Math.hypot(mx - t.x, my - t.y) || 1
    const out = (mx - t.x) * t.nx + (my - t.y) * t.ny > 0 ? 0.34 : 0
    let dx = t.nx + ((mx - t.x) / away) * out, dy = t.ny + ((my - t.y) / away) * out
    const size = Math.hypot(dx, dy)
    dx /= size
    dy /= size
    const mid = { x: t.x + dx * h * 0.32, y: t.y + dy * h * 0.32 }
    const tip = { x: t.x + dx * h, y: t.y + dy * h }
    skin += `C${f(a.x - a.ny * gap * 0.26)} ${f(a.y + a.nx * gap * 0.26)} ${f(mid.x - tx * gap * 0.13)} ${f(mid.y - ty * gap * 0.13)} ${f(tip.x)} ${f(tip.y)}`
    skin += `C${f(mid.x + tx * gap * 0.13)} ${f(mid.y + ty * gap * 0.13)} ${f(b.x + b.ny * gap * 0.26)} ${f(b.y - b.nx * gap * 0.26)} ${f(b.x)} ${f(b.y)}`
    if (h > 5) glints += `M${f(t.x - tx * 1.6 + dx * h * 0.05)} ${f(t.y - ty * 1.6 + dy * h * 0.05)}L${f(tip.x - dx * h * 0.24 - tx * 0.3)} ${f(tip.y - dy * h * 0.24 - ty * 0.3)}`
  }
  return { skin: `${skin}Z`, glints }
}

type FerroButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Size of the pill in pixels, without the spikes */
  width?: number
  height?: number
  /** How strong the magnet is. 1 is normal */
  pull?: number
  /** Colour of the liquid, and of the words on it */
  color?: string
  ink?: string
}

/** A pill of magnetic liquid. Your pointer is the magnet, and a press sends a wave round the edge. */
export function FerroButton({ width = 232, height = 72, pull = 1, color = "#ff4a1c", ink = "#1c0700", className = "", children, onClick, onFocus, onBlur, ...rest }: FerroButtonProps) {
  const still = useReducedMotion()
  const id = useId()
  const shape = useMemo(() => body(width, height), [width, height])
  // At rest the magnet lies by one corner, so the liquid already shows what it is.
  const home = useMemo(() => ({ x: width * 0.87, y: -height * 0.16, on: 0.8 }), [width, height])
  const start = useMemo(() => {
    const h = shape.tips.map((t, i) => rise(t, i, home.x, home.y, home.on * pull))
    return draw(shape, h, home.x, home.y)
  }, [shape, home, pull])

  const skin = useRef<SVGPathElement>(null)
  const rim = useRef<SVGPathElement>(null)
  const shine = useRef<SVGPathElement>(null)
  const light = useRef<SVGRadialGradientElement>(null)
  const move = useRef<{ to: (x: number, y: number, on: number) => void; rest: () => void; burst: (x: number, y: number) => void; lap: (on: boolean) => void } | null>(null)

  useEffect(() => {
    const n = shape.tips.length
    const at = new Float32Array(n), speed = new Float32Array(n)
    const magnet = { ...home }
    let wave: { x: number; y: number; t: number } | null = null
    let ring: number | null = null
    let frame = 0, last = 0
    shape.tips.forEach((t, i) => { at[i] = rise(t, i, home.x, home.y, home.on * pull) })

    const paint = (): void => {
      const d = draw(shape, at, magnet.x, magnet.y)
      skin.current?.setAttribute("d", d.skin)
      rim.current?.setAttribute("d", d.skin)
      shine.current?.setAttribute("d", d.glints)
      light.current?.setAttribute("cx", (magnet.x + PAD).toFixed(1))
      light.current?.setAttribute("cy", (magnet.y + PAD).toFixed(1))
    }
    const goal = (i: number): number => {
      const t = shape.tips[i]!
      let h = rise(t, i, magnet.x, magnet.y, magnet.on * pull)
      if (wave) h += Math.exp(-(((Math.hypot(t.x - wave.x, t.y - wave.y) - wave.t * 620) / 34) ** 2)) * 30 * Math.max(0, 1 - wave.t / 0.6)
      if (ring !== null) {
        const gap = Math.abs(((i / n - ring * 0.9 + 1.5) % 1) - 0.5)
        h = Math.max(h, 5 + (ring < 1.12 ? Math.exp(-((gap / 0.07) ** 2)) * 20 : 0))
      }
      return h
    }
    const step = (now: number): void => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016)
      last = now
      if (wave && (wave.t += dt) > 0.6) wave = null
      if (ring !== null && ring < 1.2) ring += dt * 1.1
      let busy = Boolean(wave) || (ring !== null && ring < 1.2)
      for (let i = 0; i < n; i++) {
        const target = goal(i)
        for (let k = 0; k < 2; k++) {
          speed[i]! += ((target - at[i]!) * 420 - speed[i]! * 17) * (dt / 2)
          at[i]! += speed[i]! * (dt / 2)
        }
        if (at[i]! < 0) at[i] = 0
        if (Math.abs(speed[i]!) > 0.4 || Math.abs(target - at[i]!) > 0.05) busy = true
      }
      paint()
      frame = busy ? requestAnimationFrame(step) : 0
    }
    const wake = (): void => {
      if (still) {
        wave = null
        if (ring !== null) ring = 2
        for (let i = 0; i < n; i++) at[i] = goal(i)
        paint()
      } else if (!frame) {
        last = performance.now()
        frame = requestAnimationFrame(step)
      }
    }
    move.current = {
      to: (x, y, on) => { Object.assign(magnet, { x, y, on }); wake() },
      rest: () => { Object.assign(magnet, home); wake() },
      burst: (x, y) => { wave = { x, y, t: 0 }; wake() },
      lap: (on) => { ring = on ? 0 : null; wake() },
    }
    paint()
    return () => { cancelAnimationFrame(frame); move.current = null }
  }, [shape, home, pull, still])

  const spot = (e: { currentTarget: Element; clientX: number; clientY: number }): [number, number] => {
    const box = e.currentTarget.getBoundingClientRect()
    return [((e.clientX - box.left) / box.width) * (width + PAD * 2) - PAD, ((e.clientY - box.top) / box.height) * (height + PAD * 2) - PAD]
  }
  const follow = (e: PointerEvent<HTMLDivElement>): void => move.current?.to(...spot(e), e.buttons ? 1.25 : 1)

  return (
    <div
      className={`relative ${className}`}
      style={{ width: width + PAD * 2, height: height + PAD * 2, margin: -PAD / 2 }}
      onPointerMove={follow} onPointerDown={follow} onPointerLeave={() => move.current?.rest()} onPointerCancel={() => move.current?.rest()}
      onPointerUp={(e) => (e.pointerType === "mouse" ? follow(e) : move.current?.rest())}
      onClickCapture={(e) => (e.detail ? move.current?.burst(...spot(e)) : move.current?.burst(width / 2, height / 2))}
    >
      <svg viewBox={`0 0 ${width + PAD * 2} ${height + PAD * 2}`} className="pointer-events-none absolute inset-0 size-full overflow-visible drop-shadow-[0_16px_14px_#0005]" aria-hidden>
        <defs>
          <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={`color-mix(in srgb,${color},#fff 26%)`} /><stop offset=".4" stopColor={color} /><stop offset=".7" stopColor={color} /><stop offset="1" stopColor={`color-mix(in srgb,${color},#000 36%)`} /></linearGradient>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff" stopOpacity=".62" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <radialGradient ref={light} id={`${id}l`} gradientUnits="userSpaceOnUse" cx={home.x + PAD} cy={home.y + PAD} r="132">
            <stop stopColor="#fff" stopOpacity=".9" /><stop offset=".34" stopColor="#ffe27a" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path ref={skin} d={start.skin} fill={`url(#${id}b)`} />
        <path ref={rim} d={start.skin} fill="none" stroke={`url(#${id}l)`} strokeWidth="1.300" strokeLinejoin="round" />
        <path ref={shine} d={start.glints} fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="1.400" strokeLinecap="round" />
        <rect x={PAD + height * 0.34} y={PAD + 5} width={width - height * 0.68} height={height * 0.26} rx={height * 0.13} fill={`url(#${id}s)`} opacity=".55" />
        <rect x={PAD + height * 0.6} y={PAD + height - 7} width={width - height * 1.2} height="2" rx="1" fill="#fff" opacity=".22" />
      </svg>
      <button
        type="button"
        {...rest}
        onClick={onClick}
        onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) move.current?.lap(true); onFocus?.(e) }}
        onBlur={(e) => { move.current?.lap(false); onBlur?.(e) }}
        className="absolute cursor-pointer touch-manipulation rounded-full text-[19px] font-semibold outline-offset-4 transition-[scale] duration-150 select-none focus-visible:outline-2 focus-visible:outline-ring active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
        style={{ inset: PAD, color: ink }}
      >
        {children}
      </button>
    </div>
  )
}

function rise(t: Spot, i: number, x: number, y: number, on: number): number {
  const near = Math.exp(-((Math.hypot(t.x - x, t.y - y) / 62) ** 2))
  // Magnetic liquid stays flat until the pull is strong enough, then it spikes at once.
  return Math.max(0, near - 0.09) * 1.1 * REACH * on * (i % 2 ? 0.8 : 1)
}
