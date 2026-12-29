"use client"

import { useCallback, useEffect, useId, useImperativeHandle, useRef, useState, type KeyboardEvent, type PointerEvent, type Ref } from "react"
import { animate, motion, useAnimate, useReducedMotion, useSpring, useTransform } from "motion/react"

const TURN = 60
const NUMBERS = Array.from({ length: 12 }, (_, i) => i * 5)
const round = (n: number): number => Math.round(n * 100) / 100
const spot = (n: number, r: number): [x: number, y: number] => {
  // Numbers run anticlockwise, so winding clockwise brings up more time.
  const a = ((-n * 6 - 90) * Math.PI) / 180
  return [round(116 + r * Math.cos(a)), round(116 + r * Math.sin(a))]
}

export type TimerHandle = { /** Winds it to this many marks and lets go */ wind: (marks: number) => void }

type WindTimerProps = {
  /** What one mark on the dial is worth. Default minute. */
  unit?: "minute" | "second"
  /** Marks set at the start */
  defaultValue?: number
  onDone?: () => void
  label?: string
  /** Colour of the case */
  color?: string
  ref?: Ref<TimerHandle>
  className?: string
}

/** Wind it up, let go, and it ticks back to zero. */
export function WindTimer({ unit = "minute", defaultValue = 0, onDone, label = "Timer", color = "#e2371b", ref, className = "" }: WindTimerProps) {
  const id = useId()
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

  const hand = useRef<ReturnType<typeof animate>>(undefined)
  useEffect(() => () => hand.current?.stop(), [])
  const wind = useCallback((marks: number): void => {
    hand.current?.stop()
    setState("set")
    hand.current = animate(dial.get(), marks, {
      duration: still ? 0 : 0.9, ease: [0.45, 0, 0.2, 1],
      onUpdate: (v) => { dial.jump(v); setLeft(Math.round(v) * worth) },
      onComplete: () => { setLeft(marks * worth); setState("running") },
    })
  }, [dial, still, worth])
  useImperativeHandle(ref, () => ({ wind }), [wind])

  const set = (marks: number, jump = false): void => {
    hand.current?.stop()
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
    <div className={`grid w-[248px] gap-5 ${className}`}>
      <div ref={scope} className="relative size-[248px] rounded-full p-2 [filter:drop-shadow(0_24px_20px_#0008)]" style={{ background: `radial-gradient(circle at 34% 22%, #fff9, #fff0 34%), radial-gradient(circle at 50% 50%, #0000 60%, #0007 71%), ${color}` }}>
        <span aria-hidden className="absolute inset-0 rounded-full shadow-[inset_0_2px_2px_#ffffffa0,inset_0_-3px_5px_#0008]" />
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
          className="relative size-[232px] cursor-grab touch-none rounded-full outline-offset-6 select-none active:cursor-grabbing"
        >
          {/* Polished rim. It does not turn, so neither does the light on it */}
          <span aria-hidden className="absolute inset-0 rounded-full bg-[conic-gradient(from_20deg,#fff,#8d939e_12%,#f7f8fa_22%,#6a707b_34%,#dfe2e7_46%,#fff_54%,#7d838e_66%,#eef0f3_78%,#858b96_90%,#fff)] shadow-[0_2px_5px_#0009]" />
          <span aria-hidden className="absolute inset-[7px] rounded-full bg-[#fbf6ea] shadow-[inset_0_5px_9px_#0008,0_0_0_1px_#0006]" />
          <motion.svg style={{ rotate }} viewBox="0 0 232 232" className="absolute inset-0 size-full" aria-hidden>
            {Array.from({ length: TURN }, (_, n) => {
              const [x1, y1] = spot(n, 103), [x2, y2] = spot(n, n % 5 ? 97 : 91)
              return <path key={n} d={`M${x1} ${y1}L${x2} ${y2}`} stroke={n === 0 ? color : "#1d1a15"} strokeOpacity={n % 5 ? 0.65 : 1} strokeWidth={n === 0 ? 4 : n % 5 ? 1.3 : 2.4} />
            })}
            {NUMBERS.map((n) => {
              const [x, y] = spot(n, 78)
              return <text key={n} x={x} y={y} transform={`rotate(${-n * 6} ${x} ${y})`} textAnchor="middle" dominantBaseline="central" fill={n ? "#1d1a15" : color} className="text-[17px] font-semibold tracking-[-0.02em] tabular-nums">{n}</text>
            })}
          </motion.svg>
          <span aria-hidden className="absolute inset-[7px] rounded-full bg-[linear-gradient(140deg,#ffffff70,#fff0_38%)]" />
          {/* The knob: brushed metal shines in two beams that stay put, and the grip turns through them */}
          <span aria-hidden className="absolute inset-[61px] rounded-full bg-[conic-gradient(from_-20deg,#aeb4be,#fbfcfd_10%,#a4aab5_22%,#767c87_36%,#b4bac4_48%,#fbfcfd_58%,#a4aab5_70%,#737984_86%,#aeb4be)] shadow-[0_9px_13px_#0009,0_1px_2px_#000a,inset_0_1px_1px_#fff,inset_0_0_0_1px_#5a5f69]" />
          <div aria-hidden className="absolute inset-0 [filter:drop-shadow(0_5px_4px_#0009)]">
            <motion.svg style={{ rotate }} viewBox="0 0 232 232" className="size-full">
              <defs><linearGradient id={`${id}grip`} x2="1"><stop stopColor="#6d737e" /><stop offset=".16" stopColor="#fbfcfd" /><stop offset=".34" stopColor="#c3c8d0" /><stop offset=".7" stopColor="#a3a9b4" /><stop offset=".88" stopColor="#7a808b" /><stop offset="1" stopColor="#474b54" /></linearGradient></defs>
              <path d="M107 66q9-5 18 0l3 50-3 50q-9 5-18 0l-3-50z" fill={`url(#${id}grip)`} stroke="#4a4e57" strokeWidth=".8" /><path d="M116 70v20" stroke={color} strokeWidth="3.600" strokeLinecap="round" />
            </motion.svg>
          </div>
        </motion.div>
        <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute top-[3px] left-1/2 z-1 size-6 -translate-x-1/2 [filter:drop-shadow(0_2px_2px_#0009)]"><path d="M4 3h16l-7 15q-1 1.500-2 0z" fill="#fbf6ea" /></svg>
      </div>
      <div className="flex items-center justify-between px-2">
        <span className="text-[34px] leading-none font-semibold tracking-tight tabular-nums">{state === "done" ? "Done" : time}</span>
        <button type="button" disabled={!left} onClick={() => setState(state === "running" ? "set" : "running")} className="min-h-11 rounded-[calc(var(--radius)*1.100)] bg-foreground/8 px-5 text-[15px] font-semibold transition-[scale,background-color] duration-150 hover:bg-foreground/14 active:scale-[0.96] disabled:opacity-45">{state === "running" ? "Pause" : "Start"}</button>
      </div>
      <span role="status" className="sr-only">{state === "done" ? "Time is up" : ""}</span>
    </div>
  )
}
