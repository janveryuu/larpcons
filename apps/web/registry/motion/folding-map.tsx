"use client"

import { useEffect, useState } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react"

export type MapStop = {
  id: string
  name: string
  /** A time, a distance or an address */
  note: string
  /** Where it is on the map, from 0 to 100 */
  x: number
  y: number
}

const [W, H, FOLDS] = [320, 236, 4]
const LEAF = W / FOLDS

/** An invented town: blocks, a river with two bridges, a park and a square. */
// Streets and trees are worked out once, as plain lines and dots. Fill patterns would look the same and paint far slower.
const round = (n: number): number => Math.round(n * 10) / 10
const [COS, SIN] = [Math.cos((-14 * Math.PI) / 180), Math.sin((-14 * Math.PI) / 180)]
const turned = (x: number, y: number): string => `${round(x * COS - y * SIN)} ${round(x * SIN + y * COS)}`
const STREETS = [...Array.from({ length: 16 }, (_, i) => `M${turned(-70, i * 21)}L${turned(400, i * 21)}`), ...Array.from({ length: 16 }, (_, i) => `M${turned(i * 27 - 54, -20)}L${turned(i * 27 - 54, 340)}`)].join("")
/** Dots inside a four sided park. Each is a line of no length with a round end. */
const trees = (park: [number, number][]): string => {
  const out: string[] = []
  for (let y = 4; y < 236; y += 9) for (let x = 4 + (y % 2) * 5; x < 320; x += 10) {
    const inside = park.every(([ax, ay], i) => { const [bx, by] = park[(i + 1) % 4]!; const long = Math.hypot(bx - ax, by - ay); return ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / long > 4 })
    if (inside) out.push(`M${x} ${y}h0`)
  }
  return out.join("")
}
const TREES = trees([[22, 26], [88, 10], [105, 68], [41, 88]]) + trees([[232, 176], [290, 161], [302, 206], [244, 222]])

function Town() {
  return (
    <svg viewBox="0 0 320 236" width={W} height={H} className="block">
      <path d="M0 0H320V236H0z" fill="#eaddc0" />
      <path d="M196 0H320V74L236 92z" fill="#e4d2ad" /><path d={STREETS} fill="none" stroke="#fffdf6" strokeWidth="3.600" />
      <path d="M22 26 88 10l17 58-64 20z" fill="#a9cf8f" /><path d="M34 74Q58 40 92 24" fill="none" stroke="#f3ead2" strokeWidth="2.500" />
      <path d="M232 176l58-15 12 45-58 16z" fill="#a9cf8f" /><path d={TREES} fill="none" stroke="#7fae67" strokeWidth="5" strokeLinecap="round" />
      <path d="M-10 158C40 134 84 176 132 146S196 78 250 104s52 20 84 0" fill="none" stroke="#d6c69e" strokeWidth="37" />
      <path d="M-10 158C40 134 84 176 132 146S196 78 250 104s52 20 84 0" fill="none" stroke="#7cc3de" strokeWidth="32" />
      <path d="M-10 153C40 129 84 171 132 141S196 73 250 99s52 20 84 0" fill="none" stroke="#a5dbed" strokeWidth="4" strokeDasharray="34 18 12 26" />
      <path d="M-6 116 128 82 206 236M128 82 160-6M206 236 330 134M52 240 34 122" fill="none" stroke="#cda768" strokeWidth="9.500" />
      <path d="M-6 116 128 82 206 236M128 82 160-6M206 236 330 134M52 240 34 122" fill="none" stroke="#ffd978" strokeWidth="6.500" />
      <circle cx="128" cy="82" r="11" fill="#ffd978" stroke="#cda768" strokeWidth="1.500" /><circle cx="128" cy="82" r="4.500" fill="#a9cf8f" />
      {[[178, 26, -14], [205, 40, -14], [62, 196, -14], [96, 206, -14], [262, 40, -14], [148, 208, -14]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><rect x="-8" y="-6" width="18" height="13" rx="1.500" fill="#d3b98a" /><rect x="-8" y="-8" width="18" height="13" rx="1.500" fill="#f6ebd0" /></g>)}
      <g fontSize="9" fontWeight="600" fill="#5b4a2b"><text transform="translate(41 58) rotate(-15)">Fern Park</text><text transform="translate(16 153) rotate(-5)" fill="#1d5a75" fontStyle="italic">River Oro</text><text transform="translate(248 200) rotate(-15)">The Green</text></g>
    </svg>
  )
}

