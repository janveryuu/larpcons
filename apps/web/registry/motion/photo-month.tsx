"use client"

import { useState, type KeyboardEvent } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type MonthPhoto = { day: number; src: string; alt: string; caption?: string }

type PhotoMonthProps = {
  year: number
  /** 1 to 12 */
  month: number
  photos: MonthPhoto[]
  /** The day whose photo is lifted */
  day?: number | null
  onDayChange?: (day: number | null) => void
  /** First day of the week. 0 is Sunday */
  weekStart?: 0 | 1
  className?: string
}

const [W, CELL, HEAD, ROW] = [320, 44, 84, 50]
const PRINT = { width: 236, height: 280 }
const SMALL = 0.205
const lean = (n: number): number => ((n * 37) % 11) - 5

/** A month on paper with your photos clipped to their days. Lift one to see it, and it goes back by itself. */
export function PhotoMonth({ year, month, photos, day: given, onDayChange, weekStart = 1, className = "" }: PhotoMonthProps) {
  const still = Boolean(useReducedMotion())
  const [own, setOwn] = useState<number | null>(null)
  // The one that was lifted last stays on top until it is back in its place.
  const [top, setTop] = useState<number | null>(null)
  const day = given === undefined ? own : given
  if (day !== null && day !== top) setTop(day)
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const blank = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() - weekStart + 7) % 7
  const rows = Math.ceil((blank + days) / 7)
  const height = HEAD + rows * ROW + 16
  const where = (d: number): { x: number; y: number } => ({ x: 6 + ((blank + d - 1) % 7) * CELL + CELL / 2, y: HEAD + Math.floor((blank + d - 1) / 7) * ROW + ROW / 2 })
  const format = (options: Intl.DateTimeFormatOptions, d = 1): string => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(Date.UTC(year, month - 1, d))
  const pick = (next: number | null): void => { setOwn(next); onDayChange?.(next) }
  const sorted = [...photos].sort((a, b) => a.day - b.day)
  const step = (by: number): void => { const at = sorted.findIndex((p) => p.day === day); if (at >= 0) pick(sorted[(at + by + sorted.length) % sorted.length]!.day) }
  const key = (e: KeyboardEvent): void => {
    if (day === null) return
    if (e.key === "Escape") pick(null)
    else if (e.key === "ArrowRight") step(1)
    else if (e.key === "ArrowLeft") step(-1)
  }
  return (
    <section aria-label={format({ month: "long", year: "numeric" })} onKeyDown={key} className={`relative w-[320px] select-none ${className}`} style={{ height }}>
      <div aria-hidden className="absolute inset-0 rounded-[calc(var(--radius)*0.9+2px)] bg-[linear-gradient(180deg,#fffdf8,#f3ecdd)] shadow-[inset_0_1px_0_#fff,inset_0_0_0_1px_#0000000f,0_2px_0_-1px_#e4dac5,0_4px_0_-2px_#cfc4ac,0_30px_40px_-24px_#000b]">
        <span className="absolute inset-0 rounded-[inherit] bg-[repeating-linear-gradient(94deg,#7a5b1a08_0_1px,#0000_1px_4px)]" />
        {/* Holes and wire */}
        {Array.from({ length: 13 }, (_, i) => <span key={i} className="absolute -top-2 h-[19px] w-[5px] rounded-full bg-[linear-gradient(90deg,#4b4f57,#f4f6f9_40%,#6c717b)] shadow-[0_2px_2px_#0005]" style={{ left: 21 + i * 22.7 }}><span className="absolute -bottom-0.5 -left-[3px] -z-10 size-[11px] rounded-full bg-[#2b2620] opacity-70" /></span>)}
      </div>
      <div className="relative text-[#29241a]">
        <p className="flex items-baseline justify-between px-5 pt-6"><span className="text-[22px] leading-7 font-semibold tracking-[-0.02em]">{format({ month: "long" })}</span><span className="text-[15px] tabular-nums">{year}</span></p>
        <div aria-hidden className="absolute top-[58px] left-1.5 grid grid-cols-[repeat(7,44px)] text-center text-[12px] leading-5 font-medium text-[#7a6d55]">{Array.from({ length: 7 }, (_, i) => <span key={i}>{"SMTWTFS"[(i + weekStart) % 7]}</span>)}</div>
        <div aria-hidden>{Array.from({ length: days }, (_, i) => { const at = where(i + 1); return <span key={i} className="absolute w-11 text-center text-[15px] leading-5 tabular-nums" style={{ left: at.x - CELL / 2, top: at.y - 10 }}>{i + 1}</span> })}</div>
      </div>
      <motion.button type="button" aria-label="Put the photo back" tabIndex={-1} aria-hidden={day === null} onClick={() => pick(null)} initial={false} animate={{ opacity: day === null ? 0 : 1 }} transition={{ duration: 0.22 }} style={{ pointerEvents: day === null ? "none" : "auto" }} className="absolute inset-0 z-10 rounded-[calc(var(--radius)*0.9+2px)] bg-[#2a2112]/45 outline-none" />
      {sorted.map((p) => {
        const at = where(p.day), up = p.day === day, tilt = lean(p.day)
        return (
          <motion.button
            key={p.day}
            type="button"
            aria-pressed={up}
            aria-label={`${p.caption ?? p.alt}, ${format({ day: "numeric", month: "short" }, p.day)}${p.caption ? `. ${p.alt}` : ""}`}
            onClick={() => pick(up ? null : p.day)}
            initial={false}
            animate={up ? { x: W / 2 - PRINT.width / 2, y: height / 2 - PRINT.height / 2, scale: 1, rotate: tilt * 0.35 } : { x: at.x - PRINT.width / 2, y: at.y - PRINT.height / 2 + 1, scale: SMALL, rotate: tilt }}
            whileHover={up ? undefined : { scale: SMALL * (still ? 1 : 1.14), rotate: tilt * (still ? 1 : 0.3) }}
            whileTap={{ scale: (up ? 1 : SMALL) * (still ? 1 : 0.97) }}
            transition={still ? { duration: 0 } : { type: "spring", stiffness: up ? 210 : 260, damping: up ? 21 : 27 }}
            style={{ ...PRINT, zIndex: up ? 30 : top === p.day ? 20 : 5 }}
            className="absolute top-0 left-0 rounded-[7px] bg-[linear-gradient(170deg,#ffffff,#f1ede4)] p-3 pb-0 text-left text-[#29241a] shadow-[0_0_0_1px_#00000014,0_14px_30px_-8px_#0009] outline-offset-4"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt="" draggable={false} className="block h-[212px] w-full rounded-[3px] object-cover shadow-[inset_0_0_0_1px_#0002]" />
            <span className="mt-3 flex items-baseline justify-between gap-3 text-[16px] leading-6"><span className="truncate font-medium">{p.caption ?? p.alt}</span><span className="shrink-0 text-[14px] text-[#6d614b] tabular-nums">{format({ day: "numeric", month: "short" }, p.day)}</span></span>
            <span aria-hidden className="absolute inset-3 bottom-auto h-[212px] rounded-[3px] bg-[linear-gradient(118deg,#fff5,#fff0_34%_70%,#ffffff24)]" />
            {/* The clip. It lets go when the photo is lifted. */}
            <motion.span aria-hidden initial={false} animate={{ opacity: up ? 0 : 1, y: up ? -26 : 0 }} transition={{ duration: still ? 0 : 0.16, delay: up || still ? 0 : 0.2 }} className="absolute -top-7 left-1/2 h-[74px] w-[42px] -translate-x-1/2 rounded-[9px] bg-[linear-gradient(90deg,#8a5a12,#ffe7a3_32%,#d99a2b_54%,#7a4d0d)] shadow-[0_6px_10px_#0007,inset_0_2px_1px_#fff8]" />
          </motion.button>
        )
      })}
      <AnimatePresence>{day !== null ? <motion.p key={day} exit={{ opacity: 0 }} aria-live="polite" className="sr-only">{sorted.find((p) => p.day === day)?.caption}</motion.p> : null}</AnimatePresence>
    </section>
  )
}
