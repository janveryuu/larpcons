"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { motion, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from "motion/react"

const W = 320
const H = 212
const MID = 96
const STEP = 6.4
const GAPE = 58

/** How far apart the two sides are at x, with the slider at s */
const open = (x: number, s: number): number => (x <= 0 || x >= s ? 0 : GAPE * (s / W) ** 0.8 * Math.sin((Math.PI * x) / s) ** 0.75)

function draw(s: number): { top: string; bottom: string; upper: string; lower: string; seamTop: string; seamBottom: string } {
  const up: string[] = []
  const down: string[] = []
  for (let x = 0; x <= W; x += 4) {
    const gap = open(x, s)
    up.push(`${x} ${(MID - gap).toFixed(1)}`)
    down.push(`${x} ${(MID + gap * 1.12).toFixed(1)}`)
  }
  let upper = ""
  let lower = ""
  for (let i = 0; i * STEP < W - 8; i++) {
    const x = 5 + i * STEP
    const loose = x < s
    const lean = ((open(x + 1, s) - open(x - 1, s)) / 2) * 5
    const gap = open(x, s)
    // Closed, the teeth sit in each other's gaps. Open, they stand on their own edge.
    if (i % 2) upper += `M${(x - lean).toFixed(1)} ${(MID - gap - 3).toFixed(1)}L${(x + lean * 0.4).toFixed(1)} ${(MID - gap + (loose ? 4.5 : 3)).toFixed(1)}`
    else lower += `M${(x - lean).toFixed(1)} ${(MID + gap * 1.12 + 3).toFixed(1)}L${(x + lean * 0.4).toFixed(1)} ${(MID + gap * 1.12 - (loose ? 4.5 : 3)).toFixed(1)}`
  }
  return {
    top: `M0 0H${W}V${MID}L${[...up].reverse().join("L")}Z`,
    bottom: `M0 ${H}H${W}V${MID}L${[...down].reverse().join("L")}Z`,
    upper,
    lower,
    seamTop: `M${up.join("L")}`,
    seamBottom: `M${down.join("L")}`,
  }
}

type ZipperProps = {
  /** What is inside */
  children: ReactNode
  /** Name of the slider, for screen readers */
  label: string
  /** 0 closed, 1 open */
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  className?: string
}

/** Drag the zip to see inside. A range input underneath keeps it usable from the keyboard. */
export function Zipper({ children, label, value, defaultValue = 0, onValueChange, className = "" }: ZipperProps) {
  const [own, setOwn] = useState(defaultValue)
  const now = value ?? own
  const still = useReducedMotion()
  const at = useSpring(now, { stiffness: 520, damping: 40 })
  const svg = useRef<SVGSVGElement>(null)
  const s = useTransform(at, (v) => 12 + v * (W - 26))
  const speed = useSpring(0, { stiffness: 180, damping: 11 })
  const [first] = useState(() => draw(12 + now * (W - 26)))

  useEffect(() => {
    if (still) at.jump(now)
    else at.set(now)
  }, [at, now, still])
  useMotionValueEvent(s, "change", (v) => {
    if (!still) speed.set(Math.max(-62, Math.min(62, s.getVelocity() * 0.09)))
    const next = draw(v)
    for (const [name, d] of Object.entries(next)) svg.current?.querySelectorAll(`[data-p="${name}"]`).forEach((el) => el.setAttribute("d", d))
  })
  useMotionValueEvent(at, "animationComplete", () => speed.set(0))

  return (
    <div className={`relative ${className}`} style={{ width: W, height: H }}>
      <div className="absolute inset-0 overflow-hidden rounded-2xl bg-[color-mix(in_srgb,var(--secondary)_80%,var(--foreground))]">
        <div inert={now < 0.6} style={{ top: MID - 48 }} className="absolute inset-x-10 grid h-[104px] place-items-center">{children}</div>
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 size-full" aria-hidden>
          <path data-p="top" d={first.top} className="fill-primary" />
          <path data-p="bottom" d={first.bottom} className="fill-primary" />
          <g className="fill-none stroke-primary-foreground/35" strokeDasharray="5 4">
            <path data-p="seamTop" d={first.seamTop} transform="translate(0 -13)" />
            <path data-p="seamBottom" d={first.seamBottom} transform="translate(0 13)" />
          </g>
          <g className="fill-none stroke-[color-mix(in_srgb,var(--primary-foreground)_78%,var(--primary))]" strokeWidth="3.6" strokeLinecap="round">
            <path data-p="upper" d={first.upper} />
            <path data-p="lower" d={first.lower} />
          </g>
        </svg>
      </div>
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
        style={{ top: MID - 28 }}
        className="peer absolute inset-x-0 z-2 h-16 w-full cursor-grab touch-pan-y appearance-none opacity-0 active:cursor-grabbing"
      />
      <motion.div aria-hidden style={{ x: s, top: MID - 13 }} className="pointer-events-none absolute left-0 z-1 rounded-md outline-offset-4 outline-ring peer-focus-visible:outline-2">
        <div className="absolute -left-[13px] h-[26px] w-[26px] rounded-[calc(var(--radius)*0.5)] bg-primary-foreground shadow-[0_0_0_2px_var(--primary)]" />
        <motion.div style={{ rotate: speed, originY: 0 }} className="absolute top-2 -left-[7px] h-12 w-3.5 rounded-[calc(var(--radius)*0.5)] border-[3.5px] border-primary-foreground bg-primary shadow-[0_0_0_2px_var(--primary)]" />
      </motion.div>
    </div>
  )
}
