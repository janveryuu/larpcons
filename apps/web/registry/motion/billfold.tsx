"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"

export type BillfoldCard = {
  id: string
  name: string
  /** Last digits, printed on the front */
  digits: string
  holder?: string
  /** Any CSS background */
  background: string
  ink?: string
}

const svg = (filter: string, size: number): string =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><filter id="a" x="0" y="0" width="100%" height="100%">${filter}</filter><rect width="100%" height="100%" filter="url(#a)"/></svg>`)}`
const light = (scale: number, height: number): string => `<feDiffuseLighting surfaceScale="${scale}" lighting-color="#fff" diffuseConstant="1.15"><feDistantLight azimuth="235" elevation="${height}"/></feDiffuseLighting>`
// Drawn by the browser, so there is no picture to download.
const MATERIALS = {
  leather: { grain: svg(`<feTurbulence type="turbulence" baseFrequency=".16 .2" numOctaves="3" seed="8" stitchTiles="stitch"/>${light(1.1, 58)}`, 220), stitch: true },
  canvas: { grain: `repeating-linear-gradient(0deg, #0003 0 1px, #fff2 1px 2px, #0000 2px 4px), repeating-linear-gradient(90deg, #0003 0 1px, #fff2 1px 2px, #0000 2px 4px)`, stitch: true },
  aluminium: { grain: svg(`<feTurbulence type="fractalNoise" baseFrequency=".004 .9" numOctaves="2" seed="3" stitchTiles="stitch"/>${light(0.9, 60)}`, 260), stitch: false },
}

// The grain is slow to work out, so it is drawn once and kept as a picture for every wallet on the page.
const kept = new Map<string, string>()
const waiting = new Set<() => void>()
function bake(art: string): void {
  if (kept.has(art)) return
  kept.set(art, "none")
  const image = new Image()
  image.onload = () => {
    const canvas = document.createElement("canvas")
    canvas.width = image.width
    canvas.height = image.height
    canvas.getContext("2d")!.drawImage(image, 0, 0)
    canvas.toBlob((blob) => {
      if (!blob) return
      kept.set(art, `url("${URL.createObjectURL(blob)}")`)
      waiting.forEach((tell) => tell())
    })
  }
  image.src = art
}
const listen = (tell: () => void): (() => void) => {
  waiting.add(tell)
  return () => waiting.delete(tell)
}
function useGrain(art: string): string {
  const drawn = art.startsWith("data:")
  useEffect(() => { if (drawn) bake(art) }, [art, drawn])
  return useSyncExternalStore(listen, () => (drawn ? (kept.get(art) ?? "none") : art), () => (drawn ? "none" : art))
}
const [W, H] = [244, 154]
const CARD = { width: 216, height: 136 }
/** Where each card sits: shut away, on show, and tucked down to let another one past. */
const SHUT = [2, 4, 6]
const SHOW = [-56, -32, -8]
const TUCK = [-6, 4, 14]
/** High enough for a card to clear everything in front of it, and where you hold it. */
const CLEAR = -126
const HAND = 16

type BillfoldProps = {
  cards: BillfoldCard[]
  material?: keyof typeof MATERIALS
  color?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The card in your hand */
  card?: string | null
  onCardChange?: (id: string | null) => void
  label?: string
  className?: string
}

function Hide({ material, color, className = "", thread = true, dark = 0 }: { material: keyof typeof MATERIALS; color: string; className?: string; thread?: boolean; dark?: number }) {
  const { grain: art, stitch } = MATERIALS[material]
  const grain = useGrain(art)
  return (
    <span aria-hidden className={`absolute inset-0 overflow-hidden rounded-[inherit] ${className}`} style={{ background: `color-mix(in srgb, ${color} ${100 - dark}%, #000)` }}>
      <span className="absolute inset-0 opacity-75 mix-blend-multiply" style={{ backgroundImage: grain }} />
      <span className="absolute inset-0 bg-[radial-gradient(120%_90%_at_24%_0%,#ffffff4d,#fff0_56%),linear-gradient(#0000_60%,#0005)]" />
      {stitch && thread ? (
        <svg className="absolute inset-0 size-full"><rect x="7" y="7" width={W - 14} height={H - 14} rx="8" fill="none" stroke="#0007" strokeWidth="2.6" strokeDasharray="7 4.500" /><rect x="7" y="6.300" width={W - 14} height={H - 14} rx="8" fill="none" stroke={`color-mix(in srgb, ${color} 34%, #fff)`} strokeWidth="1.500" strokeDasharray="6 5.500" strokeLinecap="round" /></svg>
      ) : null}
      <span className="absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_#ffffff59,inset_0_-2px_3px_#0006]" />
    </span>
  )
}

