"use client"

import { useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react"

const W = 120
const H = 132
const STRIPS = 12
const CUT = W / STRIPS
// Fixed scatter, so server and browser agree.
const scatter = (i: number): number => ((i * 7) % 11) / 5 - 1

function Strip({ i, feed, fall, children }: { i: number; feed: MotionValue<number>; fall: MotionValue<number>; children: ReactNode }) {
  const own = useTransform(fall, (f) => Math.min(1, Math.max(0, f * 1.5 - ((i * 5) % 12) / 24)))
  // They drop, tip over and end up as a heap at the bottom of the bin.
  const y = useTransform(() => (feed.get() - 1) * H + own.get() ** 2 * (72 + ((i * 5) % 4) * 7))
  const x = useTransform(() => (i - (STRIPS - 1) / 2) * 1.7 * feed.get() + (scatter(i) * 62 - (i - 5.5) * 7) * own.get())
  const rotate = useTransform(() => scatter(i) * 2.4 * feed.get() + (scatter(i * 3 + 1) > 0 ? 78 : -78) * (0.8 + scatter(i) * 0.25) * own.get() ** 1.5)
  const scaleY = useTransform(own, (o) => 1 - o * 0.42)
  return (
    <motion.div style={{ x, y, rotate, scaleY, left: i * CUT, width: CUT, height: H, originY: 0.3 }} className="absolute top-0 overflow-hidden bg-[#fdfbf5] shadow-[0_1px_2px_#0006,inset_0.500px_0_0_#0002]">
      <div style={{ width: W, height: H, marginLeft: -i * CUT }}>{children}</div>
      <span className="absolute inset-0 bg-[linear-gradient(90deg,#fff0,#0000001f)]" />
    </motion.div>
  )
}

export type ShredderHandle = { /** Presses the button: shreds, or undoes */ press: () => void }

type ShredderProps = {
  /** What is being deleted, read by screen readers */
  name: string
  /** Runs when the time to undo is over, not before */
  onDelete: () => void
  /** Milliseconds to change your mind. Default 5000. */
  undoFor?: number
  /** What the page shows, 120 by 132 pixels */
  children?: ReactNode
  ref?: Ref<ShredderHandle>
  className?: string
}

/** Deletes in a way nobody misreads, and rebuilds the page if you undo. */
export function Shredder({ name, onDelete, undoFor = 5000, children, ref, className = "" }: ShredderProps) {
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

  const press = (): void => {
    if (phase === "page") void shred()
    else if (phase !== "back" && phase !== "deleted") void undo()
  }
  useImperativeHandle(ref, () => ({ press }))

  const running = phase === "running"
  const label = { page: "Shred", running: "Shredding", shredded: "Undo", back: "Putting it back", deleted: "Deleted" }[phase]
  return (
    <div className={`relative h-[346px] w-[248px] text-[#1c1a16] ${className}`}>
      <div className="absolute inset-x-0 top-0 h-[138px] overflow-hidden">
        <motion.div style={{ y, width: W, height: H }} className="absolute left-16 overflow-hidden rounded-t-[4px] bg-[#fdfbf5] shadow-[0_0_0_1px_#0002,0_6px_14px_-4px_#0008]">{children}<span aria-hidden className="absolute inset-0 bg-[linear-gradient(105deg,#fff0_60%,#0000001a)]" /></motion.div>
      </div>
      {/* The bin is behind the machine, so strips come out from under it */}
      <div aria-hidden className="absolute inset-x-3 top-[196px] h-[150px] overflow-hidden rounded-b-[20px] bg-[linear-gradient(180deg,#7f8a9a40,#a9b6c71f)] shadow-[inset_0_0_0_1.500px_#ffffff3d,inset_0_-7px_12px_#ffffff24,0_22px_26px_-14px_#000a] dark:bg-[linear-gradient(180deg,#0006,#ffffff12)]">
        <div className="absolute left-[52px]">
          {Array.from({ length: STRIPS }, (_, i) => <Strip key={i} i={i} feed={feed} fall={fall}>{children}</Strip>)}
        </div>
        <span className="absolute inset-0 bg-[linear-gradient(180deg,#0008,#0000_22%),linear-gradient(100deg,#fff0_7%,#ffffff57_9%,#ffffff1f_17%,#fff0_19%,#fff0_84%,#ffffff33_88%,#fff0_92%)]" />
      </div>
      <motion.div
        animate={running && !still ? { x: [0, -0.8, 0.8, -0.5, 0.6, 0], y: [0, 0.6, -0.4, 0.5, 0, 0] } : { x: 0, y: 0 }}
        transition={running ? { duration: 0.16, repeat: Infinity, ease: "linear" } : { duration: 0.1 }}
        className="absolute inset-x-0 top-[128px] z-1"
      >
        <button
          type="button"
          disabled={phase === "back" || phase === "deleted"}
          aria-label={phase === "page" ? `Shred ${name}` : undefined}
          onClick={press}
          className="group relative block h-[84px] w-full rounded-[18px] bg-[linear-gradient(180deg,#5d626d,#3a3e46_16%,#24262c_70%,#15161a)] shadow-[inset_0_1.500px_0_#ffffff80,inset_0_-2px_3px_#000a,0_12px_16px_-7px_#000c] outline-offset-4"
        >
          <span aria-hidden className="absolute inset-x-[46px] top-[7px] h-[9px] rounded-full bg-[linear-gradient(180deg,#8d939e,#f2f4f7_50%,#7b818c)] p-[2.500px]"><span className="block h-full rounded-full bg-black shadow-[inset_0_1px_2px_#000]" /></span>
          <span aria-hidden className={`absolute top-[44px] left-5 size-2.5 rounded-full transition-[background-color,box-shadow] duration-200 ${running ? "bg-[#ffb52e] shadow-[0_0_9px_2px_#ffb52ea0]" : phase === "shredded" ? "bg-[#ff5a3c] shadow-[0_0_9px_2px_#ff5a3ca0]" : "bg-[#4be07f] shadow-[0_0_9px_2px_#4be07f90]"}`} />
          <span aria-hidden className="absolute top-[38px] right-4 grid gap-[4px]">{[0, 1, 2, 3].map((i) => <span key={i} className="h-[2px] w-6 rounded-full bg-black/60 shadow-[0_1px_0_#ffffff24]" />)}</span>
          <span className={`absolute top-[28px] left-1/2 grid h-11 min-w-[116px] -translate-x-1/2 place-items-center overflow-hidden rounded-[13px] px-4 text-[16px] font-semibold whitespace-nowrap text-white transition-[translate,filter] duration-100 [text-shadow:0_1px_1px_#0006] group-active:translate-y-[2px] group-active:brightness-90 ${phase === "page" ? "bg-[linear-gradient(180deg,#f0583a,#c62a10)] shadow-[inset_0_1px_0_#ffffff85,0_3px_0_#7c1807,0_6px_8px_-1px_#000a]" : "bg-[linear-gradient(180deg,#4a4f59,#2c2f36)] shadow-[inset_0_1px_0_#ffffff59,0_3px_0_#0f1013,0_6px_8px_-1px_#000a]"}`}>
            <span aria-live="polite">{label}</span>
            <motion.span aria-hidden style={{ scaleX: left, opacity: phase === "shredded" ? 1 : 0 }} className="absolute inset-x-0 bottom-0 h-[4px] origin-left bg-[#ffb52e]" />
          </span>
        </button>
      </motion.div>
    </div>
  )
}
