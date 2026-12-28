"use client"

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { motion, useAnimate, useReducedMotion, useSpring, useTransform } from "motion/react"

const TURN = 60
const NUMBERS = Array.from({ length: 12 }, (_, i) => i * 5)
const round = (n: number): number => Math.round(n * 100) / 100
const spot = (n: number, r: number): [x: number, y: number] => {
  // Numbers run anticlockwise, so winding clockwise brings up more time.
  const a = ((-n * 6 - 90) * Math.PI) / 180
  return [round(110 + r * Math.cos(a)), round(110 + r * Math.sin(a))]
}

type WindTimerProps = {
  /** What one mark on the dial is worth. Default minute. */
  unit?: "minute" | "second"
  /** Marks set at the start */
  defaultValue?: number
  onDone?: () => void
  label?: string
  className?: string
}

/** Wind it up, let go, and it ticks back to zero. */
export function WindTimer({ unit = "minute", defaultValue = 0, onDone, label = "Timer", className = "" }: WindTimerProps) {
  const [scope, run] = useAnimate<HTMLDivElement>()
  const still = useReducedMotion()
  const worth = unit === "minute" ? 60 : 1
  const [left, setLeft] = useState(defaultValue * worth)
  const [state, setState] = useState<"set" | "running" | "done">("set")
  const dial = useSpring(defaultValue, { stiffness: 700, damping: 24 })
  const rotate = useTransform(dial, (v) => v * 6)
  const drag = useRef<{ angle: number; value: number } | null>(null)

  useEffect(() => {
    if (state !== "running") return
    // Measured against the clock, so a sleeping tab still ends on time.
    const end = Date.now() + left * 1000
    const timer = setInterval(() => {
      const now = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setLeft(now)
      if (still) dial.jump(now / worth)
      else dial.set(now / worth)
      if (now) return
      clearInterval(timer)
      setState("done")
      onDone?.()
      if (!still && scope.current) run(scope.current, { rotate: [0, ...Array.from({ length: 18 }, (_, i) => (i % 2 ? 2.6 : -2.6) * (1 - i / 20)), 0] }, { duration: 1.1, ease: "linear" })
    }, 200)
    return () => clearInterval(timer)
    // `left` seeds the end time once. Listing it would restart the clock on every tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  const set = (marks: number, jump = false): void => {
    const next = Math.max(0, Math.min(TURN - 1, marks))
    if (jump || still) dial.jump(next)
    else dial.set(next)
    setLeft(Math.round(next) * worth)
    setState("set")
  }
  const angle = (e: PointerEvent<HTMLElement>): number => {
    const box = e.currentTarget.getBoundingClientRect()
    return (Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2) * 180) / Math.PI
  }
  const down = (e: PointerEvent<HTMLElement>): void => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { angle: angle(e), value: left / worth }
    setState("set")
  }
  const move = (e: PointerEvent<HTMLElement>): void => {
    const held = drag.current
    if (!held) return
    const now = angle(e)
    const turned = ((now - held.angle + 540) % 360) - 180
    held.angle = now
    held.value = Math.max(0, Math.min(TURN - 1, held.value + turned / 6))
    set(held.value, true)
  }
  const up = (): void => {
    if (!drag.current) return
    const marks = Math.round(drag.current.value)
    drag.current = null
    set(marks)
    if (marks) setState("running")
  }
  const key = (e: KeyboardEvent): void => {
    const marks = Math.round(left / worth)
    const next = { ArrowRight: marks + 1, ArrowUp: marks + 1, ArrowLeft: marks - 1, ArrowDown: marks - 1, PageUp: marks + 5, PageDown: marks - 5, Home: 0, End: TURN - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    set(next)
  }

  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`
  return (
    <div className={`grid w-[236px] gap-4 ${className}`}>
      <div ref={scope} className="relative rounded-[calc(var(--radius)*2.6)] bg-secondary p-2">
        <span aria-hidden className="absolute top-[3px] left-1/2 z-1 size-0 -translate-x-1/2 border-x-[9px] border-t-[15px] border-x-transparent border-t-foreground" />
        <motion.div
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={TURN - 1}
          aria-valuenow={Math.round(left / worth)}
          aria-valuetext={time}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onKeyDown={key}
          className="relative size-[220px] cursor-grab touch-none rounded-full outline-offset-3 select-none active:cursor-grabbing"
        >
          <motion.svg style={{ rotate }} viewBox="0 0 220 220" className="size-full" aria-hidden>
            <circle cx="110" cy="110" r="109" className="fill-primary" />
            {Array.from({ length: TURN }, (_, n) => {
              const [x1, y1] = spot(n, 102)
              const [x2, y2] = spot(n, n % 5 ? 96 : 91)
              return <path key={n} d={`M${x1} ${y1}L${x2} ${y2}`} className={n % 5 ? "stroke-primary-foreground/50" : "stroke-primary-foreground"} strokeWidth={n % 5 ? 1.2 : 2} />
            })}
            {NUMBERS.map((n) => {
              const [x, y] = spot(n, 77)
              return <text key={n} x={x} y={y} transform={`rotate(${-n * 6} ${x} ${y})`} textAnchor="middle" dominantBaseline="central" className="fill-primary-foreground text-[14px] font-semibold tabular-nums">{n}</text>
            })}
            <circle cx="110" cy="110" r="55" className="fill-primary-foreground" />
            <rect x="97" y="48" width="26" height="124" rx="9" className="fill-primary stroke-primary-foreground" strokeWidth="3" />
            <path d="M110 56V82" className="stroke-primary-foreground" strokeWidth="3" strokeLinecap="round" />
          </motion.svg>
        </motion.div>
      </div>
      <div className="flex items-center justify-between pl-1">
        <span className="text-[30px] leading-none font-semibold tracking-tight tabular-nums">{state === "done" ? "Done" : time}</span>
        <button type="button" disabled={!left} onClick={() => setState(state === "running" ? "set" : "running")} className="min-h-11 rounded-lg border border-border bg-card px-4 text-[15px] font-medium transition-[scale] duration-150 active:scale-[0.96] disabled:opacity-45">{state === "running" ? "Pause" : "Start"}</button>
      </div>
      <span role="status" className="sr-only">{state === "done" ? "Time is up" : ""}</span>
    </div>
  )
}
