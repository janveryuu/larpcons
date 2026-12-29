"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { motion, useReducedMotion } from "motion/react"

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
const REST = [34, 18, 2]
const OPEN = [-62, -36, -10]

type BillfoldProps = {
  cards: BillfoldCard[]
  material?: keyof typeof MATERIALS
  color?: string
  defaultOpen?: boolean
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

/** Opens on its hinge. Lift a card out, turn it over, and it goes back where it came from. */
export function Billfold({ cards, material = "leather", color = "#8d3b2a", defaultOpen = false, label = "Wallet", className = "" }: BillfoldProps) {
  const still = useReducedMotion()
  const [open, setOpen] = useState(defaultOpen)
  const [out, setOut] = useState<string | null>(null)
  // 0 in its pocket, 1 lifted clear of it, 2 in front of the wallet. It passes through 1 both ways.
  const [stage, setStage] = useState(0)
  const [goal, setGoal] = useState(0)
  const [back, setBack] = useState(false)
  const waiting = useRef<string | null>(null)
  const shown = cards.slice(0, 3)

  useEffect(() => {
    if (stage === goal) return
    const timer = setTimeout(() => {
      const next = still ? goal : stage + Math.sign(goal - stage)
      setStage(next)
      if (next) return
      setOut(waiting.current)
      if (waiting.current) setGoal(2)
      waiting.current = null
    }, still ? 0 : stage === 0 ? 10 : 210)
    return () => clearTimeout(timer)
  }, [goal, stage, still])

  const putBack = (then: string | null = null): void => {
    waiting.current = then
    setBack(false)
    setGoal(0)
  }
  const press = (id: string): void => {
    if (!open) return setOpen(true)
    if (out && out !== id) return putBack(id)
    if (!out) {
      setOut(id)
      return setGoal(2)
    }
    if (goal === 0) return setGoal(2)
    if (back) putBack()
    else setBack(true)
  }
  const spring = still ? { duration: 0 } : { type: "spring" as const, stiffness: 230, damping: 25 }

  return (
    <div role="group" aria-label={label} className={`relative ${className}`} style={{ width: W + 16, height: 366, perspective: 1300 }}>
      <motion.div initial={false} animate={{ y: open ? 76 : 100 }} transition={spring} className="absolute left-2 [transform-style:preserve-3d]" style={{ width: W, height: H }}>
        <span className="absolute inset-0 rounded-[calc(6px+var(--radius)*0.9)] shadow-[0_26px_40px_-20px_#000b]"><Hide material={material} color={color} dark={34} /></span>
        {shown.map((card, i) => {
          const mine = out === card.id
          const at = mine ? stage : 0
          const ink = card.ink ?? "#fff"
          return (
            <motion.button
              key={card.id}
              type="button"
              tabIndex={open ? 0 : -1}
              aria-hidden={!open}
              onClick={() => press(card.id)}
              initial={false}
              animate={{ y: at === 2 ? 6 : at === 1 ? -152 : open ? OPEN[i] : REST[i], rotate: at === 2 ? -3 : at === 1 ? 1 : 0, scale: at === 2 ? 1.07 : 1 }}
              whileHover={open && !at && !still ? { y: OPEN[i]! - 9 } : undefined}
              transition={still ? { duration: 0 } : at === 1 ? { duration: 0.21, ease: [0.3, 0, 0.4, 1] } : { type: "spring", stiffness: 260, damping: 24, delay: open && !out ? (2 - i) * 0.04 : 0 }}
              style={{ zIndex: at === 2 ? 40 : 2 + i, width: 216, height: 136, color: ink, transformStyle: "preserve-3d" }}
              className="absolute top-2 left-[14px] rounded-[calc(4px+var(--radius)*0.6)] outline-offset-3"
            >
              <span className="sr-only">{mine && goal === 2 ? (back ? "Put back " : "Turn over ") : "Take out "}</span>
              <motion.span initial={false} animate={{ rotateY: mine && back ? 180 : 0 }} transition={still ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 20 }} className="absolute inset-0 rounded-[inherit] [transform-style:preserve-3d]">
                <span className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[inherit] p-3.5 text-left shadow-[0_2px_8px_-2px_#0009,inset_0_1px_0_#ffffff80,inset_0_0_0_1px_#ffffff1f] backface-hidden" style={{ background: card.background }}>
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
        })}
        {/* The pocket in front of the cards */}
        <span aria-hidden className="absolute inset-0 z-10 rounded-[calc(6px+var(--radius)*0.9)] [clip-path:path('M0_52H78C90_52_92_72_104_72H140C152_72_154_52_166_52H244V154H0Z')]"><Hide material={material} color={color} dark={8} /></span>
        <motion.button
          type="button"
          aria-expanded={open}
          aria-label={open ? `Close ${label.toLowerCase()}` : `Open ${label.toLowerCase()}`}
          onClick={() => { if (open && out) putBack(); setOpen(!open) }}
          initial={false}
          animate={{ rotateX: open ? -152 : 0 }}
          transition={still ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 17 }}
          style={{ transformOrigin: "50% 100%" }}
          className="absolute inset-0 z-20 rounded-[calc(6px+var(--radius)*0.9)] outline-offset-4 [transform-style:preserve-3d]"
        >
          <span className="absolute inset-0 rounded-[inherit] backface-hidden"><Hide material={material} color={color} /><span aria-hidden className="absolute right-6 bottom-6 size-7 rounded-full bg-[radial-gradient(circle_at_35%_28%,#fff,#d9b566_38%,#7d5a1a)] shadow-[0_2px_4px_#0008]" /></span>
          <span className="absolute inset-0 rounded-[inherit] backface-hidden [transform:rotateX(180deg)]"><Hide material={material} color={color} dark={22} /></span>
        </motion.button>
      </motion.div>
    </div>
  )
}
