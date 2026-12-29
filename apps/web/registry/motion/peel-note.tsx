"use client"

import { useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref, type RefObject } from "react"
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, type PanInfo } from "motion/react"

const S = 208
const REST = S - 20
type Point = [x: number, y: number]
const SQUARE: Point[] = [[0, 0], [S, 0], [S, S], [0, S]]

/** The part of the note on one side of the fold line n·p = d */
function cut(nx: number, ny: number, d: number, side: 1 | -1): string {
  const out: Point[] = []
  SQUARE.forEach((a, i) => {
    const b = SQUARE[(i + 1) % 4]!
    const from = (a[0] * nx + a[1] * ny - d) * side
    const to = (b[0] * nx + b[1] * ny - d) * side
    if (from >= 0) out.push(a)
    if (from * to < 0) {
      const t = from / (from - to)
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    }
  })
  return out.length ? `polygon(${out.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})` : "polygon(0 0)"
}

const TONES = ["#ffe04a", "#ff9db4", "#8edcff", "#a8e88a"]

type NoteProps = { children: ReactNode; label: string; tone: number; depth: number; colors: string[]; peelRef: RefObject<(() => void) | null>; onGone: () => void }

function Note({ children, label, tone, depth, colors, peelRef, onGone }: NoteProps) {
  const x = useMotionValue(REST)
  const y = useMotionValue(REST)
  const front = useRef<HTMLDivElement>(null)
  const flap = useRef<HTMLDivElement>(null)
  const dragged = useRef(false)
  const leaving = useRef(false)
  const still = useReducedMotion()
  const bg = colors[tone % colors.length]!

  // The corner folds to wherever the finger is: the fold is halfway, at a right angle to the pull.
  const paint = (): void => {
    const px = Math.min(x.get(), S - 1)
    const py = Math.min(y.get(), S - 1)
    const length = Math.hypot(S - px, S - py)
    const nx = (S - px) / length
    const ny = (S - py) / length
    const d = (nx * (S + px) + ny * (S + py)) / 2
    if (front.current) front.current.style.clipPath = cut(nx, ny, d, -1)
    if (!flap.current) return
    const edge = d - ((nx + ny) * S) / 2 + (Math.abs(nx) + Math.abs(ny)) * (S / 2)
    const s = flap.current.style
    s.clipPath = cut(nx, ny, d, 1)
    s.transform = `matrix(${1 - 2 * nx * nx},${-2 * nx * ny},${-2 * nx * ny},${1 - 2 * ny * ny},${2 * d * nx},${2 * d * ny})`
    // Paper turned over: dark in the bend, a band of light where it curves up, then its duller back.
    const mix = (amount: number, other = "#3a2a00"): string => `color-mix(in srgb, ${bg} ${100 - amount}%, ${other})`
    s.background = `linear-gradient(${Math.atan2(nx, -ny)}rad, ${mix(42)} ${edge}px, ${mix(12)} ${edge + 7}px, ${mix(62, "#fff")} ${edge + 20}px, ${mix(10)} ${edge + 52}px, ${mix(20)})`
  }
  useMotionValueEvent(x, "change", paint)
  useMotionValueEvent(y, "change", paint)
  useEffect(paint)

  const to = (px: number, py: number): void => {
    const spring = still ? { duration: 0 } : ({ type: "spring", duration: 0.5, bounce: 0.2 } as const)
    animate(x, px, spring)
    animate(y, py, spring)
  }
  const leave = async (slow = false): Promise<void> => {
    if (leaving.current) return
    leaving.current = true
    const move = { duration: still ? 0 : slow ? 0.95 : 0.42, ease: slow ? ([0.5, 0, 0.6, 0.9] as const) : ([0.45, 0, 0.75, 0.6] as const) }
    animate(y, -S * 0.75, move)
    await animate(x, -S * 1.05, move)
    onGone()
  }
  const end = (_: unknown, info: PanInfo): void => {
    const far = Math.hypot(S - x.get(), S - y.get()) > S * 0.95
    if (far || info.velocity.x + info.velocity.y < -900) void leave()
    else to(REST, REST)
  }

  const top = depth === 0
  useEffect(() => {
    if (!top) return
    peelRef.current = () => void leave(true)
    return () => { peelRef.current = null }
  })
  return (
    <motion.li
      initial={{ rotate: 0, opacity: 0 }}
      animate={{ rotate: [0, 2.4, -2][depth] ?? 0, opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ type: "spring", duration: 0.5, bounce: 0.2 }}
      style={{ zIndex: 5 - depth }}
      inert={!top}
      className="absolute inset-0"
    >
      <div className="absolute inset-0 [filter:drop-shadow(0_1px_1px_#0004)_drop-shadow(0_12px_9px_#0005)]"><div ref={front} style={{ background: `linear-gradient(180deg,#0000001f,#0000 30px), linear-gradient(155deg,#ffffff70,#fff0 46%,#0000001c), ${bg}` }} className="absolute inset-0 rounded-[2px] p-5 pt-7 text-[21px] leading-[1.3] font-medium tracking-[-0.01em] text-[#2b230c]">{children}</div></div>
      <div aria-hidden className="pointer-events-none absolute inset-0 drop-shadow-[-3px_-1px_5px_rgb(0_0_0/0.42)]">
        <div ref={flap} className="absolute inset-0 origin-top-left rounded-[2px]" />
      </div>
      {top ? (
        <motion.button
          type="button"
          aria-label={label}
          onPointerEnter={(e) => e.pointerType === "mouse" && !leaving.current && to(S - 44, S - 38)}
          onPointerLeave={() => !dragged.current && !leaving.current && to(REST, REST)}
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && to(S - 44, S - 38)}
          onBlur={() => !leaving.current && to(REST, REST)}
          onPointerDown={() => (dragged.current = false)}
          onPanStart={() => (dragged.current = true)}
          onPan={(_, info) => {
            if (leaving.current) return
            x.jump(REST + info.offset.x)
            y.jump(REST + info.offset.y)
          }}
          onPanEnd={end}
          onClick={(e) => { if (!dragged.current || !e.detail) void leave() }}
          className="absolute right-0 bottom-0 size-18 cursor-grab touch-none rounded-md active:cursor-grabbing"
        />
      ) : null}
    </motion.li>
  )
}

