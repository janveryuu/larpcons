"use client"

import { useEffect } from "react"
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react"

const PIVOT = { x: 150, y: 44 }
const ARM = 98
const MOST = 9
const rad = (deg: number): number => (deg * Math.PI) / 180

type Side = { label: string; value: number }

function Pan({ side, angle, value }: { side: -1 | 1; angle: MotionValue<number>; value: number }) {
  const x = useTransform(angle, (a) => PIVOT.x + side * ARM * Math.cos(rad(a)))
  const y = useTransform(angle, (a) => PIVOT.y + side * ARM * Math.sin(rad(a)))
  // Pans hang straight down, and swing while the beam is moving.
  const lag = useSpring(angle, { stiffness: 90, damping: 7 })
  const rotate = useTransform(() => (lag.get() - angle.get()) * 1.1)
  const still = useReducedMotion()
  return (
    <motion.div aria-hidden style={{ x, y, rotate, originX: 0.5, originY: 0 }} className="absolute top-0 -left-[52px] h-[124px] w-[104px]">
      <svg viewBox="0 0 104 124" className="absolute inset-0 size-full">
        <path d="M52 0L8 96M52 0L96 96" className="fill-none stroke-foreground" strokeWidth="1.6" />
        <path d="M2 96H102Q98 120 72 120H32Q6 120 2 96Z" className="fill-primary" />
        <circle cx="52" cy="0" r="4.5" className="fill-foreground" />
      </svg>
      <div className="absolute inset-x-0 bottom-7 flex h-[66px] flex-wrap-reverse content-start justify-center gap-[2px] px-[17px]">
        <AnimatePresence initial={false}>
          {Array.from({ length: Math.min(MOST, value) }, (_, i) => (
            <motion.span key={i} initial={still ? { opacity: 0 } : { y: -90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} transition={{ type: "spring", stiffness: 520, damping: 24, opacity: { duration: 0.1 } }} className="h-5 w-[21px] rounded-[calc(var(--radius)*0.35)] bg-foreground" />
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

type BalanceScaleProps = {
  left: Side
  right: Side
  /** Runs when someone adds to a side */
  onAdd: (side: "left" | "right") => void
  /** The question, for screen readers */
  label: string
  className?: string
}

/** Compares two amounts by weight. Use it for a vote, a budget or a trade-off. */
export function BalanceScale({ left, right, onAdd, label, className = "" }: BalanceScaleProps) {
  const still = useReducedMotion()
  const total = left.value + right.value
  // The share decides the tilt, so a lead of two matters more at three votes than at three hundred.
  const goal = total ? Math.max(-15, Math.min(15, ((right.value - left.value) / total) * 34)) : 0
  const angle = useSpring(goal, { stiffness: 70, damping: 6.5 })
  useEffect(() => {
    if (still) angle.jump(goal)
    else angle.set(goal)
  }, [angle, goal, still])

  return (
    <div role="group" aria-label={label} className={`w-[300px] ${className}`}>
      <div className="relative h-[214px]">
        <svg viewBox="0 0 300 214" className="absolute inset-0 size-full" aria-hidden>
          <path d="M146 40H154L158 196H142Z" className="fill-foreground" />
          <path d="M104 212Q104 196 122 196H178Q196 196 196 212Z" className="fill-foreground" />
        </svg>
        <motion.div aria-hidden style={{ rotate: angle, left: PIVOT.x - ARM - 6, top: PIVOT.y - 5, width: ARM * 2 + 12 }} className="absolute h-2.5 rounded-full bg-foreground" />
        <Pan side={-1} angle={angle} value={left.value} />
        <Pan side={1} angle={angle} value={right.value} />
        <span aria-hidden style={{ left: PIVOT.x - 9, top: PIVOT.y - 9 }} className="absolute size-[18px] rounded-full border-4 border-foreground bg-background" />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2">
        {([["left", left], ["right", right]] as const).map(([side, item]) => (
          <button key={side} type="button" onClick={() => onAdd(side)} className="flex min-h-11 items-center justify-between rounded-lg border border-border bg-card px-4 text-[15px] font-medium transition-[scale,background-color] duration-150 hover:bg-accent active:scale-[0.97]">
            {item.label}<span className="text-muted-foreground tabular-nums">{item.value}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
