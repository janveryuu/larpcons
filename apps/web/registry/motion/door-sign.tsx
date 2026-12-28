"use client"

import { useEffect, useRef } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react"

type DoorSignProps = {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  /** What the switch controls, for screen readers */
  label: string
  on?: string
  off?: string
  className?: string
}

/** A two-state switch hung from a nail. Press to turn it over, or give it a push. */
export function DoorSign({ checked, onCheckedChange, label, on = "Open", off = "Closed", className = "" }: DoorSignProps) {
  const still = useReducedMotion()
  const swing = useMotionValue(0)
  const turns = useRef(checked ? 0 : 180)
  const turn = useSpring(checked ? 0 : 180, { stiffness: 120, damping: 15 })
  const dragged = useRef(false)

  useEffect(() => {
    // Always turns the same way round, like a sign you spin with one finger.
    if ((turns.current % 360 === 0) === checked) return
    turns.current += 180
    if (still) turn.jump(turns.current)
    else turn.set(turns.current)
  }, [checked, still, turn])

  const release = (velocity: number): void => {
    if (still) swing.set(0)
    else animate(swing, 0, { type: "spring", stiffness: 60, damping: 3.2, velocity, restDelta: 0.05 })
  }

  const face = "absolute inset-0 grid place-items-center rounded-xl text-[42px] leading-none font-semibold tracking-tight backface-hidden"
  return (
    <div className={`relative h-[250px] w-[232px] ${className}`}>
      <span aria-hidden className="absolute top-1 left-1/2 z-1 size-3.5 -translate-x-1/2 rounded-full bg-foreground shadow-[0_0_0_3px_var(--background)]" />
      <motion.div style={{ rotate: swing, originY: 0.03 }} className="absolute inset-0">
        <div className="absolute inset-x-0 top-[106px] h-[124px] perspective-midrange">
          <motion.button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            style={{ rotateY: turn }}
            onPointerDown={() => (dragged.current = false)}
            onPanStart={() => {
              dragged.current = true
              swing.stop()
            }}
            onPan={(_, info) => swing.jump(Math.max(-32, Math.min(32, -info.offset.x * 0.22)))}
            onPanEnd={(_, info) => release(Math.max(-300, Math.min(300, -info.velocity.x * 0.22)))}
            onClick={(e) => {
              // A key press has no detail, and must work even after a drag.
              if (dragged.current && e.detail) return
              onCheckedChange(!checked)
              release(checked ? 46 : -46)
            }}
            className="absolute inset-0 touch-pan-y rounded-xl outline-offset-4 transform-3d"
          >
            {[-3, -1.5, 0, 1.5, 3].map((z) => <span key={z} aria-hidden style={{ transform: `translateZ(${z}px)` }} className="absolute inset-0 rounded-xl bg-[color-mix(in_srgb,var(--foreground)_55%,var(--background))]" />)}
            <span aria-hidden style={{ transform: "translateZ(4px)" }} className={`${face} bg-primary text-primary-foreground`}>
              <Holes />{on}
            </span>
            <span aria-hidden style={{ transform: "rotateY(180deg) translateZ(4px)" }} className={`${face} bg-card text-card-foreground shadow-[inset_0_0_0_1px_var(--input)]`}>
              <Holes />{off}
            </span>
          </motion.button>
        </div>
        <svg viewBox="0 0 232 250" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
          <path d="M40 122L116 11L192 122" className="fill-none stroke-foreground" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      </motion.div>
    </div>
  )
}

function Holes() {
  return <>{["left-9", "right-9"].map((side) => <span key={side} className={`absolute top-3 size-2 rounded-full bg-background ring-1 ring-foreground/30 ${side}`} />)}</>
}