type CardProps = { card: BillfoldCard; order: number; place: number; open: boolean; up: boolean; still: boolean; onPress: () => void; onDown: () => void }

function Card({ card, order, place, open, up, still, onPress, onDown }: CardProps) {
  const [back, setBack] = useState(false)
  const [over, setOver] = useState(false)
  const seat = useMotionValue(place)
  // 0 in its pocket, 1 clear of it, 2 in your hand. One number, so it can turn around anywhere on the way.
  const air = useMotionValue(0)
  const y = useTransform([seat, air], ([from, t]: number[]) =>
    t! < 1 ? from! + (CLEAR - from!) * Math.sin((t! * Math.PI) / 2) : CLEAR + ((HAND - CLEAR) * (1 - Math.cos((t! - 1) * Math.PI))) / 2)
  const zIndex = useTransform(air, (t) => (t >= 1 ? 40 : 2 + order))
  const rotate = useTransform(air, [0, 1, 2], [0, 1.5, -3])
  const scale = useTransform(air, [0, 1, 2], [1, 1.02, 1.07])
  const shadow = useTransform(air, [0, 1, 2], [0, 0.35, 1])
  const lift = over && open && !up && !still ? 8 : 0

  useEffect(() => {
    const move = animate(seat, place - lift, still ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30, delay: lift ? 0 : (2 - order) * 0.025 })
    return () => move.stop()
  }, [seat, place, lift, order, still])

  const down = useRef(onDown)
  useEffect(() => { down.current = onDown })
  useEffect(() => {
    const far = Math.abs((up ? 2 : 0) - air.get()) / 2
    if (!far) return
    const move = animate(air, up ? 2 : 0, { duration: still ? 0 : 0.2 + far * 0.42, ease: [0.4, 0, 0.25, 1], onComplete: () => { if (!up) down.current() } })
    return () => move.stop()
  }, [air, up, still])

  const side = useMotionValue(0)
  const turned = up && back
  useEffect(() => {
    const move = animate(side, turned ? 180 : 0, still ? { duration: 0 } : { type: "spring", stiffness: 150, damping: 20 })
    return () => move.stop()
  }, [side, turned, still])

  return (
    <motion.button
      type="button"
      tabIndex={open ? 0 : -1}
      aria-hidden={!open}
      onClick={() => {
        if (up && !back) return setBack(true)
        setBack(false)
        onPress()
      }}
      onPointerEnter={(e) => setOver(e.pointerType === "mouse")}
      onPointerLeave={() => setOver(false)}
      style={{ y, zIndex, rotate, scale, ...CARD, color: card.ink ?? "#fff" }}
      className="absolute top-2 left-[14px] rounded-[calc(4px+var(--radius)*0.6)] outline-offset-3"
    >
      <span className="sr-only">{up ? (back ? "Put back " : "Turn over ") : "Take out "}</span>
      <motion.span aria-hidden style={{ opacity: shadow }} className="absolute inset-x-3 top-8 -bottom-2 rounded-[inherit] bg-black/60 blur-md" />
      {/* The turn has its own depth, so the card never cuts through the leather behind it. */}
      <motion.span style={{ rotateY: side, transformPerspective: 900 }} className="absolute inset-0 rounded-[inherit] [transform-style:preserve-3d]">
        <span className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[inherit] p-3.5 text-left shadow-[0_1px_5px_-1px_#0009,inset_0_1px_0_#ffffff80,inset_0_0_0_1px_#ffffff1f] backface-hidden" style={{ background: card.background }}>
          <span className="flex items-center justify-between text-[14px] leading-none font-semibold">{card.name}<svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" aria-hidden><path d="M7 9a6 6 0 0 1 0 6M12 6.500a11 11 0 0 1 0 11M17 4a16 16 0 0 1 0 16" /></svg></span>
          <span className="flex items-end justify-between text-[13px] leading-none tabular-nums"><span className="grid gap-2"><span aria-hidden className="h-[22px] w-[29px] rounded-[5px] bg-[linear-gradient(135deg,#f8e3a4,#b98b33)] shadow-[inset_0_0_0_1px_#0003,inset_10px_0_0_-9px_#0004,inset_-10px_0_0_-9px_#0004]" />{card.holder}</span><span className="tracking-[0.08em]">•••• {card.digits}</span></span>
        </span>
        <span aria-hidden className="absolute inset-0 overflow-hidden rounded-[inherit] shadow-[inset_0_0_0_1px_#ffffff1f] backface-hidden [transform:rotateY(180deg)]" style={{ background: card.background }}>
          <span className="absolute inset-x-0 top-4 h-7 bg-[linear-gradient(#111,#2b2b2e)]" />
          <span className="absolute top-[58px] left-3.5 flex h-7 w-[150px] items-center justify-end bg-[repeating-linear-gradient(-32deg,#fff_0_4px,#e8e5dc_4px_8px)] px-2 text-[13px] text-[#111] italic tabular-nums">{card.digits.slice(-3)}</span>
          <span className="absolute bottom-3.5 left-3.5 text-[12px] leading-none">Press to put it back</span>
        </span>
      </motion.span>
    </motion.button>
  )
}

