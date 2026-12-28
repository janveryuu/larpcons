"use client"

import { useEffect, useRef, useState } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type AnimationPlaybackControls, type MotionValue } from "motion/react"

const RINGS = 11
const CELL = 46
const STACK = 3.1
const RUN = 0.52
type Trip = { from: number; to: number; flipped: boolean }

function Ring({ i, t, trip }: { i: number; t: MotionValue<number>; trip: Trip }) {
  // Level in the pile before and after: the coil turns over, so the top ring lands first.
  const level = trip.flipped ? RINGS - 1 - i : i
  const order = RINGS - 1 - level
  const own = useTransform(t, (v) => {
    const k = Math.max(0, Math.min(1, (v - (order / RINGS) * (1 - RUN)) / RUN))
    return k * k * (3 - 2 * k)
  })
  const far = Math.abs(trip.to - trip.from)
  const x = useTransform(own, (k) => (trip.from + (trip.to - trip.from) * k) * CELL)
  const y = useTransform(own, (k) => -(level + (order - level) * k) * STACK - Math.sin(Math.PI * k) * (26 + Math.min(4, far) * 9))
  const rotate = useTransform(own, (k) => (trip.from === trip.to ? 0 : k * 180 * Math.sign(trip.to - trip.from)))
  return (
    <motion.g style={{ x, y }}>
      <motion.rect x={CELL / 2 - 16} y="98" width="32" height="11" style={{ rotate, rx: "calc(var(--radius) * 1.33)", ry: "calc(var(--radius) * 0.45)" }} className="fill-none stroke-foreground" strokeWidth="2" />
    </motion.g>
  )
}

type SlinkyPagerProps = {
  count: number
  /** Starts at 1 */
  page: number
  onPageChange: (page: number) => void
  label?: string
  className?: string
}

/** Pagination that walks over to the page you choose. */
export function SlinkyPager({ count, page, onPageChange, label = "Pages", className = "" }: SlinkyPagerProps) {
  const still = useReducedMotion()
  const t = useMotionValue(1)
  const [trip, setTrip] = useState<Trip>({ from: page - 1, to: page - 1, flipped: false })
  const run = useRef<AnimationPlaybackControls>(undefined)
  if (trip.to !== page - 1) setTrip({ from: trip.to, to: page - 1, flipped: !trip.flipped })

  useEffect(() => {
    if (trip.from === trip.to) return
    run.current?.stop()
    t.set(0)
    run.current = animate(t, 1, { duration: still ? 0 : 0.62 + Math.min(4, Math.abs(trip.to - trip.from)) * 0.05, ease: "linear" })
  }, [trip, t, still])

  return (
    <nav aria-label={label} style={{ width: count * CELL }} className={`relative ${className}`}>
      <svg viewBox={`0 0 ${count * CELL} 116`} className="pointer-events-none block w-full overflow-visible" aria-hidden>
        {Array.from({ length: RINGS }, (_, i) => <Ring key={i} i={i} t={t} trip={trip} />)}
      </svg>
      <ol className="flex border-t-2 border-foreground">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="flex-1">
            <button type="button" aria-label={`Page ${i + 1}`} aria-current={page === i + 1 ? "page" : undefined} onClick={() => onPageChange(i + 1)} className="h-12 w-full rounded-md text-[17px] text-muted-foreground tabular-nums transition-[color,scale] duration-150 hover:text-foreground active:scale-90 aria-[current=page]:font-semibold aria-[current=page]:text-foreground">{i + 1}</button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
