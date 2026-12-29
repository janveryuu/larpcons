"use client"

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"

const FOILS = {
  emerald: ["#0b7a5a", "#7bf06a", "#053b46"],
  cobalt: ["#2f4dff", "#78d7ff", "#120a52"],
  ember: ["#ff4a1c", "#ffc24a", "#5c0a18"],
  rose: ["#ff4f8b", "#ffc7a1", "#5a0b3c"],
  gold: ["#c98a12", "#fff0a8", "#4a2606"],
} as const

export type FoilCard = {
  id: string
  label: string
  value: string
  unit?: string
  note?: string
  tag?: string
  /** A named foil, or your own three colours: body, light, shade */
  foil?: keyof typeof FOILS | readonly [string, string, string]
}

type CardProps = { card: FoilCard; offset: number; onPick: () => void; onSwipe: (way: 1 | -1) => void; width: number }

function Card({ card, offset, onPick, onSwipe, width }: CardProps) {
  const still = useReducedMotion()
  const front = offset === 0
  const [body, light, shade] = typeof card.foil === "object" ? card.foil : FOILS[card.foil ?? "cobalt"]
  // Where the light falls on the card, 0 to 100 in both directions.
  const x = useMotionValue(30)
  const y = useMotionValue(18)
  const turn = { stiffness: 260, damping: 24 }
  // Set after the first paint, so the server and the browser agree on the markup.
  const tilt = useMotionValue(offset === 0 ? 1 : 0)
  const rotateY = useSpring(useTransform(() => (x.get() * 0.32 - 16) * tilt.get()), turn)
  const rotateX = useSpring(useTransform(() => (12 - y.get() * 0.24) * tilt.get()), turn)
  const angle = useTransform(() => x.get() * 2.6 + y.get() * 1.4)
  const spot = useMotionTemplate`${x}% ${y}%`
  const sheen = useMotionTemplate`conic-gradient(from ${angle}deg at ${spot}, #fff0 0deg, #ffffffb0 24deg, #fff0 58deg, #ffffff38 118deg, #fff0 160deg, #ffffff80 214deg, #fff0 262deg, #ffffff30 318deg, #fff0 360deg)`
  const glow = useMotionTemplate`radial-gradient(circle at ${spot}, #ffffffb8, #ffffff24 34%, #fff0 62%)`
  const near = useMotionTemplate`radial-gradient(circle at ${spot}, #000 4%, #0005 38%, #0000 74%)`
  const start = useRef<number | null>(null)

  // Light runs across a card as it comes to the front, and back to its corner afterwards.
  useEffect(() => {
    tilt.set(front && !still ? 1 : 0)
    if (still) return
    const run = front ? animate(x, [-10, 92, 30], { duration: 1.5, ease: [0.3, 0, 0.2, 1] }) : animate(x, 30, { duration: 0.4 })
    return () => run.stop()
  }, [front, still, tilt, x])

  const move = (e: PointerEvent<HTMLElement>): void => {
    if (!front) return
    const box = e.currentTarget.getBoundingClientRect()
    x.set(Math.min(100, Math.max(0, ((e.clientX - box.left) / box.width) * 100)))
    y.set(Math.min(100, Math.max(0, ((e.clientY - box.top) / box.height) * 100)))
  }
  const rest = (): void => {
    animate(x, 30, { duration: 0.6 })
    animate(y, 18, { duration: 0.6 })
  }
  const up = (e: PointerEvent): void => {
    const pulled = start.current === null ? 0 : e.clientX - start.current
    start.current = null
    if (Math.abs(pulled) > 44) onSwipe(pulled < 0 ? 1 : -1)
    else if (!front) onPick()
    if (e.pointerType !== "mouse") rest()
  }

  return (
    <motion.button
      type="button"
      aria-current={front || undefined}
      onPointerDown={(e) => { start.current = e.clientX }}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => { start.current = null; rest() }}
      onPointerLeave={rest}
      onClick={(e) => e.detail === 0 && onPick()}
      initial={false}
      animate={{ x: offset * width * 0.5, y: Math.abs(offset) * 12, rotate: offset * 7, scale: front ? 1 : 0.88 }}
      transition={still ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 24 }}
      style={{ width, height: width * 0.92, marginLeft: -width / 2, zIndex: 3 - Math.abs(offset), transformPerspective: 900, rotateX, rotateY, touchAction: "pan-y" }}
      className="absolute top-3 left-1/2 cursor-pointer rounded-[calc(var(--radius)*1.7)] text-left text-white outline-offset-4 select-none"
    >
      <span className="absolute inset-0 overflow-hidden rounded-[inherit] shadow-[0_22px_40px_-18px_#000a]" style={{ background: `radial-gradient(90% 80% at 12% 0%, ${light}, transparent 62%), radial-gradient(110% 90% at 100% 100%, ${body}, transparent 70%), linear-gradient(150deg, ${body}, ${shade})` }}>
        <motion.span aria-hidden className="absolute inset-0 mix-blend-overlay" style={{ background: sheen }} />
        {/* Fine engraved rings. They only show where the light is. */}
        <motion.span aria-hidden className="absolute inset-0" style={{ maskImage: near, background: "repeating-radial-gradient(circle at 104% 118%, #ffffff66 0 0.7px, #fff0 0.9px 5px), repeating-radial-gradient(circle at -12% 64%, #ffffff40 0 0.6px, #fff0 0.8px 6px)" }} />
        <motion.span aria-hidden className="absolute inset-0 mix-blend-soft-light" style={{ background: glow }} />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(#0000_46%,#0006)]" />
        <span aria-hidden className="absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_#ffffffa0,inset_0_0_0_1px_#ffffff30]" />
      </span>
      <span className="relative flex h-full flex-col p-[8%] [text-shadow:0_1px_2px_#0006]">
        <span className="flex items-start justify-between gap-2 text-[14px] leading-5 font-medium">
          {card.label}
          {card.tag ? <span className="rounded-full bg-black/35 px-2 text-[12px] leading-5 font-semibold">{card.tag}</span> : null}
        </span>
        <span className="mt-1.5 text-[46px] leading-none font-semibold tracking-[-0.04em] tabular-nums">{card.value}{card.unit ? <span className="ml-1 text-[18px] tracking-normal">{card.unit}</span> : null}</span>
        {card.note ? <span className="mt-auto max-w-[20ch] text-[14px] leading-[1.35] font-medium">{card.note}</span> : null}
      </span>
    </motion.button>
  )
}

