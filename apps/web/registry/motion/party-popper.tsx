"use client"

import { useCallback, useEffect, useImperativeHandle, useId, useRef, type ReactNode, type Ref } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"

export type PopperHandle = { pop: () => void }
type PartyPopperProps = {
  /** What you are celebrating. Paper lands on top of it */
  children: ReactNode
  onPop?: () => void
  colors?: string[]
  /** How many pieces of paper */
  amount?: number
  label?: string
  ref?: Ref<PopperHandle>
  className?: string
}

type Paper = { x: number; y: number; vx: number; vy: number; spin: number; turn: number; tilt: number; flip: number; w: number; h: number; color: string; shape: 0 | 1 | 2; sway: number; rest: number; age: number }

const [W, H, SIDE, TOP] = [320, 372, 64, 40]
const MOUTH = { x: W / 2, y: 226 }
const PULL = 44

/** Pull the ring. Paper flies, turns over in the air, and lands on what you are celebrating. */
export function PartyPopper({ children, onPop, colors = ["#ff5a2b", "#ffc62e", "#2f66ff", "#19b37a", "#ff8fc0", "#fff6e4"], amount = 130, label = "Celebrate", ref, className = "" }: PartyPopperProps) {
  const uid = useId()
  const still = Boolean(useReducedMotion())
  const canvas = useRef<HTMLCanvasElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const papers = useRef<Paper[]>([])
  const frame = useRef(0)
  const armed = useRef(true)
  const moved = useRef(false)
  const pull = useMotionValue(0)
  const kick = useMotionValue(0)
  const cord = useTransform(pull, (v) => `M160 323V${340 + v}`)
  const squash = useTransform(kick, [0, 1], [1, 0.9])
  const flash = useTransform(kick, [0, 0.3, 1], [0, 0.4, 1])

  const fly = useCallback((): void => {
    let before = performance.now(), smoke = 1
    const c = canvas.current!, ctx = c.getContext("2d")!, dots = Math.min(2, devicePixelRatio || 1)
    const wide = W + SIDE * 2, tall = H + TOP
    c.width = wide * dots
    c.height = tall * dots
    const whole = box.current!.getBoundingClientRect(), edge = card.current!.getBoundingClientRect(), k = W / whole.width
    const shelf = { y: (edge.top - whole.top) * k, a: (edge.left - whole.left) * k + 6, b: (edge.right - whole.left) * k - 6 }
    const tick = (now: number): void => {
      const dt = Math.min(0.032, (now - before) / 1000)
      before = now
      ctx.setTransform(dots, 0, 0, dots, SIDE * dots, TOP * dots)
      ctx.clearRect(-SIDE, -TOP, wide, tall)
      smoke *= Math.exp(-dt * 4.2)
      if (smoke > 0.02) {
        const r = 24 + (1 - smoke) * 74, g = ctx.createRadialGradient(MOUTH.x, MOUTH.y - 20, 0, MOUTH.x, MOUTH.y - 20 - (1 - smoke) * 26, r)
        g.addColorStop(0, `rgb(255 240 205 / ${smoke * 0.75})`)
        g.addColorStop(1, "rgb(255 240 205 / 0)")
        ctx.fillStyle = g
        ctx.fillRect(-SIDE, -TOP, wide, tall)
      }
      for (const p of papers.current) {
        p.age += dt
        if (!p.rest) {
          // Paper is nearly all drag: it shoots out, stops, then rocks its way down.
          const slow = Math.exp(-dt * 3.1), was = p.y
          p.vx = p.vx * slow + Math.sin(p.age * p.sway + p.flip) * 74 * dt
          p.vy = p.vy * slow + 330 * dt
          p.x += p.vx * dt
          p.y += p.vy * dt
          p.turn += p.spin * dt * (0.35 + Math.min(1, Math.abs(p.vy) / 260))
          p.tilt += p.flip * dt
          const floor = H - 3 - p.sway * 0.9
          if (p.vy > 0 && was <= shelf.y && p.y > shelf.y - 1 && p.x > shelf.a && p.x < shelf.b) { p.y = shelf.y - 1 - p.sway * 0.35; p.rest = 0.001 }
          else if (p.y > floor) { p.y = floor; p.rest = 0.001 }
        } else p.rest += dt
        const gone = p.rest > 2.6 ? Math.max(0, 1 - (p.rest - 2.6) * 1.6) : 1
        if (!gone) continue
        // Lying flat it is only a sliver. In the air both sides show, one darker than the other.
        const settle = p.rest ? Math.min(1, p.rest * 7) : 0
        const face = Math.cos(p.tilt), thin = Math.max(0.12, Math.abs(face)) * (1 - settle) + 0.3 * settle
        ctx.save()
        ctx.globalAlpha = gone
        ctx.translate(p.x, p.y)
        ctx.rotate(p.turn * (1 - settle) + Math.sin(p.turn) * 0.22 * settle)
        ctx.scale(1, thin)
        ctx.fillStyle = p.color
        if (p.shape === 1) { ctx.beginPath(); ctx.arc(0, 0, p.w * 0.55, 0, 7); ctx.fill() }
        else if (p.shape === 2) {
          ctx.strokeStyle = p.color
          ctx.lineWidth = 3.2
          ctx.beginPath()
          for (let i = 0; i <= 14; i++) ctx.lineTo((i - 7) * 2.5, Math.sin(i * 0.95 + p.age * 7 * (1 - settle)) * 4.6)
          ctx.stroke()
        } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        if (p.shape !== 2 && !settle) {
          ctx.fillStyle = face > 0 ? `rgb(255 255 255 / ${Math.max(0, face - 0.62) * 1.3})` : "rgb(0 0 0 / .28)"
          if (p.shape === 1) { ctx.beginPath(); ctx.arc(0, 0, p.w * 0.55, 0, 7); ctx.fill() } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        }
        ctx.restore()
      }
      papers.current = papers.current.filter((p) => p.rest < 3.3)
      frame.current = papers.current.length || smoke > 0.02 ? requestAnimationFrame(tick) : 0
    }
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(tick)
  }, [])

  const pop = useCallback((): void => {
    onPop?.()
    if (still) return
    kick.set(1)
    animate(kick, 0, { type: "spring", stiffness: 260, damping: 11 })
    for (let i = 0; i < amount; i++) {
      const way = -Math.PI / 2 + (Math.random() - 0.5) * 1.15, power = 420 + Math.random() ** 0.7 * 760
      papers.current.push({
        x: MOUTH.x + (Math.random() - 0.5) * 44, y: MOUTH.y - Math.random() * 10, vx: Math.cos(way) * power * 0.86, vy: Math.sin(way) * power,
        spin: (Math.random() - 0.5) * 13, turn: Math.random() * 6, tilt: Math.random() * 6, flip: 5 + Math.random() * 9,
        w: 6 + Math.random() * 5, h: 9 + Math.random() * 6, color: colors[i % colors.length]!, shape: i % 11 === 0 ? 2 : i % 5 === 0 ? 1 : 0, sway: 2.2 + Math.random() * 3.2, rest: 0, age: 0,
      })
    }
    // Two quick presses share one storm instead of slowing the page down.
    papers.current = papers.current.slice(-amount * 2)
    fly()
  }, [amount, colors, fly, kick, onPop, still])
  const tug = useCallback((): void => {
    void animate(pull, still ? 0 : PULL, { duration: still ? 0 : 0.16, ease: "easeOut" }).then(() => { pop(); animate(pull, 0, still ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 13 }) })
  }, [pop, pull, still])
  useImperativeHandle(ref, () => ({ pop: tug }), [tug])
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  return (
    <div ref={box} className={`relative isolate select-none ${className}`} style={{ width: W, height: H }}>
      <div ref={card} className="absolute inset-x-8 top-14 z-10">{children}</div>
      <motion.svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 z-20 size-full overflow-visible" style={{ scaleY: squash, transformOrigin: "50% 100%" }}>
        <defs>
          <linearGradient id={`${uid}pop-a`} x1="0" x2="1"><stop stopColor="#0a1f7d" /><stop offset=".22" stopColor="#3f74ff" /><stop offset=".33" stopColor="#d5e2ff" /><stop offset=".46" stopColor="#2a5cf5" /><stop offset="1" stopColor="#071650" /></linearGradient>
          <linearGradient id={`${uid}pop-b`} x1="0" x2="1"><stop stopColor="#7d5010" /><stop offset=".22" stopColor="#ffc648" /><stop offset=".33" stopColor="#fff6d6" /><stop offset=".46" stopColor="#e9a525" /><stop offset="1" stopColor="#6a420a" /></linearGradient>
          <clipPath id={`${uid}pop-c`}><path d="M112 226H208L173 322a13 6 0 0 1-26 0z" /></clipPath>
        </defs>
        <ellipse cx="160" cy="226" rx="48" ry="9" fill="#150a02" />
        <g clipPath={`url(#${uid}pop-c)`}>
          <path d="M100 220H220V340H100z" fill={`url(#${uid}pop-a)`} />
          {[232, 264, 296].map((y) => <path key={y} d={`M100 ${y + 14} 220 ${y - 12}V${y + 3}L100 ${y + 29}z`} fill={`url(#${uid}pop-b)`} />)}
        </g>
        <path d="M112 226a48 9 0 0 0 96 0l-3.500 9.500a44.500 8.500 0 0 1-89 0z" fill={`url(#${uid}pop-b)`} />
        <motion.ellipse cx="160" cy="226" rx="44" ry="7.500" fill="#ffe9b0" style={{ opacity: flash }} />
        <motion.path d={cord} stroke="#e9e2d2" strokeWidth="2.600" strokeLinecap="round" /><motion.path d={cord} stroke="#0004" strokeWidth="2.600" strokeDasharray="1.500 3" />
      </motion.svg>
      <motion.button
        type="button"
        aria-label={label}
        style={{ y: pull }}
        onPointerDown={() => { armed.current = true; moved.current = false }}
        onPanStart={() => { moved.current = true }}
        onPan={(_, info) => {
          if (!armed.current) return
          pull.set(Math.max(0, info.offset.y) / (1 + Math.max(0, info.offset.y) / 260))
          if (pull.get() > PULL) { armed.current = false; pop(); animate(pull, 0, { type: "spring", stiffness: 520, damping: 13 }) }
        }}
        onPanEnd={() => { if (armed.current) animate(pull, 0, { type: "spring", stiffness: 420, damping: 14 }) }}
        onClick={() => { if (!moved.current) tug(); moved.current = false }}
        className="absolute top-[332px] left-1/2 z-30 grid size-12 -translate-x-1/2 cursor-grab touch-none place-items-center rounded-full outline-offset-0 active:cursor-grabbing"
      >
        <span aria-hidden className="size-8 rounded-full border-[5px] border-[#dca02f] shadow-[inset_0_1px_1px_#0007,inset_0_-1px_1px_#fff8,0_1px_0_#fff3a8,0_-1px_0_#fff0b8,0_3px_5px_#0006]" />
      </motion.button>
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute z-40 max-w-none" style={{ left: -SIDE, top: -TOP, width: W + SIDE * 2, height: H + TOP }} />
    </div>
  )
}
