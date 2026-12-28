"use client"

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { motion, useMotionValueEvent, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react"

const TABS = 5

function Card({ i, at, tab, active, children }: { i: number; at: MotionValue<number>; tab: string; active: boolean; children: ReactNode }) {
  const from = useTransform(at, (v) => i - v)
  // Waiting cards lean back in a fan. Read cards fall forward over the spindle.
  const rotateX = useTransform(from, (d) => (d >= 0 ? 4 + Math.min(d, 6) * 7.5 : Math.max(-176, 4 + d * 176)))
  const y = useTransform(from, (d) => (d > 0 ? -Math.min(d, 6) * 9 : 0))
  // On the faces, not the card: fading the card itself would flatten it.
  const opacity = useTransform(from, [-0.95, -0.7, 0, 4, 5.5], [0, 1, 1, 1, 0])
  const shade = useTransform(from, [-0.6, 0, 5], [0.35, 0, 0.42])
  const z = useTransform(from, (d) => (d < 0 ? 40 : 20 - Math.round(d)))
  const face = "absolute inset-0 rounded-lg border border-border bg-card text-card-foreground backface-hidden"
  return (
    <motion.li inert={!active} style={{ rotateX, y, zIndex: z, originY: 1 }} className="absolute inset-x-0 top-0 h-[150px] transform-3d">
      <motion.span style={{ opacity, left: `${4 + (i % TABS) * 18.5}%` }} className="absolute -top-[25px] grid h-[26px] w-[17%] place-items-center rounded-t-md border border-b-0 border-border bg-card text-[13px] font-semibold backface-hidden">{tab}</motion.span>
      <motion.div style={{ opacity }} className={`${face} p-5`}>{children}</motion.div>
      <motion.div aria-hidden style={{ opacity, rotateX: 180 }} className={`${face} bg-secondary`} />
      <motion.span aria-hidden style={{ opacity: shade }} className="pointer-events-none absolute inset-0 rounded-lg bg-background backface-hidden" />
    </motion.li>
  )
}

type RolodexProps = {
  items: { id: string; tab: string; content: ReactNode }[]
  label: string
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  className?: string
}

/** Cards on a spindle. Drag down to flip through them, or use the arrow keys. */
export function Rolodex({ items, label, defaultIndex = 0, onIndexChange, className = "" }: RolodexProps) {
  const [index, setIndex] = useState(defaultIndex)
  const still = useReducedMotion()
  const at = useSpring(defaultIndex, { stiffness: 190, damping: 24 })
  const knob = useTransform(at, (v) => v * 64)
  const ridges = useTransform(knob, (v) => `0 ${v % 8}px`)
  const from = useRef(0)
  const last = items.length - 1

  useMotionValueEvent(at, "change", (v) => {
    const now = Math.max(0, Math.min(last, Math.round(v)))
    if (now === index) return
    setIndex(now)
    onIndexChange?.(now)
  })
  const go = (to: number): void => {
    const next = Math.max(0, Math.min(last, to))
    if (still) at.jump(next)
    else at.set(next)
  }
  const key = (e: KeyboardEvent): void => {
    const next = { ArrowDown: index + 1, ArrowRight: index + 1, ArrowUp: index - 1, ArrowLeft: index - 1, Home: 0, End: last }[e.key]
    if (next === undefined) return
    e.preventDefault()
    go(next)
  }

  return (
    <div role="group" aria-label={label} onKeyDown={key} className={`w-[276px] ${className}`}>
      <motion.div
        onPanStart={() => (from.current = at.get())}
        onPan={(_, info) => at.jump(Math.max(-0.12, Math.min(last + 0.12, from.current + info.offset.y / 130)))}
        onPanEnd={(_, info) => go(Math.round(from.current + (info.offset.y + info.velocity.y * 0.16) / 130))}
        className="relative h-[252px] cursor-grab touch-pan-x select-none active:cursor-grabbing"
      >
        <ul className="absolute inset-x-5 top-[66px] h-[150px] perspective-[900px]">
          {items.map((item, i) => <Card key={item.id} i={i} at={at} tab={item.tab} active={i === index}>{item.content}</Card>)}
        </ul>
        <div aria-hidden className="absolute inset-x-0 bottom-2 z-50 h-7">
          <span className="absolute inset-x-3 top-2 h-3 bg-primary" />
          {["left-0", "right-0"].map((side) => <motion.span key={side} style={{ backgroundPosition: ridges }} className={`absolute inset-y-0 w-[18px] rounded-[calc(var(--radius)*0.4)] bg-primary bg-[repeating-linear-gradient(transparent_0_5px,color-mix(in_srgb,var(--primary-foreground)_38%,transparent)_5px_7px)] bg-size-[100%_8px] ${side}`} />)}
        </div>
      </motion.div>
      <div className="mt-3 flex items-center justify-between">
        {([[-1, "Previous card", "M6 15l6-6 6 6"], [1, "Next card", "M6 9l6 6 6-6"]] as const).map(([by, name, d], i) => (
          <button key={name} type="button" aria-label={name} disabled={by < 0 ? index === 0 : index === last} onClick={() => go(index + by)} className={`grid size-11 place-items-center rounded-lg border border-border bg-card transition-[scale] duration-150 active:scale-[0.93] disabled:opacity-40 ${i ? "order-3" : ""}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
          </button>
        ))}
        <span aria-live="polite" className="order-2 text-[15px] text-muted-foreground tabular-nums">{index + 1} of {items.length}</span>
      </div>
    </div>
  )
}
