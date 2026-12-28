"use client"

import { useId, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, type AnimationPlaybackControls } from "motion/react"

const GAP = 13 // Pixels between two marks on the tape
const TURN = 0.15 // How far the wheel turns for one mark, in radians
const RIDGES = Math.round((Math.PI * 2) / TURN)
const [W, H] = [288, 74]
const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v))

/** The visible half of a ridged cylinder: every ridge gets thinner towards the edge. */
function ridges(turn: number): [lit: string, dark: string] {
  let lit = ""
  let dark = ""
  const r = W / 2 + 6
  for (let i = 0; i < RIDGES; i++) {
    const a = ((i * TURN + turn) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI
    if (Math.abs(a) > Math.PI / 2) continue
    const [x1, x2, x3] = [a - TURN * 0.36, a - TURN * 0.04, a + TURN * 0.36].map((v) => (W / 2 + r * Math.sin(v)).toFixed(2))
    lit += `M${x1} 0H${x2}V${H}H${x1}Z`
    dark += `M${x2} 0H${x3}V${H}H${x2}Z`
  }
  return [lit, dark]
}
const [LIT, DARK] = ridges(0)

type ThumbwheelProps = {
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  label: string
  unit?: string
  /** A longer mark and a number on every nth mark */
  every?: number
  /** Colour of the pointer */
  color?: string
  className?: string
}

/** A knurled wheel with a printed tape. Spin it and it coasts, then settles exactly on a mark. */
export function Thumbwheel({ value, onValueChange, min = 0, max = 100, step = 1, label, unit = "", every = 5, color = "#ff5a2b", className = "" }: ThumbwheelProps) {
  const still = useReducedMotion()
  const id = useId()
  const marks = Math.round((max - min) / step)
  const places = (String(step).split(".")[1] ?? "").length
  const read = (mark: number): number => Number((min + clamp(Math.round(mark), 0, marks) * step).toFixed(places))
  const toMark = (v: number): number => (v - min) / step
  const at = useMotionValue(toMark(value))
  const lit = useRef<SVGPathElement>(null)
  const dark = useRef<SVGPathElement>(null)
  const [shown, setShown] = useState(value)
  const sent = useRef(value)
  const guest = useRef(false)
  // Values this wheel sent that have not come back yet. On a slow page they return late.
  const echo = useRef(new Set<number>())
  const held = useRef<{ x: number; mark: number; trail: [x: number, t: number][] } | null>(null)
  const run = useRef<AnimationPlaybackControls>(undefined)
  const tape = useTransform(at, (v) => -v * GAP)

  useMotionValueEvent(at, "change", (v) => {
    const [a, b] = ridges(v * TURN)
    lit.current?.setAttribute("d", a)
    dark.current?.setAttribute("d", b)
    const next = read(v)
    setShown(next)
    // A value that came from outside is already known there.
    if (guest.current || next === sent.current) return
    sent.current = next
    echo.current.add(next)
    onValueChange(next)
  })
  useEffect(() => {
    if (value === sent.current) {
      echo.current.clear()
      return
    }
    if (echo.current.has(value)) return
    sent.current = value
    run.current?.stop()
    guest.current = true
    run.current = animate(at, (value - min) / step, still ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 })
  }, [at, min, step, still, value])

  const settle = (velocity = 0): void => {
    run.current?.stop()
    run.current = still
      ? animate(at, clamp(Math.round(at.get()), 0, marks), { duration: 0 })
      : animate(at, 0, { type: "inertia", velocity, power: 0.28, timeConstant: 260, min: 0, max: marks, bounceStiffness: 420, bounceDamping: 36, restDelta: 0.002, modifyTarget: (v) => clamp(Math.round(v), 0, marks) })
  }
  const down = (e: PointerEvent<HTMLElement>): void => {
    e.currentTarget.setPointerCapture(e.pointerId)
    run.current?.stop()
    guest.current = false
    held.current = { x: e.clientX, mark: at.get(), trail: [[e.clientX, e.timeStamp]] }
  }
  const move = (e: PointerEvent): void => {
    const h = held.current
    if (!h) return
    h.trail = [...h.trail, [e.clientX, e.timeStamp] as [number, number]].slice(-5)
    const raw = h.mark - (e.clientX - h.x) / GAP
    // Past either end the wheel turns heavily.
    at.set(raw < 0 ? raw * 0.25 : raw > marks ? marks + (raw - marks) * 0.25 : raw)
  }
  const up = (e: PointerEvent): void => {
    const h = held.current
    if (!h) return
    held.current = null
    const [x, t] = h.trail[0]!
    settle(e.timeStamp > t ? (-(e.clientX - x) / GAP / (e.timeStamp - t)) * 1000 : 0)
  }
  const key = (e: KeyboardEvent): void => {
    const now = Math.round(toMark(sent.current))
    const next = { ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1, PageUp: now + every, PageDown: now - every, Home: 0, End: marks }[e.key]
    if (next === undefined) return
    e.preventDefault()
    guest.current = false
    run.current?.stop()
    run.current = animate(at, clamp(next, 0, marks), still ? { duration: 0 } : { type: "spring", stiffness: 600, damping: 40 })
  }

  return (
    <div className={`w-[320px] ${className}`}>
      <output aria-hidden className="block text-center text-[52px] leading-none font-semibold tracking-[-0.045em] tabular-nums">{shown.toFixed(places)}<span className="ml-1 text-[20px] font-medium tracking-normal text-muted-foreground">{unit}</span></output>
      <div aria-hidden className="relative mt-5 h-12 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_24%_76%,transparent)]">
        <motion.svg style={{ x: tape, left: "50%" }} width={marks * GAP + 60} height="48" className="absolute top-0 -ml-[30px] overflow-visible">
          {Array.from({ length: marks + 1 }, (_, i) => {
            const big = i % every === 0
            return <path key={i} d={`M${30 + i * GAP} ${big ? 8 : 14}V24`} stroke="currentColor" strokeWidth={big ? 2 : 1.5} strokeLinecap="round" opacity={big ? 0.9 : 0.34} />
          })}
          {Array.from({ length: Math.floor(marks / every) + 1 }, (_, i) => <text key={i} x={30 + i * every * GAP} y="43" textAnchor="middle" fontSize="13" fill="currentColor" opacity="0.62" className="tabular-nums">{read(i * every)}</text>)}
        </motion.svg>
        <span className="absolute top-0 left-1/2 h-7 w-[3px] -translate-x-1/2 rounded-full" style={{ background: color }} />
      </div>
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={shown}
        aria-valuetext={`${shown.toFixed(places)}${unit ? ` ${unit}` : ""}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        className="relative mt-3 cursor-grab touch-pan-y rounded-[calc(var(--radius)*1.6)] bg-[linear-gradient(#0c0c0e,#2c2c31)] p-2 shadow-[inset_0_2px_6px_#000,0_1px_0_#ffffff40] outline-offset-4 select-none active:cursor-grabbing"
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full rounded-[calc(var(--radius)*1.1)]" aria-hidden>
          <defs>
            <linearGradient id={`${id}r`}><stop offset="0" stopColor="#000" stopOpacity=".92" /><stop offset=".16" stopColor="#000" stopOpacity=".42" /><stop offset=".4" stopColor="#fff" stopOpacity=".2" /><stop offset=".56" stopColor="#fff" stopOpacity=".05" /><stop offset=".84" stopColor="#000" stopOpacity=".46" /><stop offset="1" stopColor="#000" stopOpacity=".94" /></linearGradient>
            <linearGradient id={`${id}e`} x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset=".1" stopColor="#fff" stopOpacity="0" /><stop offset=".86" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".6" /></linearGradient>
          </defs>
          <rect width={W} height={H} fill="#7d8087" />
          <path ref={lit} d={LIT} fill="#e3e5e9" />
          <path ref={dark} d={DARK} fill="#3c3e44" />
          <rect width={W} height={H} fill={`url(#${id}r)`} />
          <rect width={W} height={H} fill={`url(#${id}e)`} />
        </svg>
      </div>
    </div>
  )
}