/** One leaf. Even ones hinge on their left edge and odd ones on their right, so the paper folds like a fan. */
function Leaf({ i, fold }: { i: number; fold: MotionValue<number> }) {
  const odd = i % 2 === 1
  const rad = Math.PI / 180
  const x = useTransform(fold, (f) => {
    const wide = LEAF * Math.cos(f * rad)
    return (W - wide * FOLDS) / 2 + (odd ? (i + 1) * wide - LEAF : i * wide)
  })
  const rotateY = useTransform(fold, (f) => (odd ? -f : f))
  const shade = useTransform(fold, [0, 74], odd ? [0, 0.12] : [0, 0.62])
  const glow = useTransform(fold, [0, 40, 74], odd ? [0, 0.4, 0.2] : [0, 0, 0])
  return (
    <motion.span className="absolute inset-y-0 left-0 block overflow-hidden" style={{ width: LEAF + 0.6, x, rotateY, transformOrigin: odd ? "100% 50%" : "0% 50%", borderRadius: i === 0 ? "3px 0 0 3px" : i === FOLDS - 1 ? "0 3px 3px 0" : 0 }}>
      <span className="absolute inset-y-0" style={{ left: -i * LEAF }}><Town /></span>
      {/* The crease stays in the paper after it is opened */}
      <span className="absolute inset-0" style={{ background: odd ? "linear-gradient(90deg,#0000 70%,#5a431433),linear-gradient(90deg,#fff8 0,#fff0 14%)" : "linear-gradient(90deg,#5a431426,#0000 24% 78%,#fff5)" }} />
      <motion.span className="absolute inset-0 bg-[#1d1202]" style={{ opacity: shade }} />
      <motion.span className="absolute inset-0 bg-white" style={{ opacity: glow }} />
    </motion.span>
  )
}

