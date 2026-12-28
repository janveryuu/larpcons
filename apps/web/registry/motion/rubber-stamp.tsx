"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import { motion, useAnimate, useReducedMotion } from "motion/react"

type RubberStampProps = {
  /** The document being approved */
  children: ReactNode
  /** The word in the ink */
  mark?: string
  /** A second line in the ink, such as a date */
  note?: string
  action?: string
  undoAction?: string
  onChange?: (stamped: boolean) => void
  className?: string
}

/** Approval that leaves a mark. Every impression lands a little differently. */
export function RubberStamp({ children, mark = "Approved", note, action = "Approve", undoAction = "Take it back", onChange, className = "" }: RubberStampProps) {
  const [scope, run] = useAnimate<HTMLDivElement>()
  const [stamped, setStamped] = useState(false)
  const [busy, setBusy] = useState(false)
  const [tilt, setTilt] = useState(-8)
  const still = useReducedMotion()
  const alive = useRef(true)
  const ink = useId()
  useEffect(() => {
    alive.current = true
    return () => void (alive.current = false)
  }, [])

  const land = (): void => {
    setStamped(true)
    onChange?.(true)
  }
  const press = async (): Promise<void> => {
    if (busy) return
    if (stamped) {
      setStamped(false)
      return onChange?.(false)
    }
    setTilt(-4 - Math.random() * 9)
    if (still) return land()
    setBusy(true)
    await run("[data-stamp]", { x: -104, y: -92, rotate: -6 }, { duration: 0.38, ease: [0.3, 0, 0.2, 1] })
    await run("[data-stamp]", { y: -14, rotate: 0 }, { duration: 0.12, ease: [0.6, 0, 1, 0.7] })
    if (!alive.current) return
    land()
    run("[data-sheet]", { scale: [1, 0.982, 1], y: [0, 4, 0] }, { duration: 0.32, ease: "easeOut" })
    await run("[data-stamp]", { scaleY: [1, 0.93, 1] }, { duration: 0.2, ease: "easeOut" })
    await run("[data-stamp]", { y: -84, rotate: 5 }, { duration: 0.26, ease: [0.2, 0, 0.2, 1] })
    await run("[data-stamp]", { x: 0, y: 0, rotate: 0 }, { type: "spring", duration: 0.6, bounce: 0.22 })
    if (alive.current) setBusy(false)
  }

  return (
    <div ref={scope} className={`relative h-[304px] w-[292px] ${className}`}>
      <div data-sheet className="absolute top-2 left-0 h-[228px] w-[214px] overflow-hidden rounded-md border border-border bg-card p-5 text-card-foreground">
        {children}
        <svg className="absolute size-0" aria-hidden>
          <filter id={ink} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="3" seed="4" result="grain" />
            <feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 5.6" result="worn" />
            <feComposite in="SourceGraphic" in2="worn" operator="in" />
          </filter>
        </svg>
        <motion.div
          initial={false}
          animate={stamped ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.985 }}
          transition={{ duration: stamped || still ? 0 : 0.35 }}
          style={{ rotate: tilt }}
          aria-hidden={!stamped}
          className="absolute right-4 bottom-5"
        >
          <p style={{ filter: `url(#${ink})` }} className="rounded-md border-[3px] border-foreground px-3.5 py-2 text-center text-foreground">
            <span className="block text-[25px] leading-7 font-bold tracking-tight">{mark}</span>
            {note ? <span className="block text-[13px] leading-4 font-semibold">{note}</span> : null}
          </p>
        </motion.div>
      </div>
      <svg data-stamp viewBox="0 0 96 124" className="absolute top-[106px] left-[196px] z-1 h-[124px] w-24 overflow-visible" aria-hidden>
        <path d="M34 22a14 14 0 0 1 28 0c0 12-6 16-6 30 0 14 5 20 12 26H28c7-6 12-12 12-26 0-14-6-18-6-30Z" className="fill-foreground" />
        <path d="M42 18c0-4 2-6 5-7" className="fill-none stroke-background/50" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="6" y="78" width="84" height="26" rx="5" className="fill-foreground" />
        <rect x="6" y="84" width="84" height="1.5" className="fill-background/30" />
        <rect x="10" y="106" width="76" height="7" rx="2" className="fill-muted-foreground" />
      </svg>
      <button type="button" disabled={busy} onClick={press} className="absolute bottom-0 left-0 min-h-11 w-[214px] rounded-lg bg-primary px-5 text-[15px] font-medium text-primary-foreground transition-[scale] duration-150 active:scale-[0.97]">
        {stamped ? undoAction : action}
      </button>
      <span role="status" className="sr-only">{stamped ? mark : ""}</span>
    </div>
  )
}
