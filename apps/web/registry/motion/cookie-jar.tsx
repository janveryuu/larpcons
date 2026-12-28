"use client"

import { useEffect, useId, useRef, useState } from "react"
import { motion, useReducedMotion } from "motion/react"

export type CookieKind = { id: string; label: string; note?: string }
export type CookieChoice = "all" | "none" | "some"

const KINDS: CookieKind[] = [{ id: "stats", label: "Visit counts" }, { id: "prefs", label: "Your settings" }, { id: "ads", label: "Ads" }]
// Bites come from three sides. Each is a few overlapping circles, like teeth.
const BITES = [
  [[50, -24, 17], [32, -40, 16], [56, -2, 13], [38, -20, 14]],
  [[-54, -12, 16], [-46, 10, 16], [-38, 28, 14], [-34, 4, 13]],
  [[4, 56, 17], [26, 46, 16], [44, 26, 14], [22, 30, 13]],
] as const
const CHIPS = [[-20, -24, 7], [8, -30, 5.5], [26, -8, 7], [-4, -4, 6.5], [-30, 4, 5], [-14, 22, 7.5], [14, 18, 6], [30, 18, 4.5], [2, 38, 5]] as const

type CookieJarProps = {
  title?: string
  children?: string
  kinds?: CookieKind[]
  /** Runs once a choice is made, with the ids that were allowed */
  onChoose?: (allowed: string[], choice: CookieChoice) => void
  className?: string
}

