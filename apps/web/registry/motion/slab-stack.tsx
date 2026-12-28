"use client"

import { useEffect, useRef, useState, type ComponentType, type ElementType, type ReactNode } from "react"
import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring } from "motion/react"

const SIDE = 280
const THICK = 26
const CLOSED = THICK + 1
const RESTING = 62
const OPEN = 178
// With the top slab chosen nothing needs to move aside, so the gaps are shared out.
const EVEN = 100
const TILT = 57
const LAYERS = Array.from({ length: THICK / 2 }, (_, i) => i * 2)
const RISE = Math.sin((TILT * Math.PI) / 180)

export type Slab = {
  id: string
  label: string
  note?: string
  href: string
  /** Drawn on the top, 280 by 280 pixels */
  face: ReactNode | ((active: boolean) => ReactNode)
  /** dark, light or mid. Neighbours should differ. */
  tone?: "dark" | "light" | "mid"
}

const TONES = {
  dark: { face: "bg-primary text-primary-foreground", from: "color-mix(in srgb,var(--primary) 72%,var(--background))", to: "color-mix(in srgb,var(--primary) 94%,var(--background))" },
  light: { face: "bg-card text-card-foreground shadow-[inset_0_0_0_1px_var(--border)]", from: "color-mix(in srgb,var(--card) 88%,var(--foreground))", to: "color-mix(in srgb,var(--card) 68%,var(--foreground))" },
  mid: { face: "bg-[color-mix(in_srgb,var(--secondary)_78%,var(--foreground))] text-foreground", from: "color-mix(in srgb,var(--secondary) 66%,var(--foreground))", to: "color-mix(in srgb,var(--secondary) 48%,var(--foreground))" },
}

type SlabStackProps = {
  slabs: Slab[]
  label: string
  defaultActive?: number
  /** Your router's link. Default a. */
  linkAs?: ElementType | ComponentType<{ href: string }>
  /** Scales the block. Default 1, which is about 540 pixels tall. */
  size?: number
  className?: string
}

/** One block cut into slabs. Point at one and the slabs above it lift away. Corners follow --radius. */
export function SlabStack({ slabs, label, defaultActive = 0, linkAs: Anchor = "a", size = 1, className = "" }: SlabStackProps) {
  const box = useRef<HTMLDivElement>(null)
  const links = useRef<(HTMLElement | null)[]>([])
  const seen = useInView(box, { once: true, amount: 0.3 })
  const still = useReducedMotion()
  const [active, setActive] = useState(defaultActive)
  const [solid, setSolid] = useState(true)
  const goal = useMotionValue(-45)
  const turn = useSpring(goal, { stiffness: 130, damping: 17 })
  const dragged = useRef(false)

  // Arrives as one block, then opens.
  useEffect(() => {
    if (!seen) return
    const timer = setTimeout(() => setSolid(false), still ? 0 : 420)
    return () => clearTimeout(timer)
  }, [seen, still])

  const height = (i: number): number => {
    let z = 0
    for (let j = slabs.length - 1; j > i; j--) z += solid ? CLOSED : active === 0 ? EVEN : j === active ? OPEN : RESTING
    return z
  }
  const middle = height(0) / 2
  const spring = still ? { duration: 0 } : ({ type: "spring", stiffness: 170, damping: 21, mass: 0.9 } as const)

  return (
    <div ref={box} className={`@container relative w-full max-w-[680px] ${className}`}>
      <div style={{ height: 540 * size }} className="relative">
      <motion.div
        onPointerDown={() => (dragged.current = false)}
        onPanStart={() => (dragged.current = true)}
        onPan={(_, info) => goal.set(-45 - 34 * Math.tanh(info.offset.x / 220))}
        onPanEnd={() => void (still ? goal.jump(-45) : animate(goal, -45, { type: "spring", stiffness: 90, damping: 11 }))}
        className="absolute inset-0 grid cursor-grab touch-pan-y place-items-center perspective-[2400px] select-none active:cursor-grabbing"
      >
        <motion.div aria-hidden style={{ rotateX: TILT, rotateZ: turn, scale: size, width: SIDE, height: SIDE }} className="relative transform-3d">
          <motion.div initial={false} animate={{ z: -middle - 34, opacity: solid ? 0.5 : 0.3 }} transition={spring} className="absolute inset-3 rounded-[calc(var(--radius)*7)] bg-foreground blur-2xl" />
          {slabs.map((slab, i) => {
            const tone = TONES[slab.tone ?? (["light", "dark", "mid"] as const)[i % 3]!]
            const on = active === i
            return (
              <motion.div
                key={slab.id}
                initial={false}
                animate={{ z: height(i) - middle }}
                transition={{ ...spring, delay: solid || still ? 0 : (slabs.length - 1 - i) * 0.012 }}
                // Only a real move counts: the slabs also move under a pointer that is resting.
                onPointerMove={(e) => (e.movementX || e.movementY) && e.pointerType === "mouse" && !e.buttons && setActive(i)}
                onClick={() => {
                  if (dragged.current) return
                  if (on) links.current[i]?.click()
                  else setActive(i)
                }}
                className="absolute inset-0 transform-3d"
              >
                {LAYERS.map((z) => <span key={z} style={{ transform: `translateZ(${z - THICK}px)`, background: `linear-gradient(45deg,${tone.from},${tone.to})` }} className="absolute inset-0 rounded-[calc(var(--radius)*7)]" />)}
                <div className={`absolute inset-0 cursor-pointer overflow-hidden rounded-[calc(var(--radius)*7)] ${tone.face}`}>{typeof slab.face === "function" ? slab.face(on && !solid) : slab.face}</div>
              </motion.div>
            )
          })}
        </motion.div>
      </motion.div>
      </div>
      <ul aria-label={label} style={{ top: 270 * size }} className="pointer-events-none absolute inset-x-0 @max-[600px]:static @max-[600px]:mt-4 @max-[600px]:grid @max-[600px]:grid-cols-2 @max-[600px]:gap-x-4">
        {slabs.map((slab, i) => (
          <motion.li key={slab.id} initial={false} animate={{ y: -(height(i) - middle) * RISE * size - 22, opacity: solid ? 0 : 1 }} transition={spring} className={`pointer-events-auto absolute ${i % 2 ? "left-0" : "right-0"} @max-[600px]:static @max-[600px]:transform-none!`}>
            <Anchor
              ref={(el: HTMLElement | null) => void (links.current[i] = el)}
              href={slab.href}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className={`group flex min-h-11 items-center gap-3 rounded-sm whitespace-nowrap ${i % 2 ? "@min-[600px]:flex-row-reverse" : ""} @max-[600px]:justify-center`}
            >
              <span aria-hidden className={`h-px bg-foreground transition-[width,opacity] duration-300 @max-[600px]:hidden ${active === i ? "w-16 opacity-100" : "w-8 opacity-35"}`} />
              <span className={`text-[22px] leading-6 font-semibold tracking-tight transition-opacity duration-200 @max-[600px]:text-lg ${active === i ? "" : "opacity-65 group-hover:opacity-100"}`}>{slab.label}</span>
              {slab.note ? <span className="text-[15px] text-muted-foreground tabular-nums">{slab.note}</span> : null}
            </Anchor>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}
