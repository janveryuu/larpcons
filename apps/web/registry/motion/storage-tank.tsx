"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useSpring } from "motion/react"

export type TankItem = { id: string; name: string; size: number; color: string; /** Can be emptied from here */ clear?: boolean }

const N = 44 // Points along each surface
const LIP = 11 // Half the height of a surface seen from slightly above
const PAD = 8

type Surface = { h: Float32Array; v: Float32Array }
type Bubble = { x: number; y: number; r: number; s: number; sway: number }
type Tank = { fill: (levels: number[]) => void; mark: (index: number) => void; stir: (x: number, y: number, dx: number, dy: number) => void; stop: () => void }

const hex = (c: string): number[] => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
const shade = (c: string, by: number, a = 1): string => `rgb(${hex(c).map((v) => Math.round(by > 0 ? v + (255 - v) * by : v * (1 + by))).join(" ")} / ${a})`

/** Liquids that do not mix, one on top of the other. Each surface is a row of springs tied to its neighbours. */
function tank(canvas: HTMLCanvasElement, colors: string[], start: number[], still: boolean): Tank {
  const ctx = canvas.getContext("2d")!
  const level = [...start], speed = start.map(() => 0)
  let goal = [...start], marked = -1, glow = start.map(() => 0), frame = 0, last = 0, bubbles: Bubble[] = []
  const surfaces: Surface[] = start.map(() => ({ h: new Float32Array(N), v: new Float32Array(N) }))
  let W = 0, H = 0

  const tops = (): number[] => {
    let y = H - PAD
    return level.map((l) => (y -= Math.max(0, l) * (H - PAD - LIP * 2)))
  }
  const curve = (i: number, base: number, side: 1 | -1, back = false): void => {
    const s = surfaces[i]
    for (let k = 0; k < N; k++) {
      const n = back ? N - 1 - k : k, u = (n / (N - 1)) * 2 - 1
      const y = base + side * LIP * Math.sqrt(Math.max(0, 1 - u * u)) + (s ? s.h[n]! * (side > 0 ? 1 : -0.55) : 0)
      if (!k && !back) ctx.moveTo(0, y)
      ctx.lineTo((n / (N - 1)) * W, y)
    }
  }
  const paint = (): void => {
    const scale = Math.min(2, devicePixelRatio || 1)
    W = canvas.clientWidth; H = canvas.clientHeight
    if (canvas.width !== Math.round(W * scale)) { canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale) }
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    ctx.clearRect(0, 0, W, H)
    const at = tops()
    colors.forEach((c, i) => {
      if (level[i]! < 0.002) return
      const round = ctx.createLinearGradient(0, 0, W, 0)
      for (const [stop, by] of [[0, -0.42], [0.1, -0.12], [0.28, 0.26], [0.42, 0.08], [0.72, -0.03], [0.92, -0.3], [1, -0.5]] as const) round.addColorStop(stop, shade(c, by + glow[i]! * 0.12))
      ctx.beginPath()
      curve(i, at[i]!, 1)
      if (i) curve(i - 1, at[i - 1]!, 1, true)
      else { ctx.lineTo(W, H); ctx.lineTo(0, H) }
      ctx.closePath()
      ctx.fillStyle = round
      ctx.fill()
      // Deeper colour at the bottom of each layer, where the light does not reach.
      const low = i ? at[i - 1]! : H, deep = ctx.createLinearGradient(0, at[i]!, 0, low + LIP)
      deep.addColorStop(0, "rgb(255 255 255 / .16)"); deep.addColorStop(0.35, "rgb(255 255 255 / 0)"); deep.addColorStop(1, "rgb(0 0 0 / .26)")
      ctx.fillStyle = deep
      ctx.fill()
    })
    const top = level.reduce((best, l, i) => (l > 0.002 ? i : best), -1)
    colors.forEach((c, i) => {
      if (level[i]! < 0.002) return
      ctx.beginPath()
      curve(i, at[i]!, -1)
      curve(i, at[i]!, 1, true)
      ctx.closePath()
      const lid = ctx.createLinearGradient(0, 0, W, 0)
      // Only the top surface is open to the air. The others show as light bending inside the liquid above.
      if (i === top) { lid.addColorStop(0, shade(c, -0.08)); lid.addColorStop(0.32, shade(c, 0.55)); lid.addColorStop(1, shade(c, 0)) }
      else { lid.addColorStop(0, "rgb(255 255 255 / .04)"); lid.addColorStop(0.32, "rgb(255 255 255 / .3)"); lid.addColorStop(1, "rgb(255 255 255 / .06)") }
      ctx.fillStyle = lid
      ctx.fill()
      ctx.beginPath()
      curve(i, at[i]!, 1)
      ctx.strokeStyle = shade(c, 0.72, i === top ? 0.85 : 0.5)
      ctx.lineWidth = 1.2
      ctx.stroke()
    })
    for (const b of bubbles) {
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fillStyle = "rgb(255 255 255 / .2)"; ctx.fill()
      ctx.strokeStyle = "rgb(255 255 255 / .62)"; ctx.lineWidth = 0.8; ctx.stroke()
      ctx.beginPath(); ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.35, b.r * 0.28, 0, 7); ctx.fillStyle = "#fff"; ctx.fill()
    }
  }
  const step = (now: number): void => {
    const dt = Math.min(0.034, last ? (now - last) / 1000 : 0.016)
    last = now
    let busy = bubbles.length > 0
    level.forEach((l, i) => {
      speed[i] = (speed[i]! + (goal[i]! - l) * 34 * dt) * Math.exp(-dt * 7.6)
      level[i] = Math.max(0, l + speed[i]! * dt)
      if (Math.abs(goal[i]! - level[i]!) > 0.0004 || Math.abs(speed[i]!) > 0.001) busy = true
      else { level[i] = goal[i]!; speed[i] = 0 }
      const want = marked === i ? 1 : 0
      glow[i]! += (want - glow[i]!) * (1 - Math.exp(-dt * 9))
      if (Math.abs(want - glow[i]!) > 0.01) busy = true
    })
    for (let sub = 0; sub < 2; sub++) surfaces.forEach(({ h, v }) => {
      const d = dt / 2
      for (let k = 0; k < N; k++) {
        const l = h[Math.max(0, k - 1)]!, r = h[Math.min(N - 1, k + 1)]!
        v[k] = (v[k]! + ((l + r - 2 * h[k]!) * 2600 - h[k]! * 26) * d) * Math.exp(-d * 1.5)
      }
      let mean = 0
      for (let k = 0; k < N; k++) { h[k] = Math.max(-22, Math.min(22, h[k]! + v[k]! * d)); mean += h[k]! / N }
      for (let k = 0; k < N; k++) { h[k]! -= mean; if (Math.abs(h[k]!) > 0.06 || Math.abs(v[k]!) > 0.8) busy = true }
    })
    const at = tops(), surface = Math.min(...at)
    bubbles = bubbles.filter((b) => { b.y -= b.s * dt; b.x += Math.sin(b.y * 0.09 + b.sway) * 9 * dt; return b.y > surface + 2 })
    paint()
    frame = busy ? requestAnimationFrame(step) : 0
  }
  const wake = (): void => { if (!frame) { last = 0; frame = requestAnimationFrame(step) } }
  const fizz = (x: number, y: number, count: number): void => {
    for (let i = 0; i < count && bubbles.length < 34; i++) bubbles.push({ x: Math.max(9, Math.min(W - 9, x + (Math.random() - 0.5) * 46)), y: y + Math.random() * 16, r: 1.3 + Math.random() * 2.7, s: 34 + Math.random() * 52, sway: Math.random() * 6 })
  }
  const size = new ResizeObserver(() => paint())
  size.observe(canvas)
  paint()
  return {
    fill: (levels) => {
      const at = tops()
      levels.forEach((l, i) => {
        const by = l - goal[i]!
        if (Math.abs(by) < 0.001 || still) return
        // Everything above drops, so the surfaces swing.
        surfaces.forEach((s, n) => { if (n >= i) for (let k = 0; k < N; k++) s.v[k]! += Math.cos((k / (N - 1)) * Math.PI) * Math.min(1, Math.abs(by) * 5) * (n % 2 ? -150 : 150) })
        fizz(W * 0.5, at[i]! + 14, 16)
      })
      goal = [...levels]
      if (still) { levels.forEach((l, i) => (level[i] = l)); paint() } else wake()
    },
    mark: (i) => { marked = i; if (still) { glow = glow.map((_, n) => (n === i ? 1 : 0)); paint() } else wake() },
    stir: (x, y, dx, dy) => {
      if (still) return
      const at = tops(), near = Math.round((x / W) * (N - 1))
      surfaces.forEach(({ v }, i) => {
        const close = Math.exp(-(((y - at[i]!) / 34) ** 2))
        for (let k = 0; k < N; k++) v[k]! += Math.exp(-(((k - near) / 5) ** 2)) * close * Math.max(-70, Math.min(70, dy * 7)) + ((k - near) / N) * close * Math.max(-46, Math.min(46, -dx * 4))
      })
      if (y > Math.min(...at) && Math.random() < 0.2) fizz(x, y, 1)
      wake()
    },
    stop: () => { cancelAnimationFrame(frame); frame = 1; size.disconnect() },
  }
}

