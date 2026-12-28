"use client"

import { useRef, type ReactNode } from "react"
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react"

export type DockItem = { label: string; icon: ReactNode; onSelect: () => void; active?: boolean }

const REST = 46
const PEAK = 70
const REACH = 130

function Item({ item, x }: { item: DockItem; x: MotionValue<number> }) {
  const ref = useRef<HTMLButtonElement>(null)
  const goal = useTransform(x, (at) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box || !Number.isFinite(at)) return REST
    const near = Math.max(0, 1 - Math.abs(at - box.left - box.width / 2) / REACH)
    return REST + (PEAK - REST) * near * near * (3 - 2 * near)
  })
  const size = useSpring(goal, { stiffness: 380, damping: 30, mass: 0.6 })
  const scale = useTransform(size, (v) => v / REST)
  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label={item.label}
      aria-pressed={item.active}
      onClick={item.onSelect}
      onFocus={(e) => {
        if (!e.currentTarget.matches(":focus-visible")) return
        const box = e.currentTarget.getBoundingClientRect()
        x.set(box.left + box.width / 2)
      }}
      onBlur={() => x.set(Infinity)}
      whileTap={{ y: -5 }}
      transition={{ type: "spring", stiffness: 500, damping: 18 }}
      style={{ width: size, height: size }}
      className="group relative grid shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground hover:bg-accent"
    >
      <motion.span style={{ scale }} className="grid place-items-center">{item.icon}</motion.span>
      <span aria-hidden className="pointer-events-none absolute bottom-full mb-2 translate-y-1 rounded-md bg-primary px-2.5 py-1 text-[13px] font-medium whitespace-nowrap text-primary-foreground opacity-0 transition-[opacity,translate] duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">{item.label}</span>
      {item.active ? <span aria-hidden className="absolute -bottom-1.5 size-1 rounded-full bg-foreground" /> : null}
    </motion.button>
  )
}

/** Icons grow under the pointer. Tab does the same from the keyboard. Touch keeps them still. */
export function Dock({ items, label = "Dock", className = "" }: { items: DockItem[]; label?: string; className?: string }) {
  const x = useMotionValue(Infinity)
  const still = useReducedMotion()
  return (
    <div
      role="toolbar"
      aria-label={label}
      onPointerMove={(e) => e.pointerType === "mouse" && !still && x.set(e.clientX)}
      onPointerLeave={() => x.set(Infinity)}
      className={`inline-flex h-[66px] items-end gap-2 rounded-[calc(var(--radius)*1.6)] border border-border bg-card p-2.5 ${className}`}
    >
      {items.map((item) => <Item key={item.label} item={item} x={x} />)}
    </div>
  )
}
