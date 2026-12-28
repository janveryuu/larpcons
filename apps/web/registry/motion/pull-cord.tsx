"use client"

import { useRef, type MouseEvent, type ReactNode } from "react"
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react"

const HANG = { x: 172, y: 92 }
const REST = { x: 172, y: 168 }
const TRIP = 26

type PullCordProps = {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  /** What the cord controls, for screen readers */
  label: string
  /** What the lamp lights */
  children?: ReactNode
  className?: string
}

/** A lamp you switch by its cord. It stretches, clicks and swings back. */
export function PullCord({ checked, onCheckedChange, label, children, className = "" }: PullCordProps) {
  const still = useReducedMotion()
  const x = useMotionValue(REST.x)
  const y = useMotionValue(REST.y)
  // The middle of the cord follows late, which is what makes it look like cord.
  const midX = useSpring(x, { stiffness: 140, damping: 7 })
  const midY = useSpring(y, { stiffness: 260, damping: 16 })
  const cord = useMotionTemplate`M${HANG.x} ${HANG.y}Q${midX} ${midY} ${x} ${y}`
  const dragged = useRef(false)
  const lamp = useMotionValue(0)

  const back = (): void => {
    const spring = still ? { duration: 0 } : ({ type: "spring", stiffness: 300, damping: 9 } as const)
    animate(x, REST.x, spring)
    animate(y, REST.y, spring)
  }
  const flip = (): void => {
    onCheckedChange(!checked)
    if (!still) animate(lamp, [0, 3.2, -2.2, 1.2, 0], { duration: 0.8, ease: "easeInOut" })
  }
  const tug = async (e: MouseEvent): Promise<void> => {
    // A key press has no detail, and must work even after a drag.
    if (dragged.current && e.detail) return
    if (!still) await animate(y, REST.y + 34, { duration: 0.11, ease: "easeOut" })
    flip()
    back()
  }

  return (
    <div className={`relative h-[306px] w-[260px] ${className}`}>
      <div aria-hidden className="absolute -inset-x-6 top-[90px] bottom-0 bg-[linear-gradient(var(--lit),transparent)] transition-opacity duration-150 [--lit:color-mix(in_srgb,var(--foreground)_17%,transparent)] [clip-path:polygon(33%_0,67%_0,100%_100%,0_100%)]" style={{ opacity: checked ? 1 : 0 }} />
      <motion.svg viewBox="0 0 260 110" style={{ rotate: lamp, originX: 0.5, originY: 0 }} className="absolute inset-x-0 top-0 w-full overflow-visible" aria-hidden>
        <path d="M130 0V44" className="stroke-foreground" strokeWidth="3" />
        <path d="M116 92a14 14 0 0 0 28 0Z" className={`transition-colors duration-150 ${checked ? "fill-foreground" : "fill-muted-foreground/50"}`} />
        <path d="M113 40q2-6 8-6h18q6 0 8 6l37 46q3 6-4 6H80q-7 0-4-6Z" className="fill-foreground" />
      </motion.svg>
      <motion.svg viewBox="0 0 260 306" className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden>
        <motion.path d={cord} className="fill-none stroke-foreground" strokeWidth="2" strokeLinecap="round" />
      </motion.svg>
      <motion.button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        style={{ x, y }}
        onPointerDown={() => (dragged.current = false)}
        onPanStart={() => (dragged.current = true)}
        onPan={(_, info) => {
          // Pulls freely at first, then the cord runs out.
          const far = Math.max(-10, info.offset.y)
          y.jump(REST.y + (far > 0 ? 74 * (1 - Math.exp(-far / 74)) : far))
          x.jump(REST.x + 60 * Math.tanh(info.offset.x / 90))
        }}
        onPanEnd={() => {
          if (y.get() - REST.y > TRIP) flip()
          back()
        }}
        onClick={tug}
        className="absolute -top-3 -left-[22px] z-1 grid size-11 cursor-grab touch-none place-items-start justify-items-center rounded-md pt-2 active:cursor-grabbing"
      >
        <span className="h-7 w-3.5 rounded-[calc(var(--radius)*0.5)] bg-foreground" />
      </motion.button>
      <div className={`absolute inset-x-0 bottom-4 text-center transition-opacity duration-200 ${checked ? "" : "opacity-60"}`}>{children}</div>
    </div>
  )
}
