"use client"

import type { KeyboardEvent } from "react"
import { motion, useReducedMotion } from "motion/react"

const BEAD = 27
const GAP = 20
const HEAVEN = 12
const BAR = HEAVEN + BEAD + GAP + 3
const EARTH = BAR + 9
const HEIGHT = EARTH + BEAD * 4 + GAP + 10
const PLACES = ["Ones", "Tens", "Hundreds", "Thousands", "Ten thousands", "Hundred thousands"]

type AbacusProps = {
  value: number
  onValueChange: (value: number) => void
  /** Rods, so 3 counts to 999. Default 3. */
  rods?: number
  label?: string
  className?: string
}

/** A number you set with beads. The one above the bar is worth five, those below are worth one. */
export function Abacus({ value, onValueChange, rods = 3, label = "Amount", className = "" }: AbacusProps) {
  const still = useReducedMotion()
  const digits = String(Math.max(0, Math.min(10 ** rods - 1, Math.round(value)))).padStart(rods, "0").split("").map(Number)
  const write = (rod: number, digit: number): void => onValueChange(Number(digits.map((d, i) => (i === rod ? digit : d)).join("")))
  const key = (e: KeyboardEvent, rod: number): void => {
    const digit = digits[rod]!
    const next = e.key === "ArrowUp" ? digit + 1 : e.key === "ArrowDown" ? digit - 1 : e.key === "Home" ? 0 : e.key === "End" ? 9 : /^\d$/.test(e.key) ? Number(e.key) : undefined
    if (next === undefined) return
    e.preventDefault()
    if (next >= 0 && next <= 9) write(rod, next)
  }

  return (
    <div role="group" aria-label={label} style={{ height: HEIGHT }} className={`relative flex rounded-xl border-[9px] border-primary bg-secondary px-1.5 box-content ${className}`}>
      <span aria-hidden style={{ top: BAR }} className="absolute inset-x-0 z-1 h-1.5 bg-primary" />
      {digits.map((digit, rod) => {
        const five = digit >= 5
        const ones = digit % 5
        const bead = (index: number, y: number, press: () => void, on: boolean) => (
          <motion.span
            key={index}
            onClick={press}
            initial={false}
            animate={{ y }}
            transition={still ? { duration: 0 } : { type: "spring", stiffness: 620, damping: 30, mass: 0.8, delay: (rods - 1 - rod) * 0.035 }}
            whileTap={{ scaleX: 0.94 }}
            className="absolute inset-x-1 top-0 cursor-pointer py-px"
            style={{ height: BEAD }}
          >
            <span className={`relative block size-full rounded-[calc(var(--radius)*0.95)] transition-colors duration-200 ${on ? "bg-foreground" : "bg-[color-mix(in_srgb,var(--foreground)_52%,var(--secondary))]"}`}>
              <span className="absolute inset-x-2 top-[7px] h-[2.5px] rounded-full bg-background/35" />
            </span>
          </motion.span>
        )
        return (
          <div
            key={rods - rod}
            role="spinbutton"
            tabIndex={0}
            aria-label={PLACES[rods - 1 - rod]}
            aria-valuenow={digit}
            aria-valuemin={0}
            aria-valuemax={9}
            onKeyDown={(e) => key(e, rod)}
            className="relative w-[62px] touch-manipulation rounded-md outline-offset-[-2px]"
          >
            <span aria-hidden className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-foreground/45" />
            {bead(0, five ? HEAVEN + GAP + 1 : HEAVEN - 4, () => write(rod, five ? ones : digit + 5), five)}
            {[0, 1, 2, 3].map((i) => bead(i + 1, EARTH + i * BEAD + (i < ones ? 0 : GAP), () => write(rod, (five ? 5 : 0) + (i < ones ? i : i + 1)), i < ones))}
          </div>
        )
      })}
    </div>
  )
}
