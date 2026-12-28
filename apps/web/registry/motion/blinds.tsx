"use client"

import { useEffect, useState, type ReactNode } from "react"
import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react"

function Slat({ i, count, at }: { i: number; count: number; at: MotionValue<number> }) {
  // Lower slats answer a moment later, so a change runs down the window.
  const own = useSpring(at, { stiffness: 420 - i * (280 / count), damping: 26 })
  const rotateX = useTransform(own, (v) => 4 + v * 82)
  const dark = useTransform(own, (v) => 0.05 + v * 0.5)
  return (
    <motion.div style={{ rotateX, top: `${(i / count) * 100}%`, height: `${100 / count + 1.2}%` }} className="absolute inset-x-0 border-b border-border bg-card">
      <motion.span style={{ opacity: dark }} className="absolute inset-0 bg-linear-to-b from-foreground/10 to-foreground" />
    </motion.div>
  )
}

type BlindsProps = {
  children: ReactNode
  /** Name of the control, for screen readers */
  label: string
  /** 0 closed, 1 open */
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  slats?: number
  className?: string
}

/** Drag sideways to tilt the slats and let the picture through. */
export function Blinds({ children, label, value, defaultValue = 0.35, onValueChange, slats = 12, className = "h-[236px] w-[284px]" }: BlindsProps) {
  const [own, setOwn] = useState(defaultValue)
  const now = value ?? own
  const still = useReducedMotion()
  const at = useSpring(now, { stiffness: 600, damping: 44 })
  const wand = useTransform(at, (v) => -6 + v * 12)
  const twist = useTransform(at, (v) => `${v * -60}px`)
  useEffect(() => {
    if (still) at.jump(now)
    else at.set(now)
  }, [at, now, still])

  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-0 overflow-hidden rounded-lg border-[6px] border-primary bg-background">
        <div className="absolute inset-0">{children}</div>
        <div aria-hidden className="absolute inset-0 perspective-distant">
          {Array.from({ length: slats }, (_, i) => <Slat key={i} i={i} count={slats} at={at} />)}
          <span className="absolute inset-y-0 left-[18%] w-px bg-foreground/40" />
          <span className="absolute inset-y-0 right-[18%] w-px bg-foreground/40" />
        </div>
      </div>
      <motion.div aria-hidden style={{ rotate: wand, backgroundPositionY: twist, originY: 0 }} className="pointer-events-none absolute top-1.5 right-7 h-[64%] w-[7px] rounded-full bg-primary bg-[repeating-linear-gradient(160deg,transparent_0_7px,color-mix(in_srgb,var(--primary-foreground)_60%,transparent)_7px_9px)] shadow-[0_0_0_2px_var(--card)]" />
      <input
        type="range"
        aria-label={label}
        min={0}
        max={100}
        value={Math.round(now * 100)}
        onChange={(e) => {
          const next = Number(e.target.value) / 100
          setOwn(next)
          onValueChange?.(next)
        }}
        className="peer absolute inset-0 z-1 size-full cursor-ew-resize touch-pan-y appearance-none opacity-0"
      />
      <span aria-hidden className="pointer-events-none absolute -inset-1 rounded-xl outline-ring peer-focus-visible:outline-2" />
    </div>
  )
}