type FoilCardsProps = {
  cards: FoilCard[]
  /** The card in front. Leave it out and the stack keeps it */
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  /** Width of one card in pixels */
  width?: number
  label?: string
  className?: string
}

/** Numbers printed on metal foil. The light follows your pointer, and the next card is one swipe away. */
export function FoilCards({ cards, index: given, defaultIndex = 0, onIndexChange, width = 196, label = "Cards", className = "" }: FoilCardsProps) {
  const [own, setIndex] = useState(defaultIndex)
  const index = given ?? own
  const go = (next: number): void => {
    const to = (next + cards.length) % cards.length
    setIndex(to)
    onIndexChange?.(to)
  }
  const key = (e: KeyboardEvent): void => {
    const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!way) return
    e.preventDefault()
    go(index + way)
  }
  return (
    <div role="group" aria-label={label} onKeyDown={key} className={`relative ${className}`} style={{ width: width * 1.86, maxWidth: "100%", height: width * 0.92 + 30 }}>
      {cards.map((card, i) => {
        const half = Math.floor(cards.length / 2)
        const offset = ((i - index + half + cards.length) % cards.length) - half
        return Math.abs(offset) > 1 ? null : <Card key={card.id} card={card} offset={offset} width={width} onPick={() => go(i)} onSwipe={(way) => go(index + way)} />
      })}
    </div>
  )
}
