"use client"

import { useState } from "react"
import { motion, useReducedMotion } from "motion/react"

const TALL = 88
const THICK = 18
const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]],
}

type DominoStepsProps = {
  /** Two to six step names */
  steps: string[]
  /** How many are finished */
  value: number
  doneLabel?: string
  label?: string
  className?: string
}

/** Progress where each finished step leans on the next one. The last one takes them all down. */
export function DominoSteps({ steps, value, doneLabel = "All done", label = "Progress", className = "" }: DominoStepsProps) {
  const still = useReducedMotion()
  const [last, setLast] = useState({ value, from: value })
  if (last.value !== value) setLast({ value, from: last.value })
  const count = steps.length
  const width = 304
  const gap = (width - TALL - 6) / count
  // Rounded, so server and browser agree to the last digit.
  const touch = Math.round((Math.asin((gap - THICK) / TALL) * 18000) / Math.PI) / 100
  const lean = (i: number): number => {
    if (i >= value) return 0
    if (value === count) return i === count - 1 ? 90 : 71
    // The front one touches its neighbour. Those behind it have slid further down.
    return Math.round((touch + (1 - Math.exp(-(value - 1 - i) * 0.6)) * (64 - touch)) * 100) / 100
  }
  const forward = last.value >= last.from

  return (
    <div className={`w-[304px] ${className}`}>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={count} aria-valuenow={value} aria-valuetext={value < count ? `${value} of ${count} finished. Now: ${steps[value]}` : doneLabel} className="relative h-[112px] border-b-[3px] border-foreground">
        {steps.map((step, i) => (
          <motion.div
            key={step}
            initial={false}
            animate={{ rotate: lean(i) }}
            transition={still ? { duration: 0 } : {
              type: "spring", stiffness: 190, damping: i === count - 1 && value === count ? 13 : 19,
              delay: forward ? Math.max(0, i - last.from) * 0.11 : Math.max(0, last.from - 1 - i) * 0.05,
            }}
            style={{ left: 3 + i * gap, width: THICK, height: TALL, originX: 1, originY: 1 }}
            className={`absolute bottom-0 rounded-[calc(var(--radius)*0.32)] transition-colors duration-300 ${i < value ? "bg-foreground" : "bg-card shadow-[inset_0_0_0_2px_var(--foreground)]"}`}
          >
            {(PIPS[i + 1] ?? []).map(([x, y]) => <span key={`${x}${y}`} style={{ left: 4.2 + x * 3.6, top: 10 + y * 5 }} className={`absolute size-[2.6px] rounded-full ${i < value ? "bg-background" : "bg-foreground"}`} />)}
            <span className={`absolute inset-x-[3px] top-1/2 h-px ${i < value ? "bg-background/50" : "bg-foreground/40"}`} />
          </motion.div>
        ))}
      </div>
      <p className="mt-4 flex justify-between text-[15px]"><span className="font-semibold">{steps[value] ?? doneLabel}</span><span className="text-muted-foreground tabular-nums">{Math.min(value + (value < count ? 1 : 0), count)} of {count}</span></p>
    </div>
  )
}
