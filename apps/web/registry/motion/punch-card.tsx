"use client"

import { useState, type ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

const CELL = 52
const PAD = 20
const TOP = 68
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
  /** Colour of the print */
  ink?: string
  className?: string
}

/** Counts towards a reward with real holes: whatever is behind the card shows through. */
export function PunchCard({ value, onValueChange, total = 10, title, reward, rewardIcon, action = "Punch", claimAction = "Use it", ink = "#0c5b43", className = "" }: PunchCardProps) {
  const still = useReducedMotion()
  const [card, setCard] = useState(0)
  const [first] = useState(value)
  // Going back to nothing means a fresh card, whoever asked for it.
  const [was, setWas] = useState(value)
  if (was !== value) {
    setWas(value)
    if (value === 0) setCard((n) => n + 1)
  }
  const full = value >= total
  const height = TOP + CELL * Math.ceil(total / COLUMNS) + 18
  const mask = Array.from({ length: value }, (_, i) => `radial-gradient(circle ${HOLE}px at ${at(i).map((n) => `${n}px`).join(" ")}, #0000 96%, #000)`).join(",")
  const press = (): void => {
    onValueChange(full ? 0 : value + 1)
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
              initial={value !== first && value && !still ? { y: 6, rotateX: 5 } : false}
              animate={{ y: 0, rotateX: 0 }}
              transition={{ type: "spring", duration: 0.4, bounce: 0.5 }}
              className="absolute inset-0 [filter:drop-shadow(0_1px_1px_#0005)_drop-shadow(0_14px_12px_#0006)]"
            >
              {/* The same card a little lower down. Its edge shows inside every hole, which is what makes the card thick */}
              <div style={{ maskImage: mask || undefined, maskComposite: "intersect" }} className="absolute inset-0 translate-y-[2.500px] rounded-[14px] bg-[#b9aa85]" />
              <div style={{ maskImage: mask || undefined, maskComposite: "intersect", color: ink }} className="absolute inset-0 overflow-hidden rounded-[14px] bg-[#fbf4e2] bg-[linear-gradient(150deg,#ffffffb0,#fff0_45%,#7a5c1a1f)]">
                <p style={{ background: ink }} className="flex h-[52px] items-center justify-between px-6 text-[17px] leading-5 text-[#fbf4e2]">
                  <span className="font-semibold">{title}</span>
                  <span className="text-[16px] tabular-nums">{value} of {total}</span>
                </p>
                {Array.from({ length: total }, (_, i) => {
                  const last = i === total - 1
                  return (
                    <span key={i} aria-hidden style={{ left: at(i)[0] - 20, top: at(i)[1] - 20 }} className={`absolute grid size-10 place-items-center rounded-full text-[15px] font-semibold tabular-nums ${last ? "bg-[linear-gradient(180deg,#ffb83d,#ee7a12)] text-white shadow-[inset_0_1px_0_#ffffff90]" : "shadow-[inset_0_0_0_1.500px_currentColor]"}`}>
                      {last && rewardIcon ? rewardIcon : i + 1}
                    </span>
                  )
                })}
              </div>
            </motion.div>
            {value > first || (value && card) ? (still ? null : (
              <span key={`hit-${value}`} aria-hidden style={{ left: at(value - 1)[0], top: at(value - 1)[1] }} className="absolute">
                {/* The steel punch comes down, bites and lifts off */}
                <motion.span initial={{ scale: 2.1, y: -26, opacity: 0 }} animate={{ scale: [2.1, 1, 1, 1.7], y: [-26, 0, 0, -20], opacity: [0, 1, 1, 0] }} transition={{ duration: 0.46, times: [0, 0.26, 0.46, 1], ease: "easeOut" }} className="absolute -top-[21px] -left-[21px] z-1 size-[42px] rounded-full bg-[conic-gradient(from_20deg,#fff,#7d838e_14%,#f3f5f8_26%,#6a707b_40%,#fff_54%,#858b96_70%,#eef0f3_84%,#fff)] mask-[radial-gradient(circle,#0000_14.500px,#000_15px)] shadow-[inset_0_0_0_1px_#0006]" />
                <motion.span
                  initial={{ y: 0, x: 0, rotate: 0, rotateX: 0, opacity: 1 }}
                  animate={{ y: 150, x: ((value * 7) % 9) * 6 - 24, rotate: 140, rotateX: 420, opacity: [1, 1, 0] }}
                  transition={{ duration: 0.75, ease: [0.45, 0, 0.9, 0.6], opacity: { duration: 0.75, times: [0, 0.6, 1] } }}
                  className="absolute -top-[15px] -left-[15px] size-[30px] rounded-full bg-[#fbf4e2] shadow-[inset_0_0_0_1.500px_#0c5b43,0_2px_0_#b9aa85,0_5px_6px_#0006]"
                />
              </span>
            )) : null}
          </motion.div>
        </AnimatePresence>
      </div>
      <button type="button" onClick={press} className={`min-h-11 rounded-[calc(var(--radius)*1.100)] px-5 text-[15px] font-semibold transition-[scale,background-color,color] duration-150 active:scale-[0.96] ${full ? "bg-[#ffb02e] text-[#241500]" : "bg-foreground/8 hover:bg-foreground/14"}`}>
        {full ? claimAction : action}
      </button>
      <span role="status" className="sr-only">{full ? reward : `${value} of ${total}`}</span>
    </div>
  )
}
