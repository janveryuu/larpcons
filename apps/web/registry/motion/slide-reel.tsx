"use client"

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react"

const R = 198
const CENTRE = { x: 150, y: 290 }
const NOTCHES = Array.from({ length: 48 }, (_, i) => i * 7.5)

function Frame({ i, step, turn, children, active }: { i: number; step: number; turn: MotionValue<number>; children: ReactNode; active: boolean }) {
  // Brightest at the top of the wheel, dimmer towards the sides.
  const dim = useTransform(turn, (t) => {
    const away = Math.abs(((((i * step + t) % 360) + 540) % 360) - 180)
    return Math.min(0.62, away / 60)
  })
  return (
    <div role="group" aria-hidden={!active} inert={!active} style={{ transform: `rotate(${i * step}deg) translateY(${-R}px)` }} className="absolute top-1/2 left-1/2 -mt-[47px] -ml-[65px] h-[94px] w-[130px] overflow-hidden rounded-lg bg-primary-foreground text-primary">
      {children}
      <motion.span aria-hidden style={{ opacity: dim }} className="absolute inset-0 bg-primary" />
    </div>
  )
}

type SlideReelProps = {
  slides: { id: string; label: string; content: ReactNode }[]
  /** Names the carousel */
  label: string
  onIndexChange?: (index: number) => void
  className?: string
}

/** A carousel on a wheel, after the slide viewers with a lever on the side. Best with six to nine slides. */
export function SlideReel({ slides, label, onIndexChange, className = "" }: SlideReelProps) {
  const step = 360 / slides.length
  const [place, setPlace] = useState(0)
  const still = useReducedMotion()
  const turn = useSpring(0, { stiffness: 260, damping: 21 })
  const from = useRef(0)
  const index = ((place % slides.length) + slides.length) % slides.length

  const go = (to: number): void => {
    // The wheel never runs back through every slide to reach the first one.
    if (still) turn.jump(-to * step)
    else turn.set(-to * step)
    if (to === place) return
    setPlace(to)
    onIndexChange?.(((to % slides.length) + slides.length) % slides.length)
  }
  const key = (e: KeyboardEvent): void => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!by) return
    e.preventDefault()
    go(place + by)
  }

  return (
    <div role="group" aria-roledescription="carousel" aria-label={label} onKeyDown={key} className={`w-[300px] ${className}`}>
      <motion.div
        onPanStart={() => (from.current = turn.get())}
        onPan={(_, info) => turn.jump(from.current + info.offset.x * 0.36)}
        onPanEnd={(_, info) => go(Math.round(-(from.current + (info.offset.x + info.velocity.x * 0.14) * 0.36) / step))}
        className="relative h-[232px] cursor-grab touch-pan-y overflow-hidden mask-[linear-gradient(90deg,transparent,#000_9%,#000_91%,transparent)] select-none active:cursor-grabbing"
      >
        <motion.div style={{ rotate: turn, left: CENTRE.x - 268, top: CENTRE.y - 268 }} className="absolute size-[536px] rounded-full bg-primary">
          {NOTCHES.map((a) => <span key={a} aria-hidden style={{ transform: `rotate(${a}deg) translateY(-260px)` }} className="absolute top-1/2 left-1/2 -mt-1 -ml-[3px] h-2 w-1.5 rounded-[1px] bg-primary-foreground/45" />)}
          {slides.map((slide, i) => <Frame key={slide.id} i={i} step={step} turn={turn} active={i === index}>{slide.content}</Frame>)}
        </motion.div>
        <span aria-hidden className="pointer-events-none absolute top-[38px] left-[78px] h-[108px] w-[144px] rounded-xl border-[3px] border-primary-foreground" />
      </motion.div>
      <div className="mt-4 flex items-center justify-between">
        {([[-1, "Previous", "M15 5l-7 7 7 7"], [1, "Next", "M9 5l7 7-7 7"]] as const).map(([by, name, d], i) => (
          <button key={name} type="button" aria-label={name} onClick={() => go(place + by)} className={`grid size-11 place-items-center rounded-lg border border-border bg-card transition-[scale] duration-150 active:scale-[0.93] ${i ? "order-3" : ""}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
          </button>
        ))}
        <p aria-live="polite" className="order-2 text-center leading-5"><span className="block font-semibold">{slides[index]!.label}</span><span className="text-sm text-muted-foreground tabular-nums">{index + 1} of {slides.length}</span></p>
      </div>
    </div>
  )
}
