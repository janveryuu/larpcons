"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"

const W = 320
const H = 252
const OUT = { x: 86, y: 74 }
const FLOOR = { x: 190, y: 224 }
const REACH = 40

type PatchCableProps = {
  /** Where the cable starts */
  source: ReactNode
  /** Up to three places to connect */
  sockets: { id: string; label: string; icon?: ReactNode }[]
  value: string | null
  onValueChange: (value: string | null) => void
  /** Names the group for screen readers */
  label: string
  className?: string
}

/** Connect two things with a cable. Drag the plug, or press a socket. */
export function PatchCable({ source, sockets, value, onValueChange, label, className = "" }: PatchCableProps) {
  const still = useReducedMotion()
  const gap = H / sockets.length
  const hole = (id: string): { x: number; y: number } => ({ x: 218, y: gap * (sockets.findIndex((s) => s.id === id) + 0.5) })
  const home = value ? hole(value) : FLOOR
  const x = useMotionValue(home.x)
  const y = useMotionValue(home.y)
  const lean = useMotionValue(value ? 0 : 8)
  // The belly of the cable lags behind the plug and swings a little.
  const lagX = useSpring(x, { stiffness: 110, damping: 9 })
  const lagY = useSpring(y, { stiffness: 110, damping: 9 })
  const [near, setNear] = useState<string | null>(null)
  const [held, setHeld] = useState(false)
  const [first] = useState(value)
  const [changed, setChanged] = useState(false)
  if (!changed && value !== first) setChanged(true)
  const cable = useTransform(() => {
    const [px, py] = [x.get(), y.get()]
    const tilt = (lean.get() * Math.PI) / 180
    const tx = px - 44 * Math.cos(tilt)
    const ty = py - 44 * Math.sin(tilt)
    const mx = Math.max(OUT.x + 8, Math.min((OUT.x + lagX.get()) / 2, tx - 40))
    const slack = Math.max(12, 150 - Math.hypot(tx - OUT.x, ty - OUT.y) * 0.5)
    const low = Math.min(H + 26, (OUT.y + lagY.get()) / 2 + slack)
    return `M${OUT.x} ${OUT.y}C${OUT.x + 28} ${OUT.y} ${mx - 22} ${low} ${mx} ${low}S${tx - 26 * Math.cos(tilt)} ${ty - 26 * Math.sin(tilt)} ${tx} ${ty}`
  })

  useEffect(() => {
    if (held) return
    const spring = still ? { duration: 0 } : ({ type: "spring", stiffness: 380, damping: 27 } as const)
    if (value && !still && Math.abs(y.get() - home.y) > 2) {
      // Lines up in front of the socket first, then goes in.
      const lineUp = [animate(x, home.x - 26, spring), animate(y, home.y, spring), animate(lean, 0, spring)]
      const plugIn = setTimeout(() => animate(x, home.x, { type: "spring", stiffness: 900, damping: 34 }), 240)
      return () => {
        clearTimeout(plugIn)
        lineUp.forEach((a) => a.stop())
      }
    }
    const moves = [animate(x, home.x, spring), animate(y, home.y, spring), animate(lean, value ? 0 : 8, spring)]
    return () => moves.forEach((a) => a.stop())
  }, [value, home.x, home.y, held, still, x, y, lean])

  const from = useRef({ x: 0, y: 0 })
  const drop = (): void => {
    setHeld(false)
    if (near !== value) onValueChange(near)
    setNear(null)
  }

  return (
    <div role="group" aria-label={label} style={{ width: W, height: H }} className={`relative select-none ${className}`}>
      <div style={{ top: OUT.y - 42 }} className="absolute left-0 grid h-[84px] w-[82px] place-items-center rounded-lg bg-primary text-center text-[15px] leading-5 font-semibold text-primary-foreground">{source}</div>
      {sockets.map((socket, i) => {
        const on = socket.id === value
        return (
          <button
            key={socket.id}
            type="button"
            aria-pressed={on}
            onClick={() => onValueChange(on ? null : socket.id)}
            style={{ top: gap * i + gap / 2 - 33 }}
            className={`absolute right-0 flex h-[66px] w-[104px] flex-col items-center justify-center gap-1 rounded-lg border bg-card pl-3 text-[13px] leading-4 font-medium transition-[border-color,background-color,scale] duration-150 active:scale-[0.97] ${near === socket.id ? "border-foreground bg-accent" : on ? "border-foreground" : "border-border"}`}
          >
            {socket.icon}
            {socket.label}
            <span aria-hidden className="absolute top-1/2 -left-[5px] h-[30px] w-2.5 -translate-y-1/2 rounded-[3px] bg-foreground" />
            <span aria-hidden className={`absolute top-2 right-2 size-[7px] rounded-full transition-colors duration-200 ${on ? "bg-foreground delay-300" : "border border-input"}`} />
            {on && changed && !still ? <motion.span key="pulse" aria-hidden initial={{ scale: 1, opacity: 0.7 }} animate={{ scale: 4.5, opacity: 0 }} transition={{ duration: 0.7, delay: 0.34, ease: "easeOut" }} className="absolute top-2 right-2 size-[7px] rounded-full border border-foreground" /> : null}
          </button>
        )
      })}
      <svg viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden>
        <motion.path d={cable} className="fill-none stroke-background" strokeWidth="9" />
        <motion.path d={cable} className="fill-none stroke-foreground" strokeWidth="5" strokeLinecap="round" />
        <rect x={OUT.x - 6} y={OUT.y - 8} width="13" height="16" rx="3" className="fill-foreground" />
      </svg>
      {/* The sockets do the same job from the keyboard, so the plug stays out of the tab order. */}
      <motion.div
        aria-hidden
        style={{ x, y, rotate: lean, originX: 1 }}
        onPanStart={() => {
          from.current = { x: x.get(), y: y.get() }
          setHeld(true)
        }}
        onPan={(_, info) => {
          const nx = Math.max(60, Math.min(W - 60, from.current.x + info.offset.x))
          const ny = Math.max(0, Math.min(H, from.current.y + info.offset.y))
          x.jump(nx)
          y.jump(ny)
          lean.set(lean.get() * 0.8 + Math.max(-28, Math.min(28, info.velocity.y * 0.03)) * 0.2)
          setNear(sockets.find((s) => Math.hypot(hole(s.id).x - nx, hole(s.id).y - ny) < REACH)?.id ?? null)
        }}
        onPanEnd={drop}
        className="absolute -top-[22px] -left-[60px] z-1 h-11 w-[72px] cursor-grab touch-none active:cursor-grabbing"
      >
        <span className="absolute top-[11px] left-4 h-[22px] w-[34px] rounded-[calc(var(--radius)*0.5)] bg-foreground" />
        <span className="absolute top-[15px] left-[22px] h-3.5 w-[2px] bg-background/40 shadow-[5px_0_0_color-mix(in_srgb,var(--background)_40%,transparent),10px_0_0_color-mix(in_srgb,var(--background)_40%,transparent)]" />
        <span className="absolute top-[18px] left-[50px] h-2 w-3 rounded-r-[2px] bg-muted-foreground" />
      </motion.div>
    </div>
  )
}
