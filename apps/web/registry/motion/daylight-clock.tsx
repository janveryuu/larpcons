"use client"

import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import { useMotionValueEvent, useReducedMotion, useSpring } from "motion/react"

export type ClockCity = { id: string; name: string; zone: string }

// The dial is the sky over the city you picked. Hour, middle of the dial, edge of the dial.
const SKY: [number, number, number][] = [
  [0, 0x14244b, 0x050a18], [5.1, 0x1a2f5c, 0x081024], [5.7, 0x8f3d26, 0x1c0f12], [6.3, 0xffb878, 0xdf6237], [7.2, 0xffe3ba, 0xf5a56a], [8.6, 0xfff8ea, 0xb5dbf4],
  [12, 0xffffff, 0xcfe8f9], [16.2, 0xfffaf0, 0xbfdff3], [17.4, 0xffe6b0, 0xf6a65f], [18.4, 0xff9a55, 0xc24a28], [19.1, 0x7a3322, 0x1a0f12], [19.8, 0x1b3160, 0x091227], [24, 0x14244b, 0x050a18],
]
const STARS = Array.from({ length: 46 }, (_, i) => {
  const r = 18 + ((i * 47.3) % 82), a = i * 2.39996
  return [(150 + Math.cos(a) * r).toFixed(1), (150 + Math.sin(a) * r).toFixed(1), (0.5 + ((i * 7) % 5) * 0.18).toFixed(2)] as const
})
const DAY = 1440

const part = (c: number, s: number): number => (c >> s) & 255
const blend = (a: number, b: number, t: number): [number, number, number] => [16, 8, 0].map((s) => Math.round(part(a, s) + (part(b, s) - part(a, s)) * t)) as [number, number, number]
const wrap = (n: number, by: number): number => ((n % by) + by) % by
const smooth = (a: number, b: number, v: number): number => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
function skyAt(hour: number): { middle: [number, number, number]; edge: [number, number, number] } {
  const i = Math.max(1, SKY.findIndex(([h]) => hour <= h))
  const a = SKY[i - 1]!, b = SKY[i]!, t = (hour - a[0]) / (b[0] - a[0])
  return { middle: blend(a[1], b[1], t), edge: blend(a[2], b[2], t) }
}

