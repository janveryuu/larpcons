"use client"

import { useId, useRef, useState, type ReactNode } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"

const TRAVEL = 122

type MatchboxProps = {
  /** Printed on the sleeve */
  cover: ReactNode
  /** What the drawer holds */
  children: ReactNode
  /** Name of the control, for screen readers */
  label: string
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

/** A drawer inside a sleeve. Press it, or pull the drawer out. */
export function Matchbox({ cover, children, label, defaultOpen = false, onOpenChange, className = "" }: MatchboxProps) {
  const [open, setOpen] = useState(defaultOpen)
  const y = useMotionValue(defaultOpen ? TRAVEL : 0)
  // The box moves up by half, so the pair stays centred.
  const lift = useTransform(y, (v) => (TRAVEL - v) / 2)
  const shade = useTransform(y, [0, TRAVEL], [0.5, 0])
  const from = useRef(0)
  const dragged = useRef(false)
  const still = useReducedMotion()
  const id = useId()

  const settle = (next: boolean, velocity = 0): void => {
    if (next !== open) {
      setOpen(next)
      onOpenChange?.(next)
    }
    animate(y, next ? TRAVEL : 0, still ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 30, velocity })
  }

  return (
    <motion.div style={{ y: lift }} className={`relative h-[268px] w-[232px] ${className}`}>
      <motion.div
        onPointerDown={() => (dragged.current = false)}
        onPanStart={() => {
          dragged.current = true
          from.current = y.get()
        }}
        onPan={(_, info) => y.jump(Math.min(TRAVEL + 6, Math.max(0, from.current + info.offset.y)))}
        onPanEnd={(_, info) => settle(Math.abs(info.velocity.y) > 300 ? info.velocity.y > 0 : y.get() > TRAVEL / 2, info.velocity.y)}
        className="absolute inset-0 touch-pan-x"
      >
        <motion.div id={id} inert={!open} style={{ y }} className="absolute inset-x-2 top-1 h-[138px] rounded-md bg-[color-mix(in_srgb,var(--muted-foreground)_55%,var(--background))] p-1.5">
          <div className="relative h-full overflow-hidden rounded-sm bg-[color-mix(in_srgb,var(--secondary)_88%,var(--foreground))] shadow-[inset_0_3px_8px_rgb(0_0_0/0.22)]">
            {children}
            <motion.span aria-hidden style={{ opacity: shade }} className="pointer-events-none absolute inset-0 bg-black" />
          </div>
        </motion.div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label={label}
          onClick={(e) => (!dragged.current || !e.detail) && settle(!open)}
          className="absolute inset-x-0 top-0 h-[146px] rounded-lg bg-primary text-primary-foreground outline-offset-3 transition-[scale] duration-150 active:scale-[0.985]"
        >
          {[0, 1].map((side) => (
            <span key={side} aria-hidden className={`absolute inset-y-3 w-3 bg-[radial-gradient(circle,currentColor_0.8px,transparent_1px)] bg-size-[4px_4px] opacity-45 ${side ? "right-2" : "left-2"}`} />
          ))}
          <span className="absolute inset-x-7 inset-y-3 grid place-items-center rounded-sm bg-primary-foreground text-primary">{cover}</span>
          <span aria-hidden className="absolute bottom-0 left-1/2 h-3 w-12 -translate-x-1/2 rounded-t-full bg-[color-mix(in_srgb,var(--muted-foreground)_55%,var(--background))]" />
        </button>
      </motion.div>
    </motion.div>
  )
}
