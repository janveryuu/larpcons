"use client"

import { useEffect, useId, useState } from "react"
import { useMotionValueEvent, useReducedMotion, useSpring } from "motion/react"

export type Airport = { code: string; city: string }

// Taking off at dawn, landing at night: sky top, middle and horizon, then cloud and its shade.
const SKIES = [
  { at: 0, c: [0x2b5b93, 0xf08a6a, 0xffd08a, 0xffc3a6, 0xb0647a] },
  { at: 0.24, c: [0x1c74d8, 0x6fbdf2, 0xd9f1fb, 0xffffff, 0xa9c9e2] },
  { at: 0.52, c: [0x0b58bd, 0x3f9ce8, 0xbfe6fa, 0xffffff, 0x9cc3e4] },
  { at: 0.72, c: [0x1d3f7f, 0xe8683f, 0xffc04a, 0xffb07a, 0x8d3f4d] },
  { at: 0.86, c: [0x0a1c45, 0x1f4b7c, 0xd2694f, 0x44628a, 0x1a2f52] },
  { at: 1, c: [0x040a1c, 0x0a1a38, 0x17335a, 0x22395c, 0x0e1d38] },
]
const STARS = Array.from({ length: 34 }, (_, i) => [(i * 61.7) % 220, (i * 37.9) % 170, 0.6 + ((i * 7) % 4) * 0.3] as const)
const LIGHTS = Array.from({ length: 64 }, (_, i) => [((i * 53.3) % 250) - 15, 6 + ((i * 29.7) % 62), 0.8 + ((i * 5) % 3) * 0.5, i % 5 === 0 ? "#ff8a4a" : i % 3 ? "#ffd98a" : "#fff"] as const)

const mix = (a: number, b: number, t: number): number => a + (b - a) * t
const smooth = (a: number, b: number, v: number): number => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
function sky(p: number): string[] {
  const i = Math.max(1, SKIES.findIndex((s) => p <= s.at))
  const a = SKIES[i - 1]!, b = SKIES[i]!, t = (p - a.at) / (b.at - a.at)
  return a.c.map((c, k) => `rgb(${[16, 8, 0].map((s) => Math.round(mix((c >> s) & 255, (b.c[k]! >> s) & 255, t))).join(" ")})`)
}
function left(minutes: number, long = false): string {
  const h = Math.floor(minutes / 60), m = minutes % 60
  if (!long) return [h ? `${h} h` : "", m || !h ? `${m} min` : ""].filter(Boolean).join(" ")
  return [h ? `${h} ${h === 1 ? "hour" : "hours"}` : "", m ? `${m} ${m === 1 ? "minute" : "minutes"}` : ""].filter(Boolean).join(" ")
}

function Cloud({ x, y, s, fill, shade }: { x: number; y: number; s: number; fill: string; shade: string }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>
      <path d="M-62 14c-10 0-14-12-3-16 0-13 19-17 26-7 5-17 32-19 38-2 9-10 27-5 26 8 15-3 23 9 14 17Z" fill={fill} />
      <path d="M-62 14c-7 0-11-6-8-11 12 6 26 1 34-2 10 7 24 4 31-1 12 7 24 2 33 0 4 4 6 10 11 14Z" fill={shade} opacity=".5" />
    </g>
  )
}

type WindowSeatProps = {
  from: Airport
  to: Airport
  /** Length of the flight in minutes */
  minutes: number
  /** 0 at the gate, 1 when landed */
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  className?: string
}

