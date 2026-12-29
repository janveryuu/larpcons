"use client"

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react"
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react"

type StarStickerProps = {
  /** Stars without yours */
  count: number
  starred?: boolean
  defaultStarred?: boolean
  onStarredChange?: (starred: boolean) => void
  label?: string
  className?: string
}

const [W, H] = [320, 262]
const SHEET = { x: 82, y: 12, w: 156, h: 148 }
const HOME = { x: 160, y: 88, r: 54 }
const SLOT = { x: 38, y: 222, r: 21 }

/** A star with soft points, round its own middle. */
function star(r: number): Path2D {
  const path = new Path2D(), at = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r * 0.56 : r; return [Math.cos(a) * k, Math.sin(a) * k] as const })
  const mid = (a: readonly [number, number], b: readonly [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  path.moveTo(...mid(at[9]!, at[0]!))
  at.forEach((p, i) => { const n = at[(i + 1) % 10]!; path.arcTo(p[0], p[1], ...mid(p, n), i % 2 ? r * 0.1 : r * 0.17); path.lineTo(...mid(p, n)) })
  path.closePath()
  return path
}

/** Foil: every colour at once, and which one you see depends on where the light is. */
function foil(ctx: CanvasRenderingContext2D, r: number, light: number): void {
  const wheel = ctx.createConicGradient(light, r * 0.24, -r * 0.2)
  const colors = ["#ffd34d", "#ff8f4a", "#ff7fb0", "#7fd8ff", "#6ff0c0", "#fff3a0", "#ffb347", "#ff86a8", "#84e4ff", "#ffe066", "#ffd34d"]
  colors.forEach((c, i) => wheel.addColorStop(i / (colors.length - 1), c))
  ctx.fillStyle = wheel
  ctx.fillRect(-r, -r, r * 2, r * 2)
  // Fine rays pressed into the foil
  ctx.lineWidth = 0.7
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2
    ctx.strokeStyle = `rgb(255 255 255 / ${0.1 + 0.42 * Math.max(0, Math.cos(a * 2 - light * 2)) ** 3})`
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16)
    ctx.lineTo(Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1)
    ctx.stroke()
  }
  const shine = ctx.createRadialGradient(Math.cos(light) * r * 0.5, Math.sin(light) * r * 0.5, 0, Math.cos(light) * r * 0.5, Math.sin(light) * r * 0.5, r * 0.8)
  shine.addColorStop(0, "#ffffffc8")
  shine.addColorStop(1, "#ffffff00")
  ctx.fillStyle = shine
  ctx.fillRect(-r, -r, r * 2, r * 2)
}

