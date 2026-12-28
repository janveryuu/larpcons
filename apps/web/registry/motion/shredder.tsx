"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react"

const W = 120
const H = 132
const STRIPS = 12
const CUT = W / STRIPS
// Fixed scatter, so server and browser agree.
const scatter = (i: number): number => ((i * 7) % 11) / 5 - 1

function Strip({ i, feed, fall, children }: { i: number; feed: MotionValue<number>; fall: MotionValue<number>; children: ReactNode }) {
  const own = useTransform(fall, (f) => Math.min(1, Math.max(0, f * 1.5 - ((i * 5) % 12) / 24)))
  const y = useTransform(() => (feed.get() - 1) * H + own.get() ** 2 * 170)
  const x = useTransform(() => (i - (STRIPS - 1) / 2) * 1.7 * feed.get() + scatter(i) * 16 * own.get())
  const rotate = useTransform(() => scatter(i) * (2.4 * feed.get() + 34 * own.get()))
  return (
    <motion.div style={{ x, y, rotate, left: i * CUT, width: CUT, height: H, originY: 0 }} className="absolute top-0 overflow-hidden bg-[color-mix(in_srgb,var(--card)_94%,var(--foreground))] shadow-[inset_0_0_0_0.5px_var(--border)]">
      <div style={{ width: W, height: H, marginLeft: -i * CUT }}>{children}</div>
    </motion.div>
  )
}

type ShredderProps = {
  /** What is being deleted, read by screen readers */
  name: string
  /** Runs when the time to undo is over, not before */
  onDelete: () => void
  /** Milliseconds to change your mind. Default 5000. */
  undoFor?: number
  /** What the page shows, 120 by 132 pixels */
  children?: ReactNode
  className?: string
}

/** Deletes in a way nobody misreads, and rebuilds the page if you undo. */
export function Shredder({ name, onDelete, undoFor = 5000, children, className = "" }: ShredderProps) {
  const [phase, setPhase] = useState<"page" | "running" | "shredded" | "back" | "deleted">("page")
  const still = useReducedMotion()
  const feed = useMotionValue(0)
  const fall = useMotionValue(0)
  const left = useMotionValue(1)
  const y = useTransform(feed, (f) => 12 + f * (H + 4))
  const turn = useRef(0)
  useEffect(() => () => void turn.current++, [])

  const shred = async (): Promise<void> => {
    const mine = ++turn.current
    setPhase("running")
    left.set(1)
    await animate(feed, 1, { duration: still ? 0 : 1.15 * (1 - feed.get()), ease: "linear" })
    if (turn.current !== mine) return
    setPhase("shredded")
    void animate(fall, 1, { duration: still ? 0 : 0.95, ease: "linear" })
    // The countdown is information, so it runs even with less motion.
    await animate(left, 0, { duration: undoFor / 1000, ease: "linear", type: "tween" })
    if (turn.current !== mine) return
    setPhase("deleted")
    onDelete()
  }
  const undo = async (): Promise<void> => {
    const mine = ++turn.current
    left.stop()
    setPhase("back")
    await animate(fall, 0, { duration: still ? 0 : 0.5 * fall.get(), ease: [0.3, 0, 0.3, 1] })
    if (turn.current !== mine) return
    await animate(feed, 0, { duration: still ? 0 : 0.7, ease: [0.3, 0, 0.2, 1] })
    if (turn.current === mine) setPhase("page")
  }

  const running = phase === "running"
  const label = { page: "Shred", running: "Shredding", shredded: "Undo", back: "Putting it back", deleted: "Deleted" }[phase]
  return (
    <div className={`relative h-[316px] w-[240px] ${className}`}>
      <div className="absolute inset-x-0 top-0 h-[136px] overflow-hidden">
        <motion.div style={{ y, width: W, height: H }} className="absolute left-[60px] overflow-hidden rounded-t-md bg-[color-mix(in_srgb,var(--card)_94%,var(--foreground))] shadow-[inset_0_0_0_1px_var(--border)]">{children}</motion.div>
      </div>
      <motion.div
        animate={running && !still ? { x: [0, -0.8, 0.8, -0.5, 0.6, 0], y: [0, 0.6, -0.4, 0.5, 0, 0] } : { x: 0, y: 0 }}
        transition={running ? { duration: 0.16, repeat: Infinity, ease: "linear" } : { duration: 0.1 }}
        className="absolute inset-x-0 top-[136px] z-1"
      >
        <button
          type="button"
          disabled={phase === "back" || phase === "deleted"}
          aria-label={phase === "page" ? `Shred ${name}` : undefined}
          onClick={() => (phase === "page" ? shred() : undo())}
          className="relative h-[68px] w-full overflow-hidden rounded-lg bg-primary text-[15px] font-medium text-primary-foreground outline-offset-4 transition-[scale] duration-150 active:scale-[0.985]"
        >
          <span aria-hidden className="absolute inset-x-11 top-2 h-[3px] rounded-full bg-primary-foreground/25" />
          <span aria-live="polite" className="relative top-1">{label}</span>
          <motion.span aria-hidden style={{ scaleX: left, opacity: phase === "shredded" ? 1 : 0 }} className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-primary-foreground" />
        </button>
      </motion.div>
      <div aria-hidden className="absolute inset-x-0 top-[202px] h-[114px] overflow-hidden mask-[linear-gradient(#000_70%,transparent)]">
        <div className="absolute left-[60px]">
          {Array.from({ length: STRIPS }, (_, i) => <Strip key={i} i={i} feed={feed} fall={fall}>{children}</Strip>)}
        </div>
      </div>
    </div>
  )
}