/** Flight progress as the view from your seat. Drag the plane, and the day outside passes with it. */
export function WindowSeat({ from, to, minutes, value, defaultValue = 0, onValueChange, className = "" }: WindowSeatProps) {
  const still = useReducedMotion()
  const id = useId()
  const [own, setOwn] = useState(defaultValue)
  const goal = value ?? own
  // The view follows a little behind, like something heavy. Key presses become one smooth move.
  const spring = useSpring(goal, { stiffness: 170, damping: 28 })
  const [shown, setShown] = useState(goal)
  useEffect(() => { spring.set(goal) }, [goal, spring])
  useMotionValueEvent(spring, "change", (v) => setShown(Math.min(1, Math.max(0, v))))
  const [before, setBefore] = useState(goal)
  if (goal !== before) {
    setBefore(goal)
    if (still) setShown(goal)
  }
  const p = still ? goal : shown
  const set = (v: number): void => {
    setOwn(v)
    onValueChange?.(v)
  }

  const rest = Math.round(minutes * (1 - goal))
  const [top, middle, low, cloud, shade] = sky(p) as [string, string, string, string, string]
  const night = smooth(0.78, 0.95, p)
  const high = smooth(0.02, 0.24, p) * (1 - smooth(0.82, 0.99, p))
  const ground = 196 + high * 120
  const bank = (1 - smooth(0.03, 0.2, p)) * -9 + smooth(0.84, 0.97, p) * 6
  const sunX = mix(28, 206, smooth(0, 0.76, p)), sunY = 176 - Math.sin(Math.min(1, p / 0.76) * Math.PI) * 126 + smooth(0.72, 0.84, p) * 90
  // The route is one arc. The plane sits on it and points along it.
  const t = p, rx = 26 + 272 * t, ry = 46 - 4 * 30 * t * (1 - t), turn = (Math.atan2(-120 * (1 - 2 * t), 272) * 180) / Math.PI

  return (
    <section aria-label={`Flight from ${from.city} to ${to.city}`} className={`w-[324px] select-none ${className}`}>
      <div className="relative overflow-hidden rounded-[calc(var(--radius)*2.200)] bg-[linear-gradient(100deg,#d9d5cb,#f6f3ec_30%,#efebe2_70%,#cfcabe)] text-[#1b1a17] shadow-[inset_0_1.500px_0_#fff,0_24px_40px_-24px_#0009]">
        <div aria-hidden className="mx-auto mt-6 h-[284px] w-[212px] rounded-[104px] bg-[linear-gradient(160deg,#c3beb2,#f9f7f2_45%,#fff)] p-[13px] shadow-[inset_0_3px_6px_#0003,0_1.500px_0_#fff]">
          <svg viewBox="0 0 186 258" className="size-full rounded-[92px] shadow-[0_0_0_3px_#8e897c,0_0_0_5px_#fffb]">
            <defs>
              <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={top} /><stop offset=".56" stopColor={middle} /><stop offset=".84" stopColor={low} /></linearGradient>
              <radialGradient id={`${id}u`}><stop stopColor="#fff7d6" /><stop offset=".18" stopColor="#ffe9a0" stopOpacity=".9" /><stop offset="1" stopColor="#ffb14a" stopOpacity="0" /></radialGradient>
              <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f7f8fa" /><stop offset=".55" stopColor="#b9c2cc" /><stop offset="1" stopColor="#7d8896" /></linearGradient>
              <linearGradient id={`${id}n`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#071226" /><stop offset="1" stopColor="#01040c" /></linearGradient>
              <clipPath id={`${id}c`}><rect width="186" height="258" rx="92" /></clipPath>
            </defs>
            <g clipPath={`url(#${id}c)`}>
              <rect width="186" height="258" fill={`url(#${id}s)`} />
              <g opacity={night}>{STARS.map(([x, y, r]) => <circle key={x} cx={x - p * 14} cy={y} r={r} fill="#fff" />)}</g>
              {night > 0.02 ? <g opacity={night}><path d="M4-13A14 14 0 1 0 13 7 11.500 11.500 0 0 1 4-13Z" transform={`translate(130 ${(98 - night * 26).toFixed(1)})`} fill="#fdf3d2" /></g> : null}
              <circle cx={sunX} cy={sunY} r="74" fill={`url(#${id}u)`} opacity={1 - night} />
              <circle cx={sunX} cy={sunY} r="13" fill="#fffbe6" opacity={1 - night} />
              <g transform={`rotate(${bank.toFixed(2)} 93 190)`}>
                <g transform={`translate(0 ${ground.toFixed(1)})`}>
                  <rect x="-60" y="0" width="320" height="260" fill={night > 0.5 ? "#050b18" : "#2f5e57"} />
                  <path d="M-60 2c30-14 44-3 66-9s36-12 58-3 40-8 66-3 34 8 60-4 40 2 70 6v16H-60Z" fill={night > 0.5 ? "#0a1730" : "#3f7a6c"} />
                  <path d="M-60 40C20 26 40 66 100 50s90-22 170 0v26C190 54 150 84 100 78S10 62-60 74Z" fill={night > 0.5 ? "#0b1d3d" : "#7fc0cf"} />
                  <g opacity={night}>{LIGHTS.map(([x, y, r, c]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={c} />)}</g>
                </g>
                {[[40, 206, 0.7, 260], [150, 196, 0.6, 260], [240, 208, 0.75, 260], [330, 199, 0.6, 260]].map(([x, y, s, v], i) => <Cloud key={i} x={((x! - p * v! + 700) % 360) - 90} y={y! + (1 - high) * 40} s={s!} fill={cloud} shade={shade} />)}
                <rect x="-60" y={214 + (1 - high) * 70} width="320" height="120" fill={cloud} opacity={0.92 * high} />
                {[[10, 230, 1.15], [130, 238, 1.3], [250, 228, 1.1], [370, 240, 1.25], [490, 231, 1.2]].map(([x, y, s], i) => <Cloud key={i} x={((x! - p * 760 + 1800) % 600) - 160} y={y! + (1 - high) * 66} s={s!} fill={cloud} shade={shade} />)}
              </g>
              <g>
                <path d="M-6 258 116 150l14-34 9 3-6 34 9 8L62 262Z" fill={`url(#${id}w)`} />
                <path d="M-6 258 116 150l14-34 9 3-6 34 9 8L62 262Z" fill={`url(#${id}n)`} opacity={night * 0.86} />
                <path d="M130 116l9 3-6 34-10-2Z" fill="#ff5a2b" />
                <path d="M30 254 128 160M58 256l34-34" stroke="#000" strokeOpacity=".22" strokeWidth="1.200" />
                <circle key={Math.round(goal * 40)} cx="136" cy="119" r="2.600" fill="#fff" className="[animation:seat-blink_.9s_steps(2,jump-none)_3] motion-reduce:[animation:none]" />
                <circle cx="136" cy="119" r="9" fill="#ff4a3a" opacity={0.16 + night * 0.34} />
              </g>
              <path d="M22 60C34 26 66 8 98 8 58 18 36 44 30 82Z" fill="#fff" opacity=".2" />
            </g>
          </svg>
        </div>
        <style>{"@keyframes seat-blink{0%{opacity:0}100%{opacity:1}}"}</style>
        <div className="relative mt-3 h-[72px] rounded-[calc(var(--radius)*0.6)] [&_.ring]:opacity-0 [&:has(:focus-visible)_.ring]:opacity-100">
          <svg viewBox="0 0 324 72" className="absolute inset-0 size-full" aria-hidden>
            <path d="M26 46Q162-14 298 46" fill="none" stroke="#1b1a17" strokeOpacity=".28" strokeWidth="2.500" strokeLinecap="round" strokeDasharray="0.100 7" />
            <path d="M26 46Q162-14 298 46" fill="none" stroke="#ff5a2b" strokeWidth="3" strokeLinecap="round" pathLength="1" strokeDasharray={`${p.toFixed(4)} 2`} opacity={p > 0.004 ? 1 : 0} />
            <circle cx="26" cy="46" r="4.500" fill="#1b1a17" /><circle cx="298" cy="46" r="4.500" fill="#1b1a17" />
            <g transform={`translate(${rx.toFixed(2)} ${ry.toFixed(2)}) rotate(${turn.toFixed(2)})`}>
              <circle className="ring" r="22" fill="none" stroke="#1b1a17" strokeWidth="2.500" /><circle r="18" fill="#fff" /><circle r="18" fill="none" stroke="#1b1a17" strokeOpacity=".14" />
              <path d="M11 0c0-1.600-1.600-2.300-3.200-2.300H3.400L-1.400-9.500h-2.600l2.300 7.200h-4.400l-1.900-2.600h-2L-8.700 0l-1.300 4.900h2l1.900-2.600h4.400L-4 9.500h2.600l4.800-7.200h4.400C9.400 2.300 11 1.600 11 0Z" fill="#1b1a17" />
            </g>
          </svg>
          <input type="range" min="0" max="1" step={1 / minutes} value={goal} onChange={(e) => set(Number(e.target.value))} aria-label="Flight progress" aria-valuetext={rest ? `${left(rest, true)} left` : `Landed in ${to.city}`} className="absolute inset-y-0 left-[4px] m-0 h-full w-[calc(100%-8px)] cursor-grab touch-pan-y opacity-0 active:cursor-grabbing" />
        </div>
        <div className="flex items-end justify-between px-5 pb-5 leading-tight">
          <p><span className="block text-[22px] font-semibold">{from.code}</span><span className="text-[14px] text-[#5c584e]">{from.city}</span></p>
          <p className="pb-px text-center text-[15px] font-medium tabular-nums">{rest ? `${left(rest)} left` : "Landed"}</p>
          <p className="text-right"><span className="block text-[22px] font-semibold">{to.code}</span><span className="text-[14px] text-[#5c584e]">{to.city}</span></p>
        </div>
      </div>
    </section>
  )
}