export type PeelHandle = { /** Takes the top note off, slowly */ peel: () => void }

type PeelNoteProps = {
  notes: { id: string; content: ReactNode }[]
  onDismiss?: (id: string) => void
  /** Shown once every note is gone */
  empty?: ReactNode
  /** Name of the corner button. Default Peel off this note. */
  label?: string
  /** Paper colours, used in turn */
  colors?: string[]
  ref?: Ref<PeelHandle>
  className?: string
}

/** Sticky notes that fold where you pull them. Pull far enough and they come off. */
export function PeelNote({ notes, onDismiss, empty, label = "Peel off this note", colors = TONES, ref, className = "" }: PeelNoteProps) {
  const peel = useRef<(() => void) | null>(null)
  useImperativeHandle(ref, () => ({ peel: () => peel.current?.() }))
  const [gone, setGone] = useState<string[]>([])
  const rest = notes.filter((n) => !gone.includes(n.id))
  return (
    <div className={`relative ${className}`} style={{ width: S, height: S }}>
      {rest.length ? (
        <ul aria-live="polite" className="absolute inset-0">
          {rest.slice(0, 3).map((note, i) => (
            <Note key={note.id} tone={notes.indexOf(note)} depth={i} colors={colors} peelRef={peel} label={label} onGone={() => { setGone((all) => [...all, note.id]); onDismiss?.(note.id) }}>
              {note.content}
            </Note>
          ))}
        </ul>
      ) : <div className="absolute inset-0 grid place-items-center text-center">{empty}</div>}
    </div>
  )
}