/** Minutes between a time zone and UTC at a moment. */
function offset(zone: string, at: number): number {
  const f = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(at).map((p) => [p.type, Number(p.value)]))
  return Math.round((Date.UTC(f.year!, f.month! - 1, f.day!, f.hour!, f.minute!) - Math.floor(at / 6e4) * 6e4) / 6e4)
}
function words(minutes: number): string {
  const m = wrap(Math.round(minutes), DAY), h = Math.floor(m / 60)
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`
}
const second = (): number => Math.floor(Date.now() / 1000)
const eachSecond = (tell: () => void): (() => void) => {
  const timer = setInterval(tell, 250)
  return () => clearInterval(timer)
}

function Hand({ turn, length, back, width, fill }: { turn: number; length: number; back: number; width: number; fill?: string }) {
  return <rect x={150 - width / 2} y={150 - length} width={width} height={length + back} rx={width / 2} fill={fill} transform={`rotate(${turn.toFixed(2)} 150 150)`} />
}

type DaylightClockProps = {
  cities: ClockCity[]
  /** The city on the dial */
  city?: string
  defaultCity?: string
  onCityChange?: (id: string) => void
  /** Width of the clock in pixels */
  size?: number
  className?: string
}

/** A steel clock lit by the sun of the city it shows. Turn the hour hand to plan a call. */
export function DaylightClock({ cities, city, defaultCity, onCityChange, size = 272, className = "" }: DaylightClockProps) {
  const still = useReducedMotion()
  const id = useId()
  const [own, setOwn] = useState(defaultCity ?? cities[0]!.id)
  const picked = cities.find((c) => c.id === (city ?? own)) ?? cities[0]!
  const seconds = useSyncExternalStore(eachSecond, second, () => 0)
  const minute = Math.floor(seconds / 60)
  const zones = cities.map((c) => (seconds ? offset(c.zone, minute * 6e4) : 0))
  const base = seconds ? wrap(minute, DAY) + (seconds % 60) / 60 : 610
  const zone = zones[cities.indexOf(picked)]!

  // Minutes away from now, set by turning the hand.
  const [ahead, setAhead] = useState(0)
  const [held, setHeld] = useState(false)
  const goal = zone + ahead
  const spring = useSpring(goal, { stiffness: 60, damping: 15, mass: 1 })
  const [shown, setShown] = useState(goal)
  useMotionValueEvent(spring, "change", setShown)
  const ready = useRef(false)
  useEffect(() => {
    if (still || held || (seconds && !ready.current)) spring.jump(goal)
    else spring.set(goal)
    if (seconds) ready.current = true
  }, [goal, held, seconds, spring, still])

  const time = base + shown
  const hour = wrap(time, DAY) / 60
  const { middle, edge } = skyAt(hour)
  const night = 1 - smooth(5.2, 6.6, hour) * (1 - smooth(18, 19.6, hour))
  const ink = (middle[0] * 0.3 + middle[1] * 0.59 + middle[2] * 0.11) > 128 ? "#14161c" : "#f4f6fb"
  // Noon is at the top, midnight at the bottom.
  const sun = (hour / 24) * 360 - 180
  const rad = (sun * Math.PI) / 180
  // Rounded, because a server and a browser can differ in the last digit.
  const sx = Math.round(1500 + Math.sin(rad) * 1130) / 10, sy = Math.round(1500 - Math.cos(rad) * 1130) / 10
  const cast = `translate(${(-Math.sin(rad) * 5).toFixed(2)} ${(Math.cos(rad) * 5).toFixed(2)})`

  const from = useRef<{ angle: number; ahead: number } | null>(null)
  const angle = (e: PointerEvent): number => {
    const b = e.currentTarget.getBoundingClientRect()
    return (Math.atan2(e.clientY - b.y - b.height / 2, e.clientX - b.x - b.width / 2) * 180) / Math.PI
  }
  const down = (e: PointerEvent): void => {
    if (e.button) return
    e.currentTarget.setPointerCapture(e.pointerId)
    from.current = { angle: angle(e), ahead }
    setHeld(true)
  }
  const move = (e: PointerEvent): void => {
    const f = from.current
    if (!f) return
    const now = angle(e)
    // The hour hand follows the finger: one lap is twelve hours.
    f.ahead += (wrap(now - f.angle + 180, 360) - 180) * 2
    f.angle = now
    setAhead(f.ahead)
  }
  const up = (): void => {
    if (!from.current) return
    from.current = null
    setHeld(false)
    // Rests on a quarter of an hour, or on now when that is close.
    setAhead((a) => (Math.abs(a) < 8 ? 0 : Math.round((base + zone + a) / 15) * 15 - (base + zone)))
  }
  const key = (e: KeyboardEvent): void => {
    const by = { ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15, PageUp: 60, PageDown: -60 }[e.key]
    if (!by && e.key !== "Home") return
    e.preventDefault()
    setAhead(by ? ahead + by : 0)
  }
  const pick = (next: string): void => {
    setOwn(next)
    onCityChange?.(next)
  }
  const light = Math.round(255 - night * 120)
  const steel = `conic-gradient(from ${sun.toFixed(1)}deg, #fff, #c9ced6 24deg, #7b828d 62deg, #aeb4bd 96deg, #5c636e 138deg, #d6dae0 180deg, #5c636e 222deg, #aeb4bd 264deg, #7b828d 298deg, #c9ced6 336deg, #fff)`

  return (
    <section aria-label="World clock" className={`flex w-[304px] flex-col items-center gap-7 select-none ${className}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <div aria-hidden className="absolute inset-x-[8%] -bottom-[5%] h-[16%] rounded-[50%] bg-black/45 blur-xl" />
        <div
          role="slider" tabIndex={0} aria-label="Time" aria-valuemin={0} aria-valuemax={DAY - 1} aria-valuenow={wrap(Math.round(base + goal), DAY)} aria-valuetext={`${words(base + goal)} in ${picked.name}`}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} onKeyDown={key}
          className="absolute inset-0 cursor-grab touch-none rounded-full outline-offset-4 outline-current focus-visible:outline-2 active:cursor-grabbing"
          style={{ background: steel, filter: `brightness(${(light / 255).toFixed(3)})`, boxShadow: "inset 0 0 0 1px #ffffff80, 0 0 0 1px #0006, 0 22px 36px -16px #000c" } as CSSProperties}
        >
          <div className="absolute inset-[3.200%] rounded-full" style={{ background: steel, rotate: "180deg", boxShadow: "inset 0 0 0 1px #0004" }} />
          <svg viewBox="0 0 300 300" className="absolute inset-0 size-full" aria-hidden>
            <defs>
              <radialGradient id={`${id}f`} gradientUnits="userSpaceOnUse" cx={(150 + (sx - 150) * 0.5).toFixed(1)} cy={(150 + (sy - 150) * 0.5).toFixed(1)} r="172"><stop stopColor={`rgb(${middle})`} /><stop offset="1" stopColor={`rgb(${edge})`} /></radialGradient>
              <radialGradient id={`${id}g`}><stop stopColor={night > 0.5 ? "#cfe0ff" : "#fff6cf"} stopOpacity=".95" /><stop offset=".16" stopColor={night > 0.5 ? "#9fbdf5" : "#ffd873"} stopOpacity=".6" /><stop offset="1" stopColor={night > 0.5 ? "#6f97e6" : "#ffb03a"} stopOpacity="0" /></radialGradient>
              <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" stopOpacity=".5" /><stop offset=".55" stopColor="#fff" stopOpacity=".07" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
              <filter id={`${id}b`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.200" /></filter>
              <clipPath id={`${id}c`}><circle cx="150" cy="150" r="129" /></clipPath>
            </defs>
            <g clipPath={`url(#${id}c)`}>
              <circle cx="150" cy="150" r="129" fill={`url(#${id}f)`} />
              <g opacity={night.toFixed(3)} fill="#fff">{STARS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
              <circle cx="150" cy="150" r="113" fill="none" stroke={ink} strokeOpacity=".09" strokeWidth="17" />
              <circle cx={sx} cy={sy} r="78" fill={`url(#${id}g)`} />
              <circle cx={sx} cy={sy} r="8" fill={night > 0.5 ? "#eef3ff" : "#fffbe8"} />
              <g opacity={night.toFixed(3)} fill="#b9c8ea"><circle cx={(sx - 2.4).toFixed(1)} cy={(sy - 1.6).toFixed(1)} r="1.900" /><circle cx={(sx + 2.6).toFixed(1)} cy={(sy + 1).toFixed(1)} r="1.300" /><circle cx={(sx - 0.4).toFixed(1)} cy={(sy + 3.6).toFixed(1)} r="1.100" /></g>
              <circle cx="150" cy="150" r="130" fill="none" stroke="#000" strokeOpacity=".38" strokeWidth="7" filter={`url(#${id}b)`} />
            </g>
            <g stroke={ink} strokeLinecap="round" className="[transition:stroke_.3s]">
              {Array.from({ length: 60 }, (_, i) => <path key={i} d={i % 5 ? "M150 52.500v3" : "M150 52v7"} strokeWidth={i % 5 ? 1.2 : 2.6} strokeOpacity={i % 5 ? 0.42 : 0.95} transform={`rotate(${i * 6} 150 150)`} />)}
            </g>
            <g fill={ink} fontSize="19" fontWeight="600" textAnchor="middle" className="[transition:fill_.3s]" style={{ fontFamily: "inherit" }}>
              {Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) * Math.PI) / 6; return <text key={i} x={(150 + Math.sin(a) * 77).toFixed(2)} y={(156.8 - Math.cos(a) * 77).toFixed(2)}>{i + 1}</text> })}
            </g>
            <g transform={cast} fill="#000" opacity={(0.34 - night * 0.1).toFixed(3)} filter={`url(#${id}b)`}>
              <Hand turn={hour * 30} length={56} back={14} width={8.5} /><Hand turn={time * 6} length={88} back={16} width={5.5} />
            </g>
            <g fill={ink} className="[transition:fill_.3s]">
              <Hand turn={hour * 30} length={56} back={14} width={8.5} /><Hand turn={time * 6} length={88} back={16} width={5.5} />
            </g>
            <g style={{ transformOrigin: "150px 150px", transform: `rotate(${(seconds % 3600) * 6}deg)`, transition: still ? "none" : "transform .28s cubic-bezier(.3,2.4,.5,1)" }} fill="#ff4a1c">
              <rect x="149" y="54" width="2" height="122" rx="1" /><circle cx="150" cy="150" r="6.500" />
            </g>
            <circle cx="150" cy="150" r="2.600" fill="#fff" />
            <path d="M42 128C50 72 96 34 152 34c40 0 72 16 92 44-40-14-84-14-122 4-36 17-62 34-80 46Z" fill={`url(#${id}s)`} opacity={(0.75 - night * 0.45).toFixed(3)} />
          </svg>
        </div>
      </div>

      <div className="w-full">
        <div role="group" aria-label="City" className="grid gap-1" style={{ gridTemplateColumns: `repeat(${cities.length}, minmax(0, 1fr))` }}>
          {cities.map((c, i) => {
            const local = base + zones[i]! + ahead
            return (
              <button key={c.id} type="button" aria-pressed={c === picked} onClick={() => pick(c.id)} className="flex min-h-14 flex-col items-center justify-center rounded-[calc(var(--radius)*1.200)] px-1 leading-tight transition-[background-color,scale] duration-200 outline-offset-2 outline-current hover:bg-current/5 focus-visible:outline-2 active:scale-[0.97] aria-pressed:bg-current/10">
                <span className="text-[14px] opacity-65">{c.name}</span>
                <span className="mt-0.5 text-[16px] font-semibold whitespace-nowrap tabular-nums">{seconds ? words(local) : "\u2007"}</span>
              </button>
            )
          })}
        </div>
        <div className="mt-1 flex h-11 items-center justify-center">
          {ahead ? <button type="button" onClick={() => setAhead(0)} className="min-h-11 rounded-full px-4 text-[14px] font-medium underline decoration-current/30 underline-offset-4 outline-current hover:decoration-current focus-visible:outline-2">Back to now</button> : <p className="text-[14px] opacity-65">Turn the clock to plan a call</p>}
        </div>
      </div>
    </section>
  )
}
