"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import { motion, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from "motion/react"

const [W, H, MID, STEP, GAPE] = [320, 224, 100, 6.4, 62]

/** How far apart the two sides are at x, with the slider at s */
const open = (x: number, s: number): number => (x <= 0 || x >= s ? 0 : GAPE * (s / W) ** 0.8 * Math.sin((Math.PI * x) / s) ** 0.75)

function draw(s: number): Record<"top" | "bottom" | "upper" | "lower" | "seamTop" | "seamBottom", string> {
  const up: string[] = [], down: string[] = []
  for (let x = 0; x <= W; x += 4) {
    const gap = open(x, s)
    up.push(`${x} ${(MID - gap).toFixed(1)}`)
    down.push(`${x} ${(MID + gap * 1.12).toFixed(1)}`)
  }
  let upper = "", lower = ""
  for (let i = 0; i * STEP < W; i++) {
    const x = 3 + i * STEP, loose = x < s, gap = open(x, s)
    const lean = ((open(x + 1, s) - open(x - 1, s)) / 2) * 5
    // Closed, the teeth sit in each other's gaps. Open, they stand on their own edge.
    if (i % 2) upper += `M${(x - lean).toFixed(1)} ${(MID - gap - 3).toFixed(1)}L${(x + lean * 0.4).toFixed(1)} ${(MID - gap + (loose ? 4.5 : 3)).toFixed(1)}`
    else lower += `M${(x - lean).toFixed(1)} ${(MID + gap * 1.12 + 3).toFixed(1)}L${(x + lean * 0.4).toFixed(1)} ${(MID + gap * 1.12 - (loose ? 4.5 : 3)).toFixed(1)}`
  }
  return {
    top: `M0 0H${W}V${MID}L${[...up].reverse().join("L")}Z`,
    bottom: `M0 ${H}H${W}V${MID}L${[...down].reverse().join("L")}Z`,
    upper, lower, seamTop: `M${up.join("L")}`, seamBottom: `M${down.join("L")}`,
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
  /** Colour of the cloth. The weave and the light are drawn over it */
  cloth?: string
  thread?: string
  /** Any CSS background for the inside */
  lining?: string
  className?: string
}

/** A denim pouch. Drag the zip to see inside. A range input underneath keeps it usable from the keyboard. */
export function Zipper({ children, label, value, defaultValue = 0, onValueChange, cloth = "#35588f", thread = "#f0a03c", lining = "radial-gradient(120% 90% at 40% 30%,#ffd98a,#f08a24)", className = "" }: ZipperProps) {
  const id = useId()
  const [own, setOwn] = useState(defaultValue)
  const now = value ?? own
  const still = useReducedMotion()
  const at = useSpring(now, { stiffness: 520, damping: 40 })
  const svg = useRef<SVGSVGElement>(null)
  const s = useTransform(at, (v) => 15 + v * (W - 34))
  const speed = useSpring(0, { stiffness: 180, damping: 9 })
  const [first] = useState(() => draw(15 + now * (W - 34)))

  useEffect(() => {
    if (still) at.jump(now)
    else at.set(now)
  }, [at, now, still])
  useMotionValueEvent(s, "change", (v) => {
    if (!still) speed.set(Math.max(-62, Math.min(62, s.getVelocity() * 0.11)))
    for (const [name, d] of Object.entries(draw(v))) svg.current?.querySelectorAll(`[data-p="${name}"]`).forEach((el) => el.setAttribute("d", d))
  })
  useMotionValueEvent(at, "animationComplete", () => speed.set(0))

  const url = (name: string): string => `url(#${id}${name})`
  return (
    <div className={`relative [filter:drop-shadow(0_22px_18px_#0007)] ${className}`} style={{ width: W, height: H }}>
      <div className="absolute inset-0 overflow-hidden rounded-[26px]" style={{ background: lining }}>
        <div inert={now < 0.6} style={{ top: MID - 50 }} className="absolute inset-x-10 grid h-[108px] place-items-center">{children}</div>
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 size-full" aria-hidden>
          <defs>
            {/* Twill: every thread passes over two and under one, which is what draws the slanted lines */}
            <pattern id={`${id}weave`} width="3.200" height="3.200" patternUnits="userSpaceOnUse" patternTransform="rotate(-58)"><path d="M0 .8h3.200" stroke="#fff" strokeOpacity=".2" strokeWidth=".9" /><path d="M0 2.300h3.200" stroke="#00061a" strokeOpacity=".32" strokeWidth="1" /></pattern>
            <pattern id={`${id}tape`} width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 0h1.500v1.500H0zM1.500 1.500H3V3H1.500z" fill="#fff" fillOpacity=".12" /></pattern>
            <filter id={`${id}worn`} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".018 .05" numOctaves="3" seed="8" /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.500 0 0 0 -.62" /></filter>
            <linearGradient id={`${id}light`} x2="0" y2="1"><stop stopColor="#fff" stopOpacity=".26" /><stop offset=".3" stopColor="#fff" stopOpacity="0" /><stop offset=".7" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".38" /></linearGradient>
            <filter id={`${id}soft`} x="-5%" y="-60%" width="110%" height="220%"><feGaussianBlur stdDeviation="6" /></filter>
            <linearGradient id={`${id}brass`} x2="0" y2="1"><stop stopColor="#fff3c4" /><stop offset=".45" stopColor="#dba63a" /><stop offset="1" stopColor="#80530f" /></linearGradient>
            <clipPath id={`${id}cloth`}><path data-p="top" d={first.top} /><path data-p="bottom" d={first.bottom} /></clipPath>
          </defs>
          {/* The cloth throws a shadow on what is inside */}
          <g fill="none" stroke="#1d0d00" strokeOpacity=".6" strokeWidth="16" filter={url("soft")}><path data-p="seamTop" d={first.seamTop} transform="translate(0 5)" /><path data-p="seamBottom" d={first.seamBottom} /></g>
          <g clipPath={url("cloth")}>
            <rect width={W} height={H} fill={cloth} /><rect width={W} height={H} filter={url("worn")} opacity=".34" /><rect width={W} height={H} fill={url("weave")} /><rect width={W} height={H} fill={url("light")} />
            <g fill="none">
              <g stroke="#000a1f" strokeOpacity=".55" strokeWidth="26" filter={url("soft")}><path data-p="seamTop" d={first.seamTop} transform="translate(0 -4)" /><path data-p="seamBottom" d={first.seamBottom} transform="translate(0 4)" /></g>
              {(["seamTop", "seamBottom"] as const).map((k) => (
                <g key={k}>
                  <path data-p={k} d={first[k]} transform={`translate(0 ${k === "seamTop" ? -13.5 : 13.5})`} stroke="#fff" strokeOpacity=".3" strokeWidth="1.200" />
                  <path data-p={k} d={first[k]} stroke="#141c30" strokeWidth="25" /><path data-p={k} d={first[k]} stroke={url("tape")} strokeWidth="25" />
                  {[17.5, 23.5].map((o) => <g key={o} strokeDasharray="6 3.200" strokeLinecap="round"><path data-p={k} d={first[k]} transform={`translate(0 ${(k === "seamTop" ? -o : o) + 0.9})`} stroke="#000" strokeOpacity=".5" strokeWidth="2" /><path data-p={k} d={first[k]} transform={`translate(0 ${k === "seamTop" ? -o : o})`} stroke={thread} strokeWidth="1.700" /></g>)}
                </g>
              ))}
            </g>
          </g>
          <g fill="none" strokeLinecap="round">
            {([["#3f2704", 5, 0.6], ["#d49c33", 3.8, 0], ["#ffefb8", 1.3, -0.7]] as const).map(([c, w, y]) => <g key={c} stroke={c} strokeWidth={w} transform={`translate(${y / 2} ${y})`}><path data-p="upper" d={first.upper} /><path data-p="lower" d={first.lower} /></g>)}
          </g>
          <rect x=".700" y=".700" width={W - 1.4} height={H - 1.4} rx="25.300" fill="none" stroke="#fff" strokeOpacity=".22" />
          <rect x="7" y="7" width={W - 14} height={H - 14} rx="19" fill="none" stroke={thread} strokeWidth="1.700" strokeDasharray="6 3.200" strokeLinecap="round" clipPath={url("cloth")} />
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
        className="peer absolute inset-x-0 z-2 h-[72px] w-full cursor-grab touch-pan-y appearance-none opacity-0 active:cursor-grabbing"
      />
      <motion.div aria-hidden style={{ x: s, top: MID }} className="pointer-events-none absolute left-0 z-1 size-0 rounded-md outline-offset-[20px] outline-ring peer-focus-visible:outline-2">
        <svg viewBox="-20 -20 40 40" className="absolute -top-5 -left-5 size-10 overflow-visible [filter:drop-shadow(0_3px_3px_#000a)]"><path d="M-15-11Q-15-14-12-14L10-10.500Q14-10 14-6V6q0 4-4 4.500L-12 14q-3 0-3-3l4-11z" fill={url("brass")} stroke="#5e3c0a" strokeWidth=".8" /><path d="M-12.500-12.400 10-9" stroke="#fffbe6" strokeWidth="1.300" strokeLinecap="round" /><rect x="-6" y="-4" width="13" height="8" rx="3" fill="#6b440c" /></svg>
        <motion.svg style={{ rotate: speed, originX: "50%", originY: "6px" }} viewBox="-10 -6 20 66" className="absolute -top-1.5 -left-2.5 h-[66px] w-5 overflow-visible [filter:drop-shadow(0_5px_4px_#0009)]">
          <path fillRule="evenodd" d="M-5-2a5 5 0 0 1 10 0L8.500 50a8.500 7.500 0 0 1-17 0zM-2.500 0v7a2.500 2.500 0 0 0 5 0V0a2.500 2.500 0 0 0-5 0M-3.500 46a3.500 3.500 0 1 0 7 0 3.500 3.500 0 1 0-7 0" fill={url("brass")} stroke="#5e3c0a" strokeWidth=".8" /><path d="M-3.800 0-7 48" stroke="#fffbe6" strokeOpacity=".9" strokeWidth="1.100" strokeLinecap="round" /><path d="M-3 16h6M-3.300 20.500h6.600M-3.600 25h7.200" stroke="#7a500f" strokeWidth="1.200" strokeLinecap="round" />
        </motion.svg>
      </motion.div>
    </div>
  )
}
