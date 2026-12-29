"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react"

export type DockItem = {
  label: string
  icon: ReactNode
  onSelect: () => void
  /** It is running, so it gets a light under it */
  active?: boolean
  /** Unread count */
  badge?: number
  /** Top and bottom colour of the tile */
  color?: [string, string]
}

type DockProps = {
  items: DockItem[]
  label?: string
  /** Acts as if a pointer were here, from 0 to 1. For demos and tours */
  glance?: number | null
  className?: string
}

const [REST, PEAK, REACH] = [46, 68, 116]

function Item({ item, x, still }: { item: DockItem; x: MotionValue<number>; still: boolean }) {
  const ref = useRef<HTMLButtonElement>(null)
  const goal = useTransform(x, (at) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box || !Number.isFinite(at)) return REST
    const near = Math.max(0, 1 - Math.abs(at - box.left - box.width / 2) / REACH)
    return REST + (PEAK - REST) * near * near * (3 - 2 * near)
  })
  const size = useSpring(goal, { stiffness: 340, damping: 26, mass: 0.5 })
  const scale = useTransform(size, (v) => v / REST)
  const hop = useMotionValue(0)
  const [a, b] = item.color ?? ["#5b606b", "#2b2e35"]
  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label={item.badge ? `${item.label}, ${item.badge} new` : item.label}
      aria-pressed={item.active}
      onClick={() => {
        // It hops while it opens, and each hop is lower than the last.
        if (!still) animate(hop, [0, -24, 0, -11, 0, -4, 0], { duration: 0.95, times: [0, 0.2, 0.42, 0.58, 0.74, 0.86, 1], ease: ["easeOut", "easeIn", "easeOut", "easeIn", "easeOut", "easeIn"] })
        item.onSelect()
      }}
      onFocus={(e) => {
        if (still || !e.currentTarget.matches(":focus-visible")) return
        const box = e.currentTarget.getBoundingClientRect()
        x.set(box.left + box.width / 2)
      }}
      onBlur={() => x.set(Infinity)}
      style={{ width: size, height: size, y: hop }}
      className="group relative grid shrink-0 place-items-center rounded-[26%] text-white outline-offset-3 outline-white active:brightness-75"
    >
      <span aria-hidden className="absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0.5px_#ffffffb0,inset_0_-1px_1px_#0005,inset_0_0_0_0.5px_#0003,0_5px_9px_-3px_#0009]" style={{ background: `linear-gradient(180deg, ${a}, ${b})` }}><span className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(90%_60%_at_50%_0%,#ffffff6b,#fff0)]" /></span>
      <motion.span style={{ scale }} className="relative grid place-items-center [filter:drop-shadow(0_1px_1px_#0006)]">{item.icon}</motion.span>
      {item.badge ? <span aria-hidden className="absolute -top-1.5 -right-1.5 grid h-[21px] min-w-[21px] place-items-center rounded-full bg-[linear-gradient(180deg,#ff6a55,#e3200e)] px-1 text-[13px] leading-none font-semibold tabular-nums shadow-[0_2px_4px_#0007,inset_0_1px_0_#ffffff80]">{item.badge}</span> : null}
      <span aria-hidden className="pointer-events-none absolute bottom-full mb-3 translate-y-1 rounded-[calc(var(--radius)*0.8)] bg-[#17181b]/90 px-3 py-1.5 text-[14px] leading-none font-medium whitespace-nowrap text-white opacity-0 shadow-[inset_0_0_0_1px_#ffffff26,0_6px_14px_-4px_#000a] transition-[opacity,translate] duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 pointer-coarse:hidden">{item.label}</span>
      {item.active ? <span aria-hidden className="absolute -bottom-[7px] size-1 rounded-full bg-white shadow-[0_0_5px_1px_#fff9]" /> : null}
    </motion.button>
  )
}

/** A glass shelf of apps. They grow under the pointer, and hop when you open one. */
export function Dock({ items, label = "Dock", glance = null, className = "" }: DockProps) {
  const bar = useRef<HTMLDivElement>(null)
  const x = useMotionValue(Infinity)
  const still = Boolean(useReducedMotion())
  useEffect(() => {
    if (still) return
    if (glance === null) { x.set(Infinity); return }
    const box = bar.current!.getBoundingClientRect(), to = box.left + box.width * glance
    if (!Number.isFinite(x.get())) { x.set(to); return }
    const move = animate(x, to, { type: "spring", stiffness: 60, damping: 16 })
    return () => move.stop()
  }, [glance, still, x])
  return (
    <div
      ref={bar}
      role="toolbar"
      aria-label={label}
      onPointerMove={(e) => { if (e.pointerType === "mouse" && !still) { x.stop(); x.set(e.clientX) } }}
      onPointerLeave={() => x.set(Infinity)}
      className={`relative inline-flex h-[68px] items-end gap-2 rounded-[calc(var(--radius)*1.900)] bg-white/22 px-[11px] pb-[11px] shadow-[inset_0_1px_0.5px_#fff9,inset_0_0_0_1px_#ffffff3d,0_18px_30px_-14px_#0009] backdrop-blur-xl backdrop-saturate-150 ${className}`}
    >
      {items.map((item) => <Item key={item.label} item={item} x={x} still={still} />)}
    </div>
  )
}