/** Opens on its hinge. Lift a card out, turn it over, and it goes back where it came from. */
export function Billfold({ cards, material = "leather", color = "#8d3b2a", open: givenOpen, defaultOpen = false, onOpenChange, card: givenCard, onCardChange, label = "Wallet", className = "" }: BillfoldProps) {
  const still = Boolean(useReducedMotion())
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const [ownCard, setOwnCard] = useState<string | null>(null)
  const wantOpen = givenOpen ?? ownOpen
  const want = wantOpen ? (givenCard === undefined ? ownCard : givenCard) : null
  // The card that is really out of its pocket. The next one waits for it, and so does the cover.
  const [out, setOut] = useState<string | null>(null)
  if (out === null && want !== null) setOut(want)
  const open = wantOpen || out !== null

  const take = (id: string | null): void => { setOwnCard(id); onCardChange?.(id) }
  const setOpen = (next: boolean): void => { setOwnOpen(next); onOpenChange?.(next); if (!next && want) take(null) }
  const turn = useMotionValue(open ? -152 : 0)
  // The cover darkens as it faces away from the light.
  const shade = useTransform(turn, [-152, -90, -40, 0], [0, 0.55, 0.2, 0])
  useEffect(() => {
    const move = animate(turn, open ? -152 : 0, still ? { duration: 0 } : { type: "spring", stiffness: 120, damping: open ? 17 : 22 })
    return () => move.stop()
  }, [turn, open, still])

  return (
    <div role="group" aria-label={label} onKeyDown={(e) => { if (e.key === "Escape" && want) take(null) }} className={`relative ${className}`} style={{ width: W + 16, height: 372 }}>
      <motion.div initial={false} animate={{ y: open ? 82 : 109 }} transition={still ? { duration: 0 } : { type: "spring", stiffness: 230, damping: 27 }} className="absolute left-2" style={{ width: W, height: H }}>
        <span className="absolute inset-0 rounded-[calc(6px+var(--radius)*0.9)] shadow-[0_26px_40px_-20px_#000b]"><Hide material={material} color={color} dark={34} /></span>
        {cards.slice(0, 3).map((card, i) => (
          <Card key={card.id} card={card} order={i} open={open} still={still} up={out === card.id && want === card.id} place={(!open ? SHUT : out ? TUCK : SHOW)[i]!} onPress={() => take(want === card.id ? null : card.id)} onDown={() => setOut((now) => (now === card.id ? null : now))} />
        ))}
        {/* The pocket in front of the cards. Pressing it reaches the card behind. */}
        <span aria-hidden className="pointer-events-none absolute inset-0 z-10 drop-shadow-[0_-1px_2px_#0006]"><span className="absolute inset-0 rounded-[calc(6px+var(--radius)*0.9)] [clip-path:path('M0_52H78C90_52_92_72_104_72H140C152_72_154_52_166_52H244V154H0Z')]"><Hide material={material} color={color} dark={8} /></span></span>
        <motion.button
          type="button"
          aria-expanded={wantOpen}
          aria-label={wantOpen ? `Close ${label.toLowerCase()}` : `Open ${label.toLowerCase()}`}
          onClick={() => setOpen(!wantOpen)}
          style={{ rotateX: turn, transformPerspective: 1300, transformOrigin: "50% 100%" }}
          className="absolute inset-0 z-20 rounded-[calc(6px+var(--radius)*0.9)] outline-offset-4 [transform-style:preserve-3d]"
        >
          <span className="absolute inset-0 rounded-[inherit] backface-hidden"><Hide material={material} color={color} /><span aria-hidden className="absolute right-6 bottom-6 size-7 rounded-full bg-[radial-gradient(circle_at_35%_28%,#fff,#d9b566_38%,#7d5a1a)] shadow-[0_2px_4px_#0008]" /><motion.span aria-hidden style={{ opacity: shade }} className="absolute inset-0 rounded-[inherit] bg-black" /></span>
          <span className="absolute inset-0 rounded-[inherit] backface-hidden [transform:rotateX(180deg)]"><Hide material={material} color={color} dark={22} /><motion.span aria-hidden style={{ opacity: shade }} className="absolute inset-0 rounded-[inherit] bg-black" /></span>
        </motion.button>
      </motion.div>
    </div>
  )
}
