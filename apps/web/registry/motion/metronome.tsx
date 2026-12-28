"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useSpring } from "motion/react"

const LOW = 40
const HIGH = 208
const TOP = 34
const BOTTOM = 150
const PIVOT = 206
const place = (bpm: number): number => TOP + ((bpm - LOW) / (HIGH - LOW)) * (BOTTOM - TOP)
const NAMES: [below: number, name: string][] = [[60, "Largo"], [76, "Adagio"], [108, "Andante"], [120, "Moderato"], [156, "Allegro"], [200, "Presto"], [999, "Prestissimo"]]

type MetronomeProps = {
  value: number
  onValueChange: (value: number) => void
  defaultPlaying?: boolean
  /** Ticks out loud. Default true. */
  sound?: boolean
  label?: string
  className?: string
}

/** Move the weight to set the tempo: high is slow, low is fast, as on the real thing. */
export function Metronome({ value, onValueChange, defaultPlaying = false, sound = true, label = "Tempo", className = "" }: MetronomeProps) {
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box)
  const still = useReducedMotion()
  const [playing, setPlaying] = useState(defaultPlaying)
  const held = useRef(false)
  const swing = useRef({ phase: 0, size: 0 })
  const rotate = useMotionValue(0)
  const beat = useMotionValue(0)
  const weight = useSpring(place(value), { stiffness: 600, damping: 40 })
  const audio = useRef<AudioContext>(undefined)
  useEffect(() => weight.set(place(value)), [weight, value])
  useEffect(() => () => void audio.current?.close(), [])

  const tick = (): void => {
    const out = audio.current
    if (!sound || !out) return
    const tone = out.createOscillator()
    const level = out.createGain()
    tone.frequency.setValueAtTime(1500, out.currentTime)
    tone.frequency.exponentialRampToValueAtTime(500, out.currentTime + 0.03)
    level.gain.setValueAtTime(0.22, out.currentTime)
    level.gain.exponentialRampToValueAtTime(0.001, out.currentTime + 0.05)
    tone.connect(level).connect(out.destination)
    tone.start()
    tone.stop(out.currentTime + 0.06)
  }

  useAnimationFrame((_, delta) => {
    const s = swing.current
    const on = playing && seen && !held.current
    if (!on && s.size < 0.02) return
    const dt = Math.min(delta, 64) / 1000
    s.size += ((on ? 1 : 0) - s.size) * Math.min(1, dt * (on ? 7 : 11))
    if (!on && s.size < 0.02) {
      s.size = 0
      s.phase = 0
      rotate.set(0)
      return
    }
    const before = Math.floor(s.phase / Math.PI)
    s.phase += dt * (value / 60) * Math.PI
    if (on && Math.floor(s.phase / Math.PI) !== before) {
      tick()
      beat.set(1)
    }
    beat.set(beat.get() * Math.exp(-dt * 9))
    // With less motion the arm stays put and only the light marks the beat.
    if (!still) rotate.set(26 * s.size * Math.sin(s.phase))
  })

  const toggle = (): void => {
    if (!playing && sound) {
      audio.current ??= new AudioContext()
      void audio.current.resume()
    }
    setPlaying(!playing)
  }

  const name = NAMES.find(([below]) => value < below)![1]
  return (
    <div ref={box} className={`w-[232px] ${className}`}>
      <div className="relative h-[228px]">
        <svg viewBox="0 0 232 228" className="absolute inset-0 size-full" aria-hidden>
          <path d="M84 4H148Q155 4 157 11L203 214Q206 226 194 226H38Q26 226 29 214L75 11Q77 4 84 4Z" className="fill-primary" />
          <path d="M91 20H141L172 176H60Z" className="fill-primary-foreground/12" />
          {Array.from({ length: 15 }, (_, i) => {
            const y = TOP + (i / 14) * (BOTTOM - TOP)
            return <path key={i} d={`M${i % 2 ? 110 : 106} ${y}H${i % 2 ? 122 : 126}`} className="stroke-primary-foreground/45" strokeWidth="1.5" />
          })}
        </svg>
        <motion.svg viewBox="0 0 232 228" style={{ rotate, transformOrigin: `116px ${PIVOT}px` }} className="absolute inset-0 size-full overflow-visible" aria-hidden>
          <path d={`M116 ${PIVOT}V-14`} className="stroke-[color-mix(in_srgb,var(--primary-foreground)_45%,var(--foreground))]" strokeWidth="4" strokeLinecap="round" />
          <motion.g style={{ y: weight }}>
            <path d="M96-13H136L130 13H102Z" className="fill-primary-foreground stroke-primary" strokeWidth="2.5" strokeLinejoin="round" />
          </motion.g>
        </motion.svg>
        <svg viewBox="0 0 232 228" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
          <path d="M57 184H175L182 214Q183 218 179 218H53Q49 218 50 214Z" className="fill-primary" />
          <motion.circle cx="116" cy="202" r="6" style={{ opacity: beat }} className="fill-primary-foreground" />
          <circle cx="116" cy="202" r="6" className="fill-none stroke-primary-foreground/60" strokeWidth="1.5" />
        </svg>
        <input
          type="range"
          aria-label={label}
          aria-valuetext={`${value} beats a minute, ${name}`}
          min={LOW}
          max={HIGH}
          value={value}
          onPointerDown={() => (held.current = true)}
          onPointerUp={() => (held.current = false)}
          onPointerCancel={() => (held.current = false)}
          onChange={(e) => onValueChange(Number(e.target.value))}
          style={{ writingMode: "vertical-lr", top: TOP - 8, height: BOTTOM - TOP + 16 }}
          className="peer absolute left-12 m-0 w-[136px] cursor-grab touch-pan-x appearance-none opacity-0 active:cursor-grabbing"
        />
        <span aria-hidden className="pointer-events-none absolute -inset-1 rounded-xl outline-ring peer-focus-visible:outline-2" />
      </div>
      <div className="mt-4 flex items-center justify-between">
        <p className="leading-none"><span className="text-[30px] font-semibold tracking-tight tabular-nums">{value}</span><span className="ml-2 text-[15px] text-muted-foreground">{name}</span></p>
        <button type="button" aria-pressed={playing} onClick={toggle} className="min-h-11 min-w-20 rounded-lg border border-border bg-card px-4 text-[15px] font-medium transition-[scale] duration-150 active:scale-[0.96]">{playing ? "Stop" : "Start"}</button>
      </div>
    </div>
  )
}
