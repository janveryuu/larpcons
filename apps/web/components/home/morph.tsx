"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { motion, useInView, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react"
import { Icon, type UiName } from "@/components/glyph"
import { LiveIcon } from "@/components/live-icon"
import { collection } from "@/lib/collections"
import type { drawDuo } from "@/lib/live"
import { StopContext } from "@/lib/look"
import { useStill } from "@/lib/use-still"

const ROWS: UiName[][] = [["camera", "heart", "bell", "folder", "home", "lock"], ["mail", "star", "calendar", "bookmark", "gift", "user"]]
const ACTS = [
  { word: "sharp", at: 0, color: collection("Cards") },
  { word: "soft", at: 60, color: collection("Actions") },
  { word: "round", at: 100, color: collection("Overlays") },
]
const OPENS = [-1, 0.25, 0.61]
const clamp = (v: number): number => Math.min(1, Math.max(0, v))

type Draw = typeof drawDuo
type Drawings = Map<string, ReturnType<Draw>>

function Row({ names, drawings, shift }: { names: UiName[]; drawings: Drawings | null; shift?: MotionValue<string> }) {
  return (
    <motion.div style={{ x: shift }} className="flex shrink-0 justify-center gap-[clamp(28px,6vw,96px)]">
      {names.map((name) => (
        <span key={name} className="morph-icon shrink-0">
          {drawings ? <LiveIcon parts={drawings.get(name)!} gap={1.35} /> : <Icon name={name} size="100%" live={false} />}
        </span>
      ))}
    </motion.div>
  )
}

function Act({ act, index, p, round, drawings, shifts }: { act: (typeof ACTS)[number]; index: number; p: MotionValue<number>; round: number; drawings: Drawings | null; shifts: MotionValue<string>[] }) {
  // The next colour opens as whatever shape the page has reached by then.
  const clipPath = useTransform(p, (v) => {
    if (index === 0) return "none"
    const open = clamp((v - OPENS[index]!) / 0.2)
    const half = open * open * (3 - 2 * open) * 62
    return `inset(calc(50% - ${half}vmax) calc(50% - ${half}vmax) round ${(half * Math.round(v * 100)) / 100}vmax)`
  })
  return (
    <motion.div style={{ clipPath, background: act.color.color, color: act.color.ink }} className="absolute inset-0 flex flex-col items-center justify-center gap-[1.4svh] portrait:gap-[5svh] overflow-hidden">
      <Row names={ROWS[0]!} drawings={drawings} shift={shifts[0]} />
      <p className="display text-[min(29vw,42svh)] leading-[1.12]" style={{ fontWeight: 640, fontVariationSettings: `"ROND" ${round}` }}>{act.word}</p>
      <Row names={ROWS[1]!} drawings={drawings} shift={shifts[1]} />
    </motion.div>
  )
}

/** The whole range in one go: scroll, and square letters and icons turn into round ones. */
export function Morph() {
  const still = useStill()
  const track = useRef<HTMLDivElement>(null)
  const near = useInView(track, { once: true, margin: "80% 0px" })
  const [draw, setDraw] = useState<Draw | null>(null)
  const [round, setRound] = useState(0)
  const { scrollYProgress: p } = useScroll({ target: track, offset: ["start start", "end end"] })
  const shifts = [useTransform(p, [0, 1], ["9vw", "-9vw"]), useTransform(p, [0, 1], ["-9vw", "9vw"])]

  useEffect(() => {
    if (!near) return
    let here = true
    void import("@/lib/live").then((m) => here && setDraw(() => m.drawDuo))
    return () => { here = false }
  }, [near])
  useMotionValueEvent(p, "change", (v) => setRound(Math.round(clamp((v - 0.04) / 0.88) * 100)))

  if (still) {
    return (
      <div aria-hidden className="grid md:grid-cols-3">
        {ACTS.map((act) => (
          <StopContext key={act.word} value={act.at}>
            <div className="grid place-items-center gap-8 py-16" style={{ background: act.color.color, color: act.color.ink } as CSSProperties}>
              <p className="display text-[clamp(72px,10vw,150px)]" style={{ fontVariationSettings: `"ROND" ${act.at}` }}>{act.word}</p>
              <div className="flex gap-6">{ROWS[0]!.slice(1, 4).map((name) => <Icon key={name} name={name} size={56} live={false} />)}</div>
            </div>
          </StopContext>
        ))}
      </div>
    )
  }
  const drawings = draw ? new Map(ROWS.flat().map((name) => [name, draw(name, round / 100)])) : null
  return (
    <div ref={track} aria-hidden className="morph-track relative">
      <div className="morph-stage overflow-clip">
        {ACTS.map((act, i) => (
          // A colour is only drawn while some of it can show.
          i < 2 && round > (i ? 92 : 56) ? null : i > 0 && round < (i === 1 ? 18 : 58) ? null :
            <Act key={act.word} act={act} index={i} p={p} round={round} drawings={drawings} shifts={shifts} />
        ))}
      </div>
    </div>
  )
}
