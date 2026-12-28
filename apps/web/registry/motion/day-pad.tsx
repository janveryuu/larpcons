"use client"

import { useState, type KeyboardEvent } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

const shift = (date: Date, days: number): Date => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
// A torn edge with uneven teeth, always the same so it never flickers.
const TORN = `polygon(${Array.from({ length: 27 }, (_, i) => `${((i / 26) * 100).toFixed(1)}% ${(i * 5) % 7}px`).join(",")},100% 100%,0 100%)`

type DayPadProps = {
  value: Date
  onValueChange: (value: Date) => void
  min?: Date
  max?: Date
  locale?: string
  className?: string
}

/** One day per page. Going forward tears the page off, going back puts it back. */
export function DayPad({ value, onValueChange, min, max, locale = "en", className = "" }: DayPadProps) {
  const still = useReducedMotion()
  const [way, setWay] = useState(1)
  const say = (options: Intl.DateTimeFormatOptions): string => new Intl.DateTimeFormat(locale, options).format(value)
  const canGo = (days: number): boolean => {
    const next = shift(value, days)
    return days < 0 ? !min || next >= shift(min, 0) : !max || next <= shift(max, 0)
  }
  const go = (days: number): void => {
    if (!canGo(days)) return
    setWay(days)
    onValueChange(shift(value, days))
  }
  const key = (e: KeyboardEvent): void => {
    const days = { ArrowRight: 1, ArrowDown: 7, ArrowLeft: -1, ArrowUp: -7 }[e.key]
    if (!days) return
    e.preventDefault()
    go(days)
  }
  const torn = still
    ? { opacity: 0 }
    : { y: [0, -6, 190], x: [0, 6, 54], rotate: [0, 3, 19], rotateX: [0, 26, 0], opacity: [1, 1, 1, 0] }

  return (
    <div role="group" aria-label="Day" onKeyDown={key} className={`w-[212px] ${className}`}>
      <div className="relative h-[236px] perspective-midrange">
        <div aria-hidden className="absolute inset-x-1 -bottom-1.5 h-10 rounded-b-md border border-border bg-card" />
        <div aria-hidden className="absolute inset-x-0.5 -bottom-[3px] h-10 rounded-b-md border border-border bg-card" />
        <AnimatePresence initial={false} custom={way}>
          <motion.div
            key={value.toDateString()}
            custom={way}
            variants={{
              // Forward: the old page leaves on top. Back: the returning page arrives on top.
              enter: (w: number) => (w > 0 || still ? { zIndex: 1, opacity: 1 } : { zIndex: 3, y: 150, x: 40, rotate: 14, opacity: 0 }),
              rest: { zIndex: 1, y: 0, x: 0, rotate: 0, opacity: 1, transition: still ? { duration: 0 } : { type: "spring", duration: 0.55, bounce: 0.1, zIndex: { delay: 0.5 } } },
              leave: (w: number) => (w > 0 ? { zIndex: 3, ...torn, transition: { duration: still ? 0 : 0.62, times: [0, 0.28, 1], ease: [[0.3, 0, 0.3, 1], [0.5, 0, 0.9, 0.6]], opacity: { duration: still ? 0 : 0.62, times: still ? undefined : [0, 0.3, 0.7, 1] } } } : { zIndex: 0, opacity: 1, transition: { duration: still ? 0 : 0.5 } }),
            }}
            initial="enter"
            animate="rest"
            exit="leave"
            style={{ clipPath: TORN, originY: 0 }}
            className="absolute inset-x-0 top-6 bottom-0 grid place-content-center justify-items-center rounded-b-md bg-card pt-2 text-card-foreground shadow-[inset_0_0_0_1px_var(--border)]"
          >
            <span className="text-[17px] font-semibold">{say({ weekday: "long" })}</span>
            <span className="font-display text-[112px] leading-[1.02] font-semibold tracking-[-0.05em] tabular-nums">{value.getDate()}</span>
            <span className="text-[15px] text-muted-foreground">{say({ month: "long", year: "numeric" })}</span>
          </motion.div>
        </AnimatePresence>
        <div aria-hidden className="absolute inset-x-0 top-0 z-4 flex h-9 items-center justify-around rounded-t-lg bg-primary px-8">
          {[0, 1].map((i) => <span key={i} className="size-2.5 rounded-full bg-primary-foreground/80" />)}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{say({ dateStyle: "full" })}</p>
      <div className="mt-5 grid grid-cols-2 gap-2">
        {([[-1, "Previous day", "M15 5l-7 7 7 7"], [1, "Next day", "M9 5l7 7-7 7"]] as const).map(([days, label, d]) => (
          <button key={label} type="button" aria-label={label} disabled={!canGo(days)} onClick={() => go(days)} className="grid h-11 place-items-center rounded-lg border border-border bg-card transition-[scale,background-color] duration-150 hover:bg-accent active:scale-[0.96] disabled:opacity-40">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
          </button>
        ))}
      </div>
    </div>
  )
}

