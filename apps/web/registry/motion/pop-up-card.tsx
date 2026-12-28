"use client"

import { useEffect, useState, type ReactNode } from "react"
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react"

const W = 236
const DEPTH = 136

type PopUpCardProps = {
  /** Printed on the front, seen while it is closed */
  cover: ReactNode
  /** The inside back wall, 236 by 136 pixels */
  back: ReactNode
  /** Paper pieces that stand up, from back to front. `at` is the distance from the back wall, 0 to 1. */
  layers: { id: string; at: number; content: ReactNode }[]
  /** Name of the control, for screen readers */
  label: string
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

/** A greeting card with paper pieces that stand up as it opens. */
export function PopUpCard({ cover, back, layers, label, defaultOpen = false, onOpenChange, className = "" }: PopUpCardProps) {
  const [open, setOpen] = useState(defaultOpen)
  const still = useReducedMotion()
  const at = useSpring(open ? 1 : 0, { stiffness: 62, damping: 11.5 })
  // Every piece is hinged to the floor and stays parallel to the back wall, as in a real pop-up.
  const hinge = useTransform(at, (v) => -89.4 + Math.max(0, Math.min(1.06, v)) * 89.4)
  const view = useTransform(at, (v) => -64 + v * 44)
  const turn = useTransform(at, (v) => -v * 21)
  const down = useTransform(at, (v) => -46 + v * 58)
  const shadow = useTransform(at, (v) => v * 0.3)
  useEffect(() => {
    if (still) at.jump(open ? 1 : 0)
    else at.set(open ? 1 : 0)
  }, [at, open, still])

  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={() => {
        setOpen(!open)
        onOpenChange?.(!open)
      }}
      className={`relative block h-[272px] w-[300px] rounded-xl perspective-[1100px] ${className}`}
    >
      <span className="sr-only">{label} </span>
      <motion.span style={{ rotateX: view, rotateY: turn, y: down }} className="absolute top-[70px] left-8 block h-[136px] w-[236px] transform-3d">
        <span style={{ width: W, height: DEPTH, transform: `translateY(${DEPTH / 2}px) rotateX(90deg)` }} className="absolute top-0 left-0 block rounded-md bg-card shadow-[inset_0_0_0_1px_var(--border)]">
          <motion.span style={{ opacity: shadow }} className="absolute inset-0 rounded-md bg-linear-to-b from-foreground to-transparent" />
        </span>
        <motion.span style={{ rotateX: hinge, z: -DEPTH / 2, originY: 1 }} className="absolute inset-0 block transform-3d">
          <span className="absolute inset-0 block overflow-hidden rounded-md bg-card text-card-foreground shadow-[inset_0_0_0_1px_var(--border)] backface-hidden">{back}</span>
          <span style={{ transform: "rotateY(180deg) rotateZ(180deg) translateZ(1px)" }} className="absolute inset-0 grid place-items-center overflow-hidden rounded-md bg-primary text-primary-foreground backface-hidden">{cover}</span>
        </motion.span>
        {layers.map((layer) => (
          <motion.span key={layer.id} style={{ rotateX: hinge, z: -DEPTH / 2 + layer.at * DEPTH, originY: 1 }} className="absolute inset-x-0 bottom-0 flex items-end justify-center">{layer.content}</motion.span>
        ))}
      </motion.span>
    </button>
  )
}