type FoldingMapProps = {
  /** In the order you visit them */
  stops: MapStop[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The stop you are at, or going to */
  stop?: string
  onStopChange?: (id: string) => void
  title: string
  className?: string
}

/** A paper map that folds like the real thing. Open it, and a red thread joins the stops. */
export function FoldingMap({ stops, open: givenOpen, defaultOpen = true, onOpenChange, stop: givenStop, onStopChange, title, className = "" }: FoldingMapProps) {
  const still = Boolean(useReducedMotion())
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const [ownStop, setOwnStop] = useState(stops[0]!.id)
  const open = givenOpen ?? ownOpen
  const at = Math.max(0, stops.findIndex((s) => s.id === (givenStop ?? ownStop)))
  const here = stops[at]!
  const fold = useMotionValue(open ? 0 : 74)
  useEffect(() => {
    const move = animate(fold, open ? 0 : 74, still ? { duration: 0 } : open ? { type: "spring", stiffness: 74, damping: 12 } : { type: "spring", stiffness: 110, damping: 20, delay: 0.16 })
    return () => move.stop()
  }, [fold, open, still])
  const shadow = useTransform(fold, (f) => Math.cos((f * Math.PI) / 180))

  const pin = (s: MapStop): [number, number] => [(s.x / 100) * W, (s.y / 100) * H]
  // The thread sags a little between pins.
  const thread = stops.slice(1).map((s, i) => { const [x1, y1] = pin(stops[i]!), [x2, y2] = pin(s); return `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 13} ${x2} ${y2}` })
  const pick = (next: string): void => { setOwnStop(next); onStopChange?.(next) }
  return (
    <section aria-label={title} className={`w-[320px] select-none ${className}`}>
      <div className="relative" style={{ height: H }}>
        <motion.span aria-hidden className="absolute inset-x-3 top-8 -bottom-2 bg-black/55 blur-xl" style={{ scaleX: shadow }} />
        {/* One viewpoint for all four leaves, so their edges meet */}
        <span aria-hidden className="absolute inset-0" style={{ perspective: 1000 }}>{Array.from({ length: FOLDS }, (_, i) => <Leaf key={i} i={i} fold={fold} />)}</span>
        <motion.svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 size-full overflow-visible" initial={false} animate={{ opacity: open ? 1 : 0 }} transition={{ duration: 0.12, delay: open && !still ? 0.35 : 0 }}>
          {thread.map((d, i) => (
            <g key={i}>
              <path d={d} transform="translate(1 3)" fill="none" stroke="#3a240055" strokeWidth="2.600" pathLength={1} strokeDasharray="1" strokeDashoffset={i < at ? 0 : 1} className="transition-[stroke-dashoffset] duration-500" />
              <path d={d} fill="none" stroke="#6b5c40" strokeOpacity=".55" strokeWidth="1.600" strokeDasharray="3 4" />
              <motion.path d={d} fill="none" stroke="#e02b12" strokeWidth="2.600" strokeLinecap="round" initial={false} animate={{ pathLength: open && i < at ? 1 : 0, opacity: i < at ? 1 : 0 }} transition={still ? { duration: 0 } : { duration: 0.55, ease: [0.3, 0, 0.2, 1], delay: open ? 0.05 : 0, opacity: { duration: 0.05 } }} />
            </g>
          ))}
        </motion.svg>
        {stops.map((s, i) => {
          const [x, y] = pin(s), on = i === at, been = i <= at
          return (
            <motion.button
              key={s.id}
              type="button"
              aria-pressed={on}
              tabIndex={open ? 0 : -1}
              aria-hidden={!open}
              aria-label={`${s.name}, ${s.note}`}
              onClick={() => pick(s.id)}
              initial={false}
              animate={{ y: open ? 0 : -26, opacity: open ? 1 : 0, scale: open ? 1 : 0.6 }}
              transition={still ? { duration: 0 } : open ? { type: "spring", stiffness: 420, damping: 19, delay: 0.42 + i * 0.07, opacity: { duration: 0.1, delay: 0.42 + i * 0.07 } } : { duration: 0.14 }}
              style={{ left: x - 22, top: y - 36, pointerEvents: open ? "auto" : "none", zIndex: on ? 2 : 1 }}
              className="absolute grid h-11 w-11 place-items-center rounded-full outline-offset-[-3px] outline-[#111]"
            >
              <span aria-hidden className="absolute top-[31px] left-[19px] h-[6px] w-[13px] rounded-full bg-black/45 blur-[2px]" />
              <motion.span aria-hidden initial={false} animate={{ y: on ? -5 : 0, scale: on ? 1.22 : 1 }} transition={still ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 15 }} className="absolute top-[10px] left-[14px] block origin-bottom">
                <span className="absolute top-[13px] left-[7px] h-[13px] w-[2px] bg-[linear-gradient(90deg,#777,#fff,#666)]" />
                <span className="relative block size-4 rounded-full shadow-[inset_-1px_-2px_3px_#0006]" style={{ background: been ? "radial-gradient(circle at 34% 28%, #ffd9cc, #f23a1c 38%, #96150a)" : "radial-gradient(circle at 34% 28%, #ffffff, #e9e4d8 40%, #8d8675)" }} />
              </motion.span>
            </motion.button>
          )
        })}
      </div>
      <div className="mt-6 grid gap-3">
        <p className="flex items-baseline justify-between gap-3" aria-live="polite"><span className="text-[16px] leading-6 font-semibold">{open ? here.name : title}</span><span className="shrink-0 text-[14px] leading-6 text-muted-foreground">{open ? here.note : `${stops.length} stops`}</span></p>
        <div className="flex gap-2 [&>*]:flex-1">
          <button type="button" onClick={() => { setOwnOpen(!open); onOpenChange?.(!open) }} aria-expanded={open} className="min-h-11 rounded-[calc(var(--radius)*1.200)] bg-foreground/8 px-4 text-[15px] font-semibold outline-offset-2 transition-[scale,background-color] duration-150 ease-out hover:bg-foreground/14 active:scale-[0.97]">{open ? "Fold" : "Unfold"}</button>
          {open ? <button type="button" onClick={() => pick(stops[(at + 1) % stops.length]!.id)} className="min-h-11 rounded-[calc(var(--radius)*1.200)] bg-foreground px-4 text-[15px] font-semibold text-background outline-offset-2 transition-[scale] duration-150 ease-out active:scale-[0.97]">Next stop</button> : null}
        </div>
      </div>
    </section>
  )
}
