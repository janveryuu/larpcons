"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react"

export type Pleat = { id: string; title: string; content: ReactNode }

type BellowsProps = {
  items: Pleat[]
  open?: string | null
  defaultOpen?: string | null
  onOpenChange?: (id: string | null) => void
  /** Height of one pleat in pixels */
  pleat?: number
  /** The level that fits your page */
  heading?: "h2" | "h3" | "h4"
  className?: string
}

const rad = Math.PI / 180

/** One strip of the paper. Strips lean away from each other in turn, like the folds of an accordion. */
function Strip({ i, size, angle, children }: { i: number; size: number; angle: MotionValue<number>; children: ReactNode }) {
  const up = i % 2 === 0
  const y = useTransform(angle, (a) => { const tall = size * Math.cos(a * rad); return up ? i * tall : (i + 1) * tall - size })
  const rotateX = useTransform(angle, (a) => (up ? -a : a))
  const shade = useTransform(angle, [0, 86], up ? [0, 0.62] : [0, 0.14])
  const light = useTransform(angle, [0, 40, 86], up ? [0, 0, 0] : [0, 0.5, 0.25])
  return (
    <motion.div aria-hidden className="absolute inset-x-0 top-0 overflow-hidden bg-[#fbf5e6]" style={{ height: size + 0.5, y, rotateX, transformOrigin: up ? "50% 0%" : "50% 100%" }}>
      <div className="absolute inset-x-0" style={{ top: -i * size }}>{children}</div>
      <motion.span className="absolute inset-0 bg-[#2b1505]" style={{ opacity: shade }} />
      <motion.span className="absolute inset-0 bg-white" style={{ opacity: light }} />
    </motion.div>
  )
}

function Fold({ item, open, still, size: wanted, heading: Heading, onToggle }: { item: Pleat; open: boolean; still: boolean; size: number; heading: "h2" | "h3" | "h4"; onToggle: () => void }) {
  const id = useId()
  const body = useRef<HTMLDivElement>(null)
  const angle = useMotionValue(open ? 0 : 88)
  const [tall, setTall] = useState(0)
  // While it moves you see folded copies. At rest there is only the real text.
  const [moving, setMoving] = useState(false)
  const [last, setLast] = useState(open)
  if (last !== open) { setLast(open); setMoving(!still) }
  const count = Math.max(2, Math.round(tall / wanted / 2) * 2), size = tall / count
  const height = useTransform(angle, (a) => tall * Math.cos(a * rad) * (a > 84 ? Math.max(0, (88 - a) / 4) : 1))

  useEffect(() => {
    const watch = new ResizeObserver(() => { if (body.current) setTall(body.current.offsetHeight) })
    watch.observe(body.current!)
    return () => watch.disconnect()
  }, [])
  useEffect(() => {
    const goal = open ? 0 : 88
    if (angle.get() === goal) return
    const move = animate(angle, goal, still ? { duration: 0 } : open ? { type: "spring", stiffness: 92, damping: 13.5, onComplete: () => setMoving(false) } : { type: "spring", stiffness: 170, damping: 27, onComplete: () => setMoving(false) })
    return () => move.stop()
  }, [open, angle, still])
  return (
    <div>
      <Heading>
        <button type="button" id={`${id}b`} aria-expanded={open} aria-controls={`${id}p`} onClick={onToggle}
          className="group relative z-10 flex min-h-[54px] w-full items-center justify-between gap-4 rounded-[calc(var(--radius)*0.7+2px)] bg-[linear-gradient(180deg,#b4352a,#8a1c17_46%,#6d120f_54%,#841a16)] px-4 text-left text-[16px] font-semibold text-[#fff4e2] shadow-[inset_0_1px_0_#ffb9a4,inset_0_0_0_1px_#00000040,inset_0_-1px_0_#0006,0_5px_9px_-4px_#000b] outline-offset-3 transition-[filter] duration-200 hover:brightness-110">
          <span aria-hidden className="absolute inset-x-1.5 top-1 h-[42%] rounded-[calc(var(--radius)*0.6)] bg-[linear-gradient(180deg,#ffffff5e,#ffffff14)]" />
          <span aria-hidden className="absolute inset-[5px] rounded-[calc(var(--radius)*0.55)] border border-[#f1c866]/70" />
          <span className="relative">{item.title}</span>
          <span aria-hidden className="relative grid size-[26px] shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_28%,#fffbe9,#e8bc58_42%,#8f6117)] text-[#3b2403] shadow-[0_2px_3px_#0007,inset_0_1px_0_#fff]"><svg viewBox="0 0 12 12" className={`size-3 transition-transform duration-300 ease-out ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 4.300 4 3.900 4-3.900" /></svg></span>
        </button>
      </Heading>
      <motion.div id={`${id}p`} role="region" aria-labelledby={`${id}b`} inert={!open} className="relative mx-2.5 overflow-hidden text-[#2d2113] shadow-[0_12px_18px_-10px_#0009]" style={{ height, perspective: 900 }}>
        <div ref={body} className={moving ? "invisible" : ""}><Paper>{item.content}</Paper></div>
        {moving && tall ? Array.from({ length: count }, (_, i) => <Strip key={i} i={i} size={size} angle={angle}><Paper>{item.content}</Paper></Strip>) : null}
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-4 bg-[linear-gradient(#2b150566,#0000)]" />
      </motion.div>
    </div>
  )
}

function Paper({ children }: { children: ReactNode }) {
  return <div className="bg-[linear-gradient(90deg,#efe4c9,#fbf5e6_7%_93%,#ebdfc2)] px-5 pt-5 pb-5 text-[15px] leading-[1.55]">{children}</div>
}

/** Questions that open like an accordion. The paper between them is folded, and stretches out flat. */
export function Bellows({ items, open: given, defaultOpen = null, onOpenChange, pleat = 26, heading = "h3", className = "" }: BellowsProps) {
  const still = Boolean(useReducedMotion())
  const [own, setOwn] = useState(defaultOpen)
  const open = given === undefined ? own : given
  return (
    <div className={`grid w-[320px] gap-1.5 ${className}`}>
      {items.map((item) => <Fold key={item.id} item={item} open={open === item.id} still={still} size={pleat} heading={heading} onToggle={() => { const next = open === item.id ? null : item.id; setOwn(next); onOpenChange?.(next) }} />)}
    </div>
  )
}
