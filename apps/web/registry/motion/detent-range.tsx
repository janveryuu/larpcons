"use client"

import { useEffect, useRef } from "react"
import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react"

function Tick({ at, thumb, major }: { at: number; thumb: MotionValue<number>; major: boolean }) {
  const near = useTransform(thumb, (v) => Math.max(0, 1 - Math.abs(v - at) / 9))
  const scaleY = useTransform(near, (n) => (major ? 1 : 0.5) + n * 0.9)
  const opacity = useTransform(near, (n) => (major ? 0.55 : 0.28) + n * 0.45)
  return <motion.span style={{ left: `${at}%`, x: "-50%", scaleY, opacity }} className="absolute bottom-0 h-3.5 w-[1.5px] origin-bottom bg-foreground" />
}

type DetentRangeProps = {
  value: number
  onValueChange: (value: number) => void
  label: string
  min?: number
  max?: number
  step?: number
  /** Values that hold on a little */
  detents?: number[]
  /** How close counts, as a share of the range. Default 0.025. */
  pull?: number
  ticks?: number
  className?: string
}

/** A real range input underneath, so touch, keyboard and screen readers work as usual. */
export function DetentRange({ value, onValueChange, label, min = 0, max = 100, step = 1, detents = [], pull = 0.025, ticks = 40, className = "" }: DetentRangeProps) {
  const still = useReducedMotion()
  const dragging = useRef(false)
  const share = ((value - min) / (max - min)) * 100
  const thumb = useSpring(share, { stiffness: 700, damping: 46 })
  const left = useTransform(thumb, (v) => `${v}%`)
  const rest = useTransform(thumb, (v) => `inset(0 ${100 - v}% 0 0)`)
  useEffect(() => {
    if (still) thumb.jump(share)
    else thumb.set(share)
  }, [share, still, thumb])

  const change = (raw: number): void => {
    const near = detents.find((d) => Math.abs(d - raw) <= (max - min) * pull)
    // Only dragging snaps. Arrow keys must reach every value.
    onValueChange(dragging.current && near !== undefined ? near : raw)
  }
  const marks = Array.from({ length: ticks + 1 }, (_, i) => (i / ticks) * 100)
  const isMajor = (at: number): boolean => detents.some((d) => Math.abs(((d - min) / (max - min)) * 100 - at) < 50 / ticks)

  return (
    <div className={`relative h-16 px-3 select-none ${className}`}>
      <div aria-hidden className="absolute inset-x-3 top-1 h-8">
        {marks.map((at) => <Tick key={at} at={at} thumb={thumb} major={isMajor(at)} />)}
      </div>
      <div aria-hidden className="absolute inset-x-3 bottom-[18px] h-0.5 bg-foreground/20">
        <motion.div style={{ clipPath: rest }} className="absolute inset-0 bg-foreground" />
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onPointerDown={() => (dragging.current = true)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        onChange={(e) => change(Number(e.target.value))}
        className="peer absolute inset-x-0 bottom-0 z-1 h-11 w-full cursor-grab touch-pan-y appearance-none opacity-0 active:cursor-grabbing"
      />
      <div aria-hidden className="pointer-events-none absolute inset-x-3 bottom-[19px] peer-focus-visible:[&>span]:outline-2 peer-focus-visible:[&>span]:outline-offset-3 peer-active:[&>span]:scale-90">
        <motion.span style={{ left, x: "-50%", y: "50%" }} className="absolute bottom-0 size-6 rounded-[calc(var(--radius)*0.6)] bg-foreground outline-ring shadow-[0_0_0_4px_var(--background)] transition-[scale] duration-150" />
      </div>
    </div>
  )
}