/** A cookie you can say no to. Every bite is one permission, and "No thanks" puts it back in the jar. */
export function CookieJar({ title = "Cookies?", children = "Each bite is something you allow. Signing in works either way.", kinds = KINDS, onChoose, className = "" }: CookieJarProps) {
  const still = useReducedMotion()
  const id = useId()
  const list = kinds.slice(0, 3)
  const [eaten, setEaten] = useState<string[]>([])
  const [phase, setPhase] = useState<"ask" | "jar" | "gone" | "kept">("ask")
  const [crumbs, setCrumbs] = useState<{ n: number; side: number } | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const bite = (kind: string): void => {
    setEaten((now) => (now.includes(kind) ? now : [...now, kind]))
    setCrumbs((c) => ({ n: (c?.n ?? 0) + 1, side: list.findIndex((k) => k.id === kind) }))
  }
  const toggle = (kind: string): void => (eaten.includes(kind) ? setEaten(eaten.filter((k) => k !== kind)) : bite(kind))
  const all = (): void => {
    const left = list.filter((k) => !eaten.includes(k.id))
    const beat = still ? 0 : 240
    left.forEach((k, i) => timers.current.push(setTimeout(() => bite(k.id), i * beat)))
    timers.current.push(setTimeout(() => setPhase("gone"), left.length * beat + (still ? 0 : 160)))
    onChoose?.(list.map((k) => k.id), "all")
  }
  const none = (): void => {
    setEaten([])
    setPhase("jar")
    onChoose?.([], "none")
  }
  const some = (): void => {
    setPhase("kept")
    onChoose?.(eaten, "some")
  }
  const again = (): void => {
    setEaten([])
    setCrumbs(null)
    setPhase("ask")
  }

  const asking = phase === "ask"
  const inJar = phase === "jar"
  const said = { ask: "", jar: "Back in the jar. Nothing is stored.", gone: "All gone. Thank you.", kept: `Saved. You allowed ${eaten.length} of ${list.length}.` }[phase]
  const spring = { type: "spring" as const, stiffness: 260, damping: 20 }

  return (
    <section aria-label={title} className={`w-[324px] overflow-hidden rounded-[calc(var(--radius)*1.9)] border bg-card text-card-foreground shadow-[0_24px_40px_-28px_#0008] ${className}`}>
      <svg viewBox="0 0 324 176" className="block w-full bg-[#ffd76a]" aria-hidden>
        <defs>
          <radialGradient id={`${id}d`} cx=".36" cy=".28" r=".8"><stop stopColor="#f3bd6d" /><stop offset=".62" stopColor="#d58a37" /><stop offset="1" stopColor="#9c5617" /></radialGradient>
          <radialGradient id={`${id}c`} cx=".34" cy=".3" r=".8"><stop stopColor="#7a4a2c" /><stop offset="1" stopColor="#2f1709" /></radialGradient>
          <linearGradient id={`${id}g`}><stop stopColor="#fff" stopOpacity=".75" /><stop offset=".16" stopColor="#fff" stopOpacity=".12" /><stop offset=".78" stopColor="#fff" stopOpacity=".06" /><stop offset="1" stopColor="#fff" stopOpacity=".5" /></linearGradient>
          <symbol id={`${id}k`} viewBox="-60 -60 120 120" overflow="visible">
            <path d="M0-52C15-54 30-47 41-34S55-8 53 8 42 36 29 45-4 55-20 50-46 31-51 14-52-20-40-36-15-50 0-52Z" fill={`url(#${id}d)`} />
            <path d="M-33-20q9-13 22-15M20-36q9 4 13 12M-40 18q3 9 10 14M-24 8q4 3 10 2M12 4q5-2 10 1M-2 26q5 3 11 1" stroke="#8d4b12" strokeOpacity=".5" strokeWidth="2.200" strokeLinecap="round" fill="none" />
            {CHIPS.map(([x, y, r], i) => <g key={i}><circle cx={x} cy={y} r={r} fill={`url(#${id}c)`} /><circle cx={x - r * 0.3} cy={y - r * 0.38} r={r * 0.24} fill="#fff" opacity=".5" /></g>)}
          </symbol>
          <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="-80" y="-80" width="160" height="160">
            <rect x="-80" y="-80" width="160" height="160" fill="#fff" />
            {BITES.map((circles, i) => (
              <motion.g key={i} initial={false} animate={{ scale: list[i] && eaten.includes(list[i].id) ? 1 : 0 }} transition={still ? { duration: 0 } : { type: "spring", stiffness: 700, damping: 34 }} style={{ transformBox: "view-box", originX: `${circles[0][0] * 1.5}px`, originY: `${circles[0][1] * 1.5}px` }}>
                {circles.map(([x, y, r]) => <circle key={`${x}`} cx={x} cy={y} r={r} fill="#000" />)}
              </motion.g>
            ))}
          </mask>
          <clipPath id={`${id}j`}><path d="M42 74h100v72a18 18 0 0 1-18 18H60a18 18 0 0 1-18-18Z" /></clipPath>
        </defs>
        <ellipse cx="92" cy="165" rx="62" ry="6" fill="#7a4a00" opacity=".28" />
        <path d="M42 74h100v72a18 18 0 0 1-18 18H60a18 18 0 0 1-18-18Z" fill="#fff" opacity=".34" />
        <g clipPath={`url(#${id}j)`}>{[[66, 142, 14], [114, 144, 200], [90, 128, 80], [66, 116, 260]].map(([x, y, r]) => <use key={`${x}${y}`} href={`#${id}k`} x={x! - 26} y={y! - 26} width="52" height="52" transform={`rotate(${r} ${x} ${y})`} />)}</g>
        <motion.g
          initial={false}
          animate={inJar ? { x: [224, 150, 104], y: [84, 24, 106], scale: [1, 0.7, 0.44], rotate: [0, -120, -250], opacity: 1 } : { x: 224, y: asking || phase === "kept" ? 84 : 92, scale: phase === "gone" ? 0 : 1, rotate: 0, opacity: phase === "gone" ? 0 : 1 }}
          transition={still ? { duration: 0 } : inJar ? { duration: 0.62, times: [0, 0.48, 1], ease: ["easeOut", "easeIn"] } : spring}
          style={{ transformBox: "view-box", originX: "0px", originY: "0px" }}
        >
          <ellipse cx="4" cy="58" rx="42" ry="6" fill="#7a4a00" opacity={inJar ? 0 : 0.24} />
          <g mask={`url(#${id}m)`}><use href={`#${id}k`} x="-60" y="-60" width="120" height="120" /></g>
          {crumbs && !still ? Array.from({ length: 9 }, (_, i) => {
            const [bx, by] = BITES[crumbs.side]![0]
            const [dx, dy] = [((i * 37) % 11) * 5 - 25, ((i * 23) % 7) * 4]
            return <motion.circle key={`${crumbs.n}-${i}`} r={1.6 + (i % 3)} fill={i % 3 ? "#c07a2b" : "#4a2712"} initial={{ x: bx, y: by, opacity: 1 }} animate={{ x: bx + dx, y: [by, by - 16 - dy, 66 + dy * 0.3], opacity: [1, 1, 0] }} transition={{ duration: 0.75, times: [0, 0.28, 1], ease: ["easeOut", "easeIn"] }} />
          }) : null}
        </motion.g>
        <path d="M42 74h100v72a18 18 0 0 1-18 18H60a18 18 0 0 1-18-18Z" fill={`url(#${id}g)`} stroke="#fff" strokeOpacity=".85" strokeWidth="2" />
        <path d="M52 86v54" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".7" />
        <rect x="38" y="66" width="108" height="11" rx="5.500" fill="#fff" opacity=".62" stroke="#fff" strokeWidth="1.500" />
        <motion.g initial={false} animate={asking ? { x: -4, y: -13, rotate: -12 } : { x: 0, y: 0, rotate: 0 }} transition={still ? { duration: 0 } : { ...spring, delay: inJar ? 0.6 : 0.2 }} style={{ originX: 0.1, originY: 1 }}>
          <circle cx="92" cy="42" r="8" fill="#ff5a2b" /><rect x="36" y="48" width="112" height="19" rx="7" fill="#2f62ff" /><rect x="42" y="51" width="100" height="4" rx="2" fill="#fff" opacity=".4" />
        </motion.g>
      </svg>
      <div className="p-5">
        <p className="text-[19px] leading-tight font-semibold">{title}</p>
        <div className="mt-1.5 min-h-[44px] text-[15px] leading-[1.45] text-muted-foreground"><p role="status">{said}</p>{asking ? <p>{children}</p> : null}</div>
        {asking ? (
          <>
            <div role="group" aria-label="What to allow" className="mt-3.5 flex flex-wrap gap-1.5">
              {list.map((k) => (
                <button key={k.id} type="button" aria-pressed={eaten.includes(k.id)} onClick={() => toggle(k.id)} className="min-h-9 rounded-full border px-3 text-[14px] font-medium transition-[background-color,color,border-color,scale] duration-150 active:scale-95 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">{k.label}</button>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={none} className="min-h-11 rounded-lg border bg-card text-[15px] font-semibold transition-[scale,background-color] duration-150 hover:bg-accent active:scale-[0.97]">No thanks</button>
              <button type="button" onClick={eaten.length && eaten.length < list.length ? some : all} className="min-h-11 rounded-lg border border-primary bg-primary text-[15px] font-semibold text-primary-foreground transition-[scale] duration-150 active:scale-[0.97]">{eaten.length && eaten.length < list.length ? `Allow ${eaten.length}` : "Allow all"}</button>
            </div>
          </>
        ) : <button type="button" onClick={again} className="mt-4 min-h-11 w-full rounded-lg border bg-card text-[15px] font-semibold transition-[scale] duration-150 active:scale-[0.98]">Change my mind</button>}
      </div>
    </section>
  )
}