const read = (n: number): string => n.toFixed(1)

type StorageTankProps = {
  items: TankItem[]
  capacity: number
  unit?: string
  title?: string
  /** What has been emptied. Leave it out and the tank keeps it */
  freed?: string[]
  onFreedChange?: (ids: string[]) => void
  selected?: string
  onSelectedChange?: (id: string) => void
  className?: string
}

/** Storage as coloured liquids in one glass tank. Empty one and the rest settle. */
export function StorageTank({ items, capacity, unit = "GB", title = "Storage", freed, onFreedChange, selected, onSelectedChange, className = "" }: StorageTankProps) {
  const still = useReducedMotion()
  const canvas = useRef<HTMLCanvasElement>(null)
  const liquid = useRef<Tank | null>(null)
  const last = useRef<{ x: number; y: number } | null>(null)
  const [ownFreed, setOwnFreed] = useState<string[]>([])
  const [ownPick, setOwnPick] = useState(items.find((i) => i.clear)?.id ?? items[0]!.id)
  const gone = freed ?? ownFreed
  const pick = selected ?? ownPick
  const size = (i: TankItem): number => (gone.includes(i.id) ? 0 : i.size)
  const levels = items.map((i) => size(i) / capacity)
  const used = items.reduce((sum, i) => sum + size(i), 0)
  const chosen = items.find((i) => i.id === pick) ?? items[0]!
  const empty = gone.includes(chosen.id)

  const first = useRef({ levels, colors: items.map((i) => i.color) })
  useEffect(() => {
    const t = tank(canvas.current!, first.current.colors, first.current.levels, Boolean(still))
    liquid.current = t
    return () => { t.stop(); liquid.current = null }
  }, [still])
  const flat = levels.join()
  useEffect(() => { liquid.current?.fill(flat.split(",").map(Number)) }, [flat, still])
  const index = items.indexOf(chosen)
  useEffect(() => { liquid.current?.mark(empty ? -1 : index) }, [index, empty, still])

  const count = useSpring(used, { stiffness: 80, damping: 20 })
  const [shown, setShown] = useState(used)
  useEffect(() => { if (still) count.jump(used); else count.set(used) }, [used, count, still])
  useMotionValueEvent(count, "change", setShown)

  const free = (ids: string[]): void => { setOwnFreed(ids); onFreedChange?.(ids) }
  const choose = (id: string): void => { setOwnPick(id); onSelectedChange?.(id) }
  const move = (e: PointerEvent): void => {
    const b = e.currentTarget.getBoundingClientRect(), p = { x: e.clientX - b.x, y: e.clientY - b.y }
    if (last.current) liquid.current?.stir(p.x, p.y, p.x - last.current.x, p.y - last.current.y)
    last.current = p
  }

  return (
    <section aria-label={title} className={`flex w-[304px] items-stretch gap-3.5 select-none ${className}`}>
      <div className="relative w-[122px] shrink-0 pt-[18px]">
        <div aria-hidden className="absolute inset-x-1 -bottom-3 h-7 rounded-[50%] bg-black/50 blur-lg" />
        <div aria-hidden className="absolute inset-x-[7px] top-0 z-10 h-[26px] rounded-[9px] bg-[linear-gradient(90deg,#4c5159,#b9bec6_14%,#fff_30%,#c5cad1_44%,#858b95_70%,#565b64_90%,#3b3f46)] shadow-[inset_0_1.500px_0_#fffc,inset_0_-2px_0_#0003,0_4px_6px_-2px_#0008]" />
        <div onPointerMove={move} onPointerLeave={() => { last.current = null }} className="relative h-[292px] overflow-hidden rounded-[30px] bg-[linear-gradient(90deg,#ffffff2e,#ffffff0d_22%,#ffffff08_70%,#ffffff24)] shadow-[inset_0_0_0_1.500px_#ffffff40,0_0_0_1px_#0003]">
          <canvas ref={canvas} aria-hidden className="absolute inset-[6px] h-[calc(100%-12px)] w-[calc(100%-12px)] rounded-[25px]" />
          <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(90deg,#fff0_7%,#ffffff8c_11%,#ffffff5c_16%,#fff0_20%,#fff0_82%,#ffffff33_88%,#fff0_93%)] shadow-[inset_0_-14px_18px_-10px_#0008,inset_0_18px_16px_-12px_#0009,inset_0_0_10px_#0005]" />
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col pt-3">
        <p className="text-[14px] opacity-65">{title}</p>
        <p className="mt-0.5 flex items-baseline gap-1.5 whitespace-nowrap"><span className="text-[34px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{read(shown)}</span><span className="text-[14px] opacity-65">of {capacity} {unit}</span></p>
        <div role="group" aria-label="What is stored" className="mt-3 flex flex-col">
          {[...items].reverse().map((i) => (
            <button key={i.id} type="button" aria-pressed={i === chosen} onClick={() => choose(i.id)} className="-ml-2 flex min-h-11 items-center gap-2.5 rounded-[calc(var(--radius)*0.9)] px-2.5 text-[15px] transition-colors outline-current hover:bg-current/5 focus-visible:outline-2 aria-pressed:bg-current/10">
              <span aria-hidden className="size-3 shrink-0 rounded-full shadow-[inset_0_1px_1px_#fff8,inset_0_-1px_2px_#0005]" style={{ background: i.color }} />
              <span className="flex-1 truncate text-left font-medium">{i.name}</span>
              <span className="text-[14px] tabular-nums opacity-70">{read(size(i))}</span>
            </button>
          ))}
        </div>
        <button type="button" disabled={!chosen.clear} onClick={() => free(empty ? gone.filter((g) => g !== chosen.id) : [...gone, chosen.id])} className="mt-auto min-h-11 overflow-hidden rounded-[calc(var(--radius)*1.100)] bg-foreground px-3 text-[15px] font-semibold text-background transition-[scale,opacity] duration-200 outline-offset-2 outline-current focus-visible:outline-2 active:scale-[0.97] disabled:bg-current/10 disabled:text-current disabled:active:scale-100">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={chosen.clear ? String(empty) : "no"} className="block" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.2 }}>{!chosen.clear ? "Needed to run" : empty ? "Put it back" : `Empty ${chosen.name}`}</motion.span>
          </AnimatePresence>
        </button>
      </div>
      <p role="status" className="sr-only">{ownFreed.length || !freed ? `${read(used)} of ${capacity} ${unit} used` : ""}</p>
    </section>
  )
}
