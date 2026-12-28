"use client"

import { useState, type ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

const CELL = 52
const PAD = 20
const TOP = 58
const HOLE = 15
const COLUMNS = 5
const at = (i: number): [x: number, y: number] => [PAD + CELL * (i % COLUMNS) + CELL / 2, TOP + CELL * Math.floor(i / COLUMNS) + CELL / 2]

type PunchCardProps = {
  value: number
  onValueChange: (value: number) => void
  total?: number
  title: string
  reward: string
  /** Shown in the last place */
  rewardIcon?: ReactNode
  action?: string
  claimAction?: string
  className?: string
}

/** Counts towards a reward with real holes: whatever is behind the card shows through. */
export function PunchCard({ value, onValueChange, total = 10, title, reward, rewardIcon, action = "Punch", claimAction = "Use it", className = "" }: PunchCardProps) {
  const still = useReducedMotion()
  const [card, setCard] = useState(0)
  const [first] = useState(value)
  const full = value >= total
  const height = TOP + CELL * Math.ceil(total / COLUMNS) + 14
  const mask = Array.from({ length: value }, (_, i) => `radial-gradient(circle ${HOLE}px at ${at(i).map((n) => `${n}px`).join(" ")}, #0000 96%, #000)`).join(",")
  const press = (): void => {
    if (!full) return onValueChange(value + 1)
    setCard((n) => n + 1)
    onValueChange(0)
  }

  return (
    <div className={`grid w-[300px] justify-items-center gap-6 ${className}`}>
      <div className="relative w-full" style={{ height }}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={card}
            initial={still ? { opacity: 0 } : { x: -70, rotate: -5, opacity: 0 }}
            animate={{ x: 0, rotate: 0, opacity: 1 }}
            exit={still ? { opacity: 0 } : { x: 90, rotate: 6, opacity: 0 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.15 }}
            className="absolute inset-0"
          >
            <motion.div
              // A new key per hole restarts the nudge, even when pressed quickly.
              key={value}
              initial={value !== first && value && !still ? { y: 5 } : false}
              animate={{ y: 0 }}
              transition={{ type: "spring", duration: 0.35, bounce: 0.45 }}
              style={{ maskImage: mask || undefined, maskComposite: "intersect" }}
              className="absolute inset-0 rounded-lg bg-primary text-primary-foreground"
            >
              <p className="flex justify-between px-6 pt-5 text-[15px] leading-5">
                <span className="font-semibold">{title}</span>
                <span className="tabular-nums opacity-70">{value} of {total}</span>
              </p>
              {Array.from({ length: total }, (_, i) => {
                const last = i === total - 1
                return (
                  <span key={i} aria-hidden style={{ left: at(i)[0] - 18, top: at(i)[1] - 18 }} className={`absolute grid size-9 place-items-center rounded-full text-[13px] tabular-nums ${last ? "bg-primary-foreground text-primary" : "border border-primary-foreground/35"}`}>
                    {last && rewardIcon ? rewardIcon : i + 1}
                  </span>
                )
              })}
            </motion.div>
            {value > first || (value && card) ? (still ? null : (
              <span key={`hit-${value}`} aria-hidden style={{ left: at(value - 1)[0], top: at(value - 1)[1] }} className="absolute">
                <motion.span initial={{ scale: 1.9, opacity: 0.9 }} animate={{ scale: 1, opacity: 0 }} transition={{ duration: 0.34, ease: [0.2, 0.7, 0.2, 1], opacity: { delay: 0.12, duration: 0.22 } }} className="absolute -top-[21px] -left-[21px] size-[42px] rounded-full border-[5px] border-muted-foreground" />
                <motion.span
                  initial={{ y: 0, x: 0, rotate: 0, rotateX: 0, opacity: 1 }}
                  animate={{ y: 150, x: ((value * 7) % 9) * 6 - 24, rotate: 140, rotateX: 420, opacity: [1, 1, 0] }}
                  transition={{ duration: 0.75, ease: [0.45, 0, 0.9, 0.6], opacity: { duration: 0.75, times: [0, 0.6, 1] } }}
                  className="absolute -top-[15px] -left-[15px] size-[30px] rounded-full bg-primary shadow-[0_0_0_1px_var(--muted-foreground)]"
                />
              </span>
            )) : null}
          </motion.div>
        </AnimatePresence>
      </div>
      <button type="button" onClick={press} className={`min-h-11 rounded-lg border px-5 text-[15px] font-medium transition-[scale,background-color,color] duration-150 active:scale-[0.96] ${full ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>
        {full ? claimAction : action}
      </button>
      <span role="status" className="sr-only">{full ? reward : `${value} of ${total}`}</span>
    </div>
  )
}
