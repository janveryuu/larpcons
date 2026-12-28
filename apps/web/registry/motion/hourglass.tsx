"use client"

import { useCallback, useEffect, useId, useRef, useState } from "react"
import { animate, motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion } from "motion/react"

const GLASS = "M20 20H100C100 66 65 82 62.5 100C65 118 100 134 100 180H20C20 134 55 118 57.5 100C55 82 20 66 20 20Z"

/** Sand at a share t of the time, as paths */
function sand(t: number, flowing: boolean): { top: string; heap: string; stream: string } {
  const upper = 100 - 68 * (1 - t) ** 0.62
  const lower = 180 - 66 * (1 - (1 - t) ** 0.62)
  const dip = flowing ? Math.min(9, (100 - upper) * 0.4) : 0
  const peak = flowing ? Math.min(11, t * 60) : 0
  return {
    top: t >= 1 ? "" : `M10 ${upper}Q60 ${upper + dip * 2} 110 ${upper}V101H10Z`,
    heap: t <= 0 ? "" : `M10 ${lower + peak * 0.5}Q60 ${lower - peak * 1.5} 110 ${lower + peak * 0.5}V182H10Z`,
    stream: flowing ? `M60 97V${lower - peak * 0.5 + 2}` : "",
  }
}

type HourglassProps = {
  /** How long to wait */
  seconds?: number
  /** Runs when the button is pressed, which also turns the glass over */
  onRetry: () => void
  action: string
  /** Shown while waiting. Gets the seconds left. */
  waiting?: (left: number) => string
  className?: string
}

/** A wait you can see. The button comes back when the sand has run out. */
export function Hourglass({ seconds = 20, onRetry, action, waiting = (left) => `Wait ${left} s`, className = "" }: HourglassProps) {
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, { once: true, amount: 0.6 })
  const [left, setLeft] = useState(seconds)
  const [end, setEnd] = useState<number | null>(null)
  const [turning, setTurning] = useState(false)
  const top = useRef<SVGPathElement>(null)
  const heap = useRef<SVGPathElement>(null)
  const stream = useRef<SVGPathElement>(null)
  const rotate = useMotionValue(0)
  const still = useReducedMotion()
  const clip = useId()
  const ready = left === 0 && !turning

  const paint = useCallback((t: number, flowing: boolean): void => {
    const next = sand(t, flowing)
    top.current?.setAttribute("d", next.top)
    heap.current?.setAttribute("d", next.heap)
    stream.current?.setAttribute("d", next.stream)
  }, [])

  // The first wait starts once the glass is on screen.
  useEffect(() => {
    if (!seen) return
    const start = requestAnimationFrame(() => setEnd((e) => e ?? Date.now() + seconds * 1000))
    return () => cancelAnimationFrame(start)
  }, [seen, seconds])

  useAnimationFrame(() => {
    if (!end || !left || turning) return
    const rest = Math.max(0, end - Date.now())
    paint(1 - rest / (seconds * 1000), rest > 0)
    const now = Math.ceil(rest / 1000)
    if (now !== left) setLeft(now)
  })

  const again = async (): Promise<void> => {
    if (!ready) return
    setTurning(true)
    onRetry()
    if (!still) await animate(rotate, 180, { type: "spring", duration: 0.8, bounce: 0.28 })
    // Full at the bottom and upside down looks the same as full at the top, so this swap is invisible.
    paint(0, false)
    rotate.jump(0)
    setLeft(seconds)
    setEnd(Date.now() + seconds * 1000)
    setTurning(false)
  }

  const start = sand(0, false)
  return (
    <div ref={box} className={`grid justify-items-center gap-6 ${className}`}>
      <motion.svg style={{ rotate }} viewBox="0 0 120 200" className="h-[216px] w-[130px] overflow-visible" aria-hidden>
        <clipPath id={clip}><path d={GLASS} /></clipPath>
        <path d={GLASS} className="fill-secondary" />
        <g clipPath={`url(#${clip})`} className="fill-foreground">
          <path ref={top} d={start.top} />
          <path ref={heap} d={start.heap} />
          <path ref={stream} d="" className="stroke-foreground" strokeWidth="2.4" strokeDasharray="4 0.8">
            {still || !seen ? null : <animate attributeName="stroke-dashoffset" from="4.8" to="0" dur="0.16s" repeatCount="indefinite" />}
          </path>
        </g>
        <path d="M29 31C30 47 36 58 41 65" className="fill-none stroke-background/60" strokeWidth="3.5" strokeLinecap="round" />
        <path d={GLASS} className="fill-none stroke-foreground" strokeWidth="2.5" />
        <rect x="8" y="8" width="104" height="13" rx="5" className="fill-foreground" />
        <rect x="8" y="179" width="104" height="13" rx="5" className="fill-foreground" />
      </motion.svg>
      <button type="button" disabled={!ready} onClick={again} className="min-h-11 min-w-[178px] rounded-lg bg-primary px-5 text-[15px] font-medium text-primary-foreground tabular-nums transition-[scale,background-color,color] duration-200 active:scale-[0.97] disabled:bg-secondary disabled:text-muted-foreground">
        {ready ? action : waiting(left || seconds)}
      </button>
      <span role="status" className="sr-only">{ready ? action : ""}</span>
    </div>
  )
}
