"use client"

import { useCallback, useEffect, useImperativeHandle, useId, useRef, useState, type PointerEvent, type Ref } from "react"
import { useReducedMotion } from "motion/react"

type Dot = { x: number; y: number; w: number }
export type Signature = { kind: "ink"; svg: string } | { kind: "text"; text: string }
export type PenHandle = {
  /** Writes through these points by itself */
  write: (points: [x: number, y: number][]) => void
  clear: () => void
}

type FountainPenProps = {
  onChange?: (value: Signature | null) => void
  ink?: string
  /** Printed under the line */
  name?: string
  label?: string
  ref?: Ref<PenHandle>
  className?: string
}

const [W, H] = [320, 176]
const DRY = 1500

/** A smooth line through a list of points. */
function through(points: [number, number][]): [number, number][] {
  const out: [number, number][] = []
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)]!, points[i]!, points[i + 1]!, points[Math.min(points.length - 1, i + 2)]!]
    const steps = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.6))
    for (let s = 0; s < steps; s++) {
      const t = s / steps, at = (k: 0 | 1): number => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)
      out.push([at(0), at(1)])
    }
  }
  return [...out, points.at(-1)!]
}

/** Sign with real ink. Slow strokes are thick, fast ones are thin, and it shines until it dries. */
export function FountainPen({ onChange, ink = "#14286e", name, label = "Sign here", ref, className = "" }: FountainPenProps) {
  const uid = useId()
  const still = Boolean(useReducedMotion())
  const paper = useRef<HTMLCanvasElement>(null)
  const gloss = useRef<HTMLCanvasElement>(null)
  const nib = useRef<HTMLSpanElement>(null)
  const strokes = useRef<Dot[][]>([])
  const wet = useRef<{ a: Dot; b: Dot; c: Dot; born: number }[]>([])
  const last = useRef<{ x: number; y: number; at: number } | null>(null)
  const frames = useRef({ dry: 0, write: 0 })
  const [signed, setSigned] = useState(false)
  const [typing, setTyping] = useState(false)
  const [text, setText] = useState("")

  const brush = (canvas: HTMLCanvasElement): CanvasRenderingContext2D => {
    const ctx = canvas.getContext("2d")!, dots = Math.min(3, Math.max(1, devicePixelRatio || 1)) * 1.5
    if (canvas.width !== Math.round(W * dots)) { canvas.width = Math.round(W * dots); canvas.height = Math.round(H * dots) }
    ctx.setTransform(dots, 0, 0, dots, 0, 0)
    ctx.lineCap = ctx.lineJoin = "round"
    return ctx
  }
  const line = (ctx: CanvasRenderingContext2D, a: Dot, b: Dot, c: Dot): void => {
    ctx.beginPath()
    ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2)
    ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2)
    ctx.stroke()
  }
  // Fresh ink is darker, a little wider, and has a line of light on it. Then it sinks into the paper.
  const dry = useCallback(function tick(): void {
    const now = performance.now(), ctx = brush(gloss.current!)
    ctx.clearRect(0, 0, W, H)
    wet.current = wet.current.filter((s) => now - s.born < DRY)
    for (const s of wet.current) {
      const fresh = 1 - (now - s.born) / DRY
      ctx.globalAlpha = Math.min(1, fresh * 1.3)
      ctx.strokeStyle = `color-mix(in srgb, ${ink} 55%, #000)`
      ctx.lineWidth = s.b.w + 0.9 * fresh
      line(ctx, s.a, s.b, s.c)
    }
    ctx.strokeStyle = "#fff"
    for (const s of wet.current) {
      const fresh = 1 - (now - s.born) / DRY, up = s.b.w * 0.2
      ctx.globalAlpha = fresh * 0.8
      ctx.lineWidth = Math.max(0.35, s.b.w * 0.24)
      line(ctx, { ...s.a, x: s.a.x - up, y: s.a.y - up }, { ...s.b, x: s.b.x - up, y: s.b.y - up }, { ...s.c, x: s.c.x - up, y: s.c.y - up })
    }
    ctx.globalAlpha = 1
    frames.current.dry = wet.current.length ? requestAnimationFrame(tick) : 0
  }, [ink])

  const hold = (x: number, y: number, down: boolean): void => {
    if (!nib.current) return
    nib.current.style.transform = `translate(${x}px, ${y - (down ? 0 : 7)}px) rotate(${down ? 0 : 5}deg)`
    nib.current.style.opacity = "1"
  }
  const begin = (x: number, y: number): void => {
    strokes.current.push([{ x, y, w: 2.6 }])
    last.current = { x, y, at: performance.now() }
    const ctx = brush(paper.current!)
    ctx.fillStyle = ink
    ctx.beginPath()
    ctx.arc(x, y, 1.5, 0, 7)
    ctx.fill()
    setSigned(true)
  }
  const go = useCallback((x: number, y: number): void => {
    const stroke = strokes.current.at(-1), from = last.current
    if (!stroke || !from) return
    const far = Math.hypot(x - from.x, y - from.y), now = performance.now()
    if (far < 0.9) return
    const speed = far / Math.max(4, now - from.at), before = stroke.at(-1)!
    // A down stroke opens the nib, an up stroke closes it. Speed makes both thinner.
    const press = 2.7 + ((y - from.y) / far) * 1.05
    const w = before.w + (Math.max(0.9, press - speed * 1.15) - before.w) * 0.22
    stroke.push({ x, y, w })
    last.current = { x, y, at: now }
    if (stroke.length < 3) return
    const [a, b, c] = stroke.slice(-3) as [Dot, Dot, Dot], ctx = brush(paper.current!)
    ctx.strokeStyle = ink
    ctx.lineWidth = b.w
    line(ctx, a, b, c)
    if (still) return
    wet.current.push({ a, b, c, born: now })
    if (!frames.current.dry) frames.current.dry = requestAnimationFrame(dry)
  }, [ink, still, dry])

  const picture = (): string => {
    const n = (v: number): string => v.toFixed(1)
    const paths = strokes.current.flatMap((s) => s.slice(2).map((c, i) => { const a = s[i]!, b = s[i + 1]!; return `<path stroke-width="${n(b.w)}" d="M${n((a.x + b.x) / 2)} ${n((a.y + b.y) / 2)}Q${n(b.x)} ${n(b.y)} ${n((b.x + c.x) / 2)} ${n((b.y + c.y) / 2)}"/>` }))
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" fill="none" stroke="${ink}" stroke-linecap="round">${paths.join("")}</svg>`
  }
  const end = (): void => {
    if (!last.current) return
    last.current = null
    onChange?.({ kind: "ink", svg: picture() })
  }
  const park = (): void => { if (nib.current && !last.current) { nib.current.style.opacity = "0" } }
  const clear = useCallback((): void => {
    cancelAnimationFrame(frames.current.write)
    strokes.current = []
    wet.current = []
    last.current = null
    for (const c of [paper.current!, gloss.current!]) c.getContext("2d")!.clearRect(0, 0, W * 5, H * 5)
    if (nib.current) nib.current.style.opacity = "0"
    setSigned(false)
    setText("")
  }, [])

  const wipe = (): void => { clear(); onChange?.(null) }
  const write = (points: [number, number][]): void => {
    clear()
    setTyping(false)
    const path = through(points)
    begin(...path[0]!)
    if (still) { path.forEach(([x, y]) => go(x, y)); end(); return }
    let i = 0, before = performance.now(), owed = 0
    const step = (now: number): void => {
      const [px, py] = path[Math.max(0, i - 4)]!, [x, y] = path[i]!, [nx, ny] = path[Math.min(path.length - 1, i + 4)]!
      // A hand slows down in tight turns and runs on the straights.
      const bend = Math.abs(Math.atan2(Math.sin(Math.atan2(ny - y, nx - x) - Math.atan2(y - py, x - px)), Math.cos(Math.atan2(ny - y, nx - x) - Math.atan2(y - py, x - px))))
      owed += Math.min(40, now - before) * (0.33 - Math.min(0.2, bend * 0.17)) * Math.min(1, 0.4 + i / 40)
      before = now
      while (owed > 1 && i < path.length - 1) { i++; owed--; go(...path[i]!) }
      hold(...path[i]!, true)
      if (i < path.length - 1) frames.current.write = requestAnimationFrame(step)
      else { hold(...path[i]!, false); end(); park() }
    }
    frames.current.write = requestAnimationFrame(step)
  }
  useImperativeHandle(ref, () => ({ write, clear }))
  useEffect(() => {
    const all = frames.current
    return () => { cancelAnimationFrame(all.dry); cancelAnimationFrame(all.write); all.dry = 0 }
  }, [])

  const spot = (e: PointerEvent | globalThis.PointerEvent, box: DOMRect): [number, number] => [((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H]
  return (
    <section aria-label={label} className={`w-[320px] select-none ${className}`}>
      <div className="relative rounded-[calc(var(--radius)*0.8+2px)] bg-[#fbf6e9] text-[#2a2418] shadow-[inset_0_1px_0_#fff,inset_0_0_0_1px_#0000000f,0_1px_1px_#0003,0_26px_36px_-22px_#000b]" style={{ height: H }}>
        <span aria-hidden className="absolute inset-0 rounded-[inherit] bg-[repeating-linear-gradient(96deg,#7a5b1a09_0_1px,#0000_1px_3px),radial-gradient(120%_120%_at_10%_0%,#fff,#fff0_55%)]" />
        <span aria-hidden className="absolute inset-x-5 bottom-[46px] h-px bg-[#2a241866]" />
        <svg aria-hidden viewBox="0 0 12 12" className="absolute bottom-[52px] left-5 size-3" fill="none" stroke="#c0341a" strokeWidth="1.800" strokeLinecap="round"><path d="m1.500 1.500 9 9m0-9-9 9" /></svg>
        <p className="absolute inset-x-5 bottom-[18px] flex justify-between text-[13px] leading-5"><span>{name ?? label}</span></p>
        {typing ? <p aria-hidden className="absolute bottom-[50px] left-11 max-w-[250px] truncate text-[34px] leading-none italic" style={{ color: ink, fontFamily: "'Segoe Script','Snell Roundhand','Brush Script MT',cursive" }}>{text}</p> : null}
        <canvas ref={paper} aria-hidden className="absolute inset-0 size-full" />
        <canvas ref={gloss} aria-hidden className="absolute inset-0 size-full" />
        <span
          role="img"
          aria-label={signed ? "Signed" : "Empty signature field. Use Type instead for the keyboard."}
          hidden={typing}
          onPointerDown={(e) => {
            if (e.button) return
            cancelAnimationFrame(frames.current.write)
            e.currentTarget.setPointerCapture(e.pointerId)
            const at = spot(e, e.currentTarget.getBoundingClientRect())
            begin(...at)
            hold(...at, true)
          }}
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect(), many = e.nativeEvent.getCoalescedEvents?.() ?? []
            const at = spot(e, box)
            if (last.current) for (const one of many.length ? many : [e.nativeEvent]) go(...spot(one, box))
            hold(...at, Boolean(last.current))
          }}
          onPointerUp={(e) => { end(); if (e.pointerType !== "mouse") park() }}
          onPointerCancel={() => { end(); park() }}
          onPointerLeave={park}
          className="absolute inset-0 cursor-none touch-none rounded-[inherit]"
        />
        {/* The nib. Its tip is at 0, 0. */}
        <span ref={nib} aria-hidden className="pointer-events-none absolute top-0 left-0 z-10 transition-opacity duration-200" style={{ opacity: 0 }}>
          <span className="absolute top-1 left-1 h-3 w-24 origin-left rotate-[-26deg] rounded-full bg-black/30 blur-[5px]" />
          <svg viewBox="0 0 40 170" className="absolute top-0 left-0 h-[170px] w-10 origin-[50%_0] -translate-x-1/2 -rotate-[142deg] overflow-visible">
            <defs>
              <linearGradient id={`${uid}pen-gold`} x1="0" x2="1"><stop stopColor="#8a5a12" /><stop offset=".3" stopColor="#ffe9a8" /><stop offset=".5" stopColor="#d79a2c" /><stop offset="1" stopColor="#7a4d0d" /></linearGradient>
              <linearGradient id={`${uid}pen-body`} x1="0" x2="1"><stop stopColor="#060a1c" /><stop offset=".22" stopColor="#3454c8" /><stop offset=".34" stopColor="#c6d3ff" /><stop offset=".46" stopColor="#1d337f" /><stop offset="1" stopColor="#050817" /></linearGradient>
            </defs>
            <path d="M20 0C22 12 31 22 31 38V48H9V38C9 22 18 12 20 0z" fill={`url(#${uid}pen-gold)`} /><path d="M20 3V27" stroke="#4a2d05" strokeWidth=".9" /><circle cx="20" cy="29" r="2.300" fill="#2b1a03" />
            <path d="M8 46H32L34 74H6z" fill="#101114" /><path d="M12.500 47 11.500 73" stroke="#fff" strokeOpacity=".4" strokeWidth="1.600" />
            <rect x="5" y="73" width="30" height="7" rx="2" fill={`url(#${uid}pen-gold)`} />
            <path d="M5 80H35L33.500 158a13.500 11 0 0 1-27 0z" fill={`url(#${uid}pen-body)`} />
          </svg>
        </span>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        {typing ? (
          <input autoFocus value={text} onChange={(e) => { setText(e.target.value); onChange?.(e.target.value.trim() ? { kind: "text", text: e.target.value.trim() } : null) }} aria-label="Your name" autoComplete="name" placeholder="Your name" className="min-h-11 min-w-0 flex-1 rounded-[calc(var(--radius)*1.200)] border border-foreground/40 bg-transparent px-3.5 text-[16px] outline-offset-2 placeholder:text-muted-foreground" />
        ) : null}
        <button type="button" onClick={() => { wipe(); setTyping(!typing) }} className="min-h-11 rounded-[calc(var(--radius)*1.200)] bg-foreground/8 px-4 text-[15px] font-semibold outline-offset-2 transition-[scale,background-color] duration-150 ease-out hover:bg-foreground/14 active:scale-[0.97]">{typing ? "Draw" : "Type instead"}</button>
        {typing ? null : <button type="button" disabled={!signed} onClick={wipe} className="min-h-11 rounded-[calc(var(--radius)*1.200)] bg-foreground px-4 text-[15px] font-semibold text-background outline-offset-2 transition-[scale,opacity] duration-150 ease-out active:scale-[0.97] disabled:opacity-35">Clear</button>}
      </div>
      <p role="status" className="sr-only">{signed ? "Signed" : ""}</p>
    </section>
  )
}