/** Peel the star off its sheet and stick it on. The number goes up by one. */
export function StarSticker({ count, starred: given, defaultStarred = false, onStarredChange, label = "Star this project", className = "" }: StarStickerProps) {
  const still = Boolean(useReducedMotion())
  const canvas = useRef<HTMLCanvasElement>(null)
  const [own, setOwn] = useState(defaultStarred)
  const starred = given ?? own
  const [landed, setLanded] = useState(starred)
  // 0 lying on the sheet, 1 peeled off, 2 stuck in its place
  const trip = useMotionValue(starred ? 2 : 0)
  const light = useMotionValue(-0.9)
  const press = useMotionValue(0)
  const grab = useRef<{ x: number; y: number; id: number } | null>(null)

  const draw = useCallback((): void => {
    const c = canvas.current
    if (!c) return
    const ctx = c.getContext("2d")!, dots = Math.min(3, (devicePixelRatio || 1) * 1.25), t = trip.get()
    if (c.width !== Math.round(W * dots)) { c.width = Math.round(W * dots); c.height = Math.round(H * dots) }
    ctx.setTransform(dots, 0, 0, dots, 0, 0)
    ctx.clearRect(0, 0, W, H)
    // The mark it leaves on the sheet
    ctx.save()
    ctx.translate(HOME.x, HOME.y)
    ctx.strokeStyle = "#7b6a4a55"
    ctx.lineWidth = 1
    ctx.setLineDash([3, 3])
    ctx.stroke(star(HOME.r + 3))
    ctx.restore()

    const fly = Math.max(0, t - 1), peel = Math.min(1, t)
    const ease = fly * fly * (3 - 2 * fly)
    const r = HOME.r + (SLOT.r - HOME.r) * ease + Math.sin(fly * Math.PI) * 7
    const x = HOME.x + (SLOT.x - HOME.x) * ease, y = HOME.y + (SLOT.y - HOME.y) * ease - Math.sin(fly * Math.PI) * 26
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(-0.5 * Math.sin(fly * Math.PI) - 0.12 * ease)
    const push = 1 - press.get() * 0.14
    ctx.scale(push, push)
    const shape = star(r), rim = star(r * 1.09)
    // It curls while it is being peeled, and flattens again before it lands.
    const curl = fly ? Math.max(0, 1 - fly * 2.6) : peel
    const way = Math.PI * 0.78, nx = Math.cos(way), ny = Math.sin(way)
    const crease = r * 1.12 - curl * r * 1.32
    const high = fly ? Math.sin(fly * Math.PI) : peel
    const cut = (keep: 1 | -1): void => {
      ctx.save()
      ctx.rotate(way)
      ctx.beginPath()
      if (keep === 1) ctx.rect(-r * 3, -r * 3, r * 3 + crease, r * 6)
      else ctx.rect(crease, -r * 3, r * 4, r * 6)
      ctx.restore()
      ctx.clip()
    }
    // What still lies flat
    ctx.save()
    if (curl > 0.001) cut(1)
    ctx.save()
    ctx.shadowColor = `rgb(0 0 0 / ${0.32 + high * 0.16})`
    ctx.shadowBlur = (3 + high * 15) * dots
    ctx.shadowOffsetY = (1.5 + high * 10) * dots
    ctx.fillStyle = "#fffdf6"
    ctx.fill(rim)
    ctx.restore()
    ctx.save()
    ctx.clip(shape)
    foil(ctx, r, light.get() + t * 1.7)
    ctx.restore()
    ctx.strokeStyle = "#00000012"
    ctx.lineWidth = 0.8
    ctx.stroke(rim)
    ctx.restore()
    // The part that has come up, folded back over the crease, so you see its paper side
    if (curl > 0.001) {
      ctx.save()
      ctx.transform(1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * crease * nx, 2 * crease * ny)
      cut(-1)
      ctx.shadowColor = "#0006"
      ctx.shadowBlur = 9 * dots
      ctx.fillStyle = "#f5efe0"
      ctx.fill(rim)
      ctx.shadowColor = "transparent"
      const roll = ctx.createLinearGradient(nx * crease, ny * crease, nx * (crease + r * 0.75), ny * (crease + r * 0.75))
      roll.addColorStop(0, "#8d7f6280")
      roll.addColorStop(0.16, "#fffffff0")
      roll.addColorStop(0.42, "#ffffff00")
      roll.addColorStop(1, "#6b5d4040")
      ctx.fillStyle = roll
      ctx.fill(rim)
      ctx.restore()
    }
    ctx.restore()
  }, [trip, light, press])

  useEffect(() => {
    draw()
    const off = [trip, light, press].map((v) => v.on("change", draw))
    return () => off.forEach((stop) => stop())
  }, [draw, trip, light, press])

  useEffect(() => {
    const goal = starred ? 2 : 0
    if (grab.current || Math.abs(trip.get() - goal) < 0.001) return
    const far = Math.abs(goal - trip.get())
    const move = animate(trip, goal, still ? { duration: 0 } : { duration: 0.34 + far * 0.34, ease: [0.45, 0.05, 0.3, 1], onComplete: () => { setLanded(starred); if (starred) { press.set(1); animate(press, 0, { type: "spring", stiffness: 520, damping: 12 }); animate(light, light.get() + 3.4, { duration: 1.1, ease: "easeOut" }) } } })
    return () => move.stop()
  }, [starred, trip, press, light, still])

  const change = (next: boolean): void => { setOwn(next); onStarredChange?.(next) }
  const down = (e: PointerEvent<HTMLSpanElement>): void => {
    if (starred || e.button) return
    e.currentTarget.setPointerCapture(e.pointerId)
    grab.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
  }
  const drag = (e: PointerEvent<HTMLSpanElement>): void => {
    const box = e.currentTarget.getBoundingClientRect()
    if (!grab.current) { light.set(-0.9 + ((e.clientX - box.left) / box.width - 0.5) * 2.4 + ((e.clientY - box.top) / box.height - 0.5)); return }
    // Only pulling away from the corner you hold lifts it.
    const pull = (e.clientX - grab.current.x) * 0.63 - (e.clientY - grab.current.y) * 0.78
    trip.set(Math.min(1, Math.max(0, pull / 118)))
  }
  const drop = (e: PointerEvent<HTMLSpanElement>): void => {
    if (!grab.current) return
    const moved = Math.hypot(e.clientX - grab.current.x, e.clientY - grab.current.y)
    grab.current = null
    if (moved < 6 || trip.get() > 0.45) change(true)
    else animate(trip, 0, still ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 24 })
  }
  const total = (count + (starred ? 1 : 0)).toLocaleString("en-US")
  return (
    <div className={`relative isolate w-[320px] select-none ${className}`} style={{ height: H }}>
      {/* The waxed sheet it comes on */}
      <span aria-hidden className="absolute rounded-[calc(var(--radius)*0.6+2px)] bg-[linear-gradient(160deg,#fbf3de,#e6d8b6)] shadow-[inset_0_1px_0_#fff,inset_0_0_0_1px_#0000000d,0_22px_30px_-18px_#000b]" style={{ left: SHEET.x, top: SHEET.y, width: SHEET.w, height: SHEET.h }}><span className="absolute inset-0 rounded-[inherit] bg-[linear-gradient(115deg,#fff9,#fff0_30%_62%,#fff6_74%,#fff0_84%)]" /></span>
      <button
        type="button"
        aria-pressed={starred}
        aria-label={`${label}. ${total} stars`}
        onClick={() => change(!starred)}
        className="absolute inset-x-0 bottom-0 flex h-20 items-center gap-3.5 rounded-[calc(var(--radius)*1.9)] bg-[linear-gradient(180deg,#34373e,#1b1d21)] pr-5 pl-[70px] text-left text-white shadow-[inset_0_1px_0_#ffffff40,inset_0_0_0_1px_#ffffff14,0_24px_34px_-20px_#000d] outline-offset-3 transition-[scale] duration-200 ease-out active:scale-[0.985]"
      >
        <span aria-hidden className="absolute left-3.5 grid size-12 place-items-center rounded-full bg-black/35 shadow-[inset_0_2px_4px_#000a,inset_0_-1px_0_#ffffff24]"><svg viewBox="0 0 24 24" className="size-6 opacity-55" fill="none" stroke="currentColor" strokeWidth="1.600" strokeDasharray="2.500 2.500" strokeLinejoin="round"><path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z" /></svg></span>
        <span className="min-w-0 flex-1 truncate text-[16px] font-semibold">{landed ? "Thank you" : label}</span>
        <span aria-hidden className="flex text-[19px] leading-7 font-semibold tabular-nums">
          {[...total].map((c, i, all) => (
            <span key={all.length - i} className="relative inline-block h-7 overflow-hidden">
              {/\d/.test(c) ? <motion.span initial={false} animate={{ y: `${-Number(c) * 10}%` }} transition={still ? { duration: 0 } : { type: "spring", stiffness: 190, damping: 21, delay: starred ? 0.86 : 0.1 }} className="flex flex-col">{Array.from({ length: 10 }, (_, d) => <span key={d} className="h-7">{d}</span>)}</motion.span> : c}
            </span>
          ))}
        </span>
      </button>
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 z-10 size-full" />
      <span aria-hidden onPointerDown={down} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop} className="absolute z-20 cursor-grab touch-none active:cursor-grabbing" style={{ left: SHEET.x, top: SHEET.y, width: SHEET.w, height: SHEET.h, pointerEvents: starred ? "none" : "auto" }} />
    </div>
  )
}
