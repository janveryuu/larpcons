"use client"

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"

const [W, H, STUB] = [330, 156, 92]
const HOLE = 8
const clamp = (v: number): number => Math.min(1, Math.max(0, v))
/** Half circles along one edge, plus a bigger bite at both ends, so two halves fit together. */
const perforated = (side: "left" | "right"): CSSProperties => {
  const x = side === "left" ? "0%" : "100%"
  return {
    maskImage: `radial-gradient(circle 2.4px at ${x} 50%, #0000 90%, #000), radial-gradient(circle 10px at ${x} 0%, #0000 96%, #000), radial-gradient(circle 10px at ${x} 100%, #0000 96%, #000)`,
    maskSize: `100% ${HOLE}px, 100% 100%, 100% 100%`,
    maskComposite: "intersect",
  }
}

type TearTicketProps = {
  children: ReactNode
  /** What the stub shows */
  stub: ReactNode
  onTear?: () => void
  /** Pixels to pull until it comes off */
  distance?: number
  label?: string
  tornLabel?: string
  resetLabel?: string
  className?: string
}

/** Pull the stub and the paper gives way hole by hole. Let go halfway and it stays half torn. */
export function TearTicket({ children, stub, onTear, distance = 150, label = "Tear off the stub", tornLabel = "Enjoy the show", resetLabel = "New ticket", className = "" }: TearTicketProps) {
  const still = useReducedMotion()
  const [torn, setTorn] = useState(false)
  const [round, setRound] = useState(0)
  const rip = useMotionValue(0) // How many of the holes have given way, 0 to 1. Never goes back.
  const lift = useMotionValue(0) // How hard the paper is held open right now
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const turn = useMotionValue(0)
  const fade = useMotionValue(1)
  const start = useRef<{ x: number; y: number; from: number; free: boolean } | null>(null)

  // The stub turns around the last hole that still holds.
  const origin = useTransform(rip, (v) => `0px ${v * H}px`)
  const rotate = useTransform(() => turn.get() + rip.get() * 5 + lift.get() * (5 + rip.get() * 11))
  const curl = useTransform(() => clamp(rip.get() * 0.25 + lift.get() * 0.75))
  const main = useTransform(lift, (v) => v * -1.6)

  const finish = async (vx = 0): Promise<void> => {
    setTorn(true)
    onTear?.()
    if (still) return fade.set(0)
    void animate(turn, turn.get() + 38, { duration: 0.75, ease: "easeIn" })
    void animate(x, x.get() + 46 + vx * 0.12, { duration: 0.75, ease: "easeOut" })
    void animate(y, [y.get(), y.get() - 14, y.get() + 210], { duration: 0.75, times: [0, 0.22, 1], ease: ["easeOut", "easeIn"] })
    await animate(fade, 0, { duration: 0.3, delay: 0.45 })
  }
  const pull = (amount: number): void => {
    const next = clamp(amount)
    if (next > rip.get()) rip.set(next)
    lift.set(clamp(amount - rip.get() * 0.35 + 0.15))
  }
  const down = (e: PointerEvent<HTMLElement>): void => {
    if (torn) return
    e.currentTarget.setPointerCapture(e.pointerId)
    start.current = { x: e.clientX, y: e.clientY, from: rip.get(), free: false }
  }
  const move = (e: PointerEvent): void => {
    const s = start.current
    if (!s) return
    const [dx, dy] = [e.clientX - s.x, e.clientY - s.y]
    if (!s.free) {
      pull(s.from * 0.7 + Math.max(0, dx * 0.95 + Math.abs(dy) * 0.35) / distance)
      if (rip.get() < 1) return
      s.free = true
      Object.assign(s, { x: e.clientX, y: e.clientY })
      return
    }
    // It has come off, so it goes wherever the finger goes.
    x.set(dx + 6)
    y.set(dy)
  }
  const up = (): void => {
    const s = start.current
    if (!s) return
    start.current = null
    if (s.free) void finish(x.getVelocity())
    else animate(lift, 0, still ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 14 })
  }
  const auto = async (): Promise<void> => {
    if (torn) return
    if (!still) {
      void animate(lift, 0.8, { duration: 0.6 })
      await animate(rip, 1, { duration: 0.7, ease: [0.5, 0, 0.8, 0.6] })
    }
    void finish()
  }
  const reset = (): void => {
    for (const v of [rip, lift, x, y, turn]) v.set(0)
    fade.set(1)
    setTorn(false)
    setRound((n) => n + 1)
  }

  return (
    <div className={`relative ${className}`} style={{ width: W, height: H }}>
      <motion.div key={round} initial={round && !still ? { y: -26, opacity: 0 } : false} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 22 }} className="absolute inset-0">
        <motion.div style={{ rotate: main, width: W - STUB, transformOrigin: "50% 50%", filter: "drop-shadow(0 12px 14px #0006)" }} className="absolute inset-y-0 left-0">
          <div className="absolute inset-0 overflow-hidden rounded-l-[calc(4px+var(--radius)*0.9)]" style={perforated("right")}>{children}</div>
        </motion.div>
        <motion.div style={{ x, y, rotate, opacity: fade, transformOrigin: origin, width: STUB, filter: "drop-shadow(0 12px 14px #0006)" }} className={`absolute inset-y-0 right-0 ${torn ? "pointer-events-none" : ""}`}>
          <div
            role="button"
            tabIndex={torn ? -1 : 0}
            aria-hidden={torn}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onKeyDown={(e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); void auto() } }}
            className="absolute inset-0 cursor-grab touch-none overflow-hidden rounded-r-[calc(4px+var(--radius)*0.9)] outline-offset-[-6px] select-none active:cursor-grabbing"
            style={perforated("left")}
          >
            <span className="sr-only">{label} </span>
            {stub}
            {/* Paper that is being bent catches light along the fold */}
            <motion.span aria-hidden style={{ opacity: curl }} className="absolute inset-0 bg-[linear-gradient(98deg,#0006,#0000_18%,#ffffff70_38%,#0000_58%,#0003)]" />
          </div>
        </motion.div>
      </motion.div>
      {torn ? (
        <motion.div initial={still ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35, duration: 0.3 }} className="absolute inset-y-0 right-0 grid place-content-center justify-items-center gap-3 text-center" style={{ width: STUB - 6 }}>
          <span className="text-[14px] leading-tight font-medium">{tornLabel}</span>
          <button type="button" onClick={reset} className="min-h-11 rounded-lg border bg-card px-2.5 text-[13px] leading-tight font-medium transition-[scale] duration-150 active:scale-95">{resetLabel}</button>
        </motion.div>
      ) : null}
      <span role="status" className="sr-only">{torn ? tornLabel : ""}</span>
    </div>
  )
}
