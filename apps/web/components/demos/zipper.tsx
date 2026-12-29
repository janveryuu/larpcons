"use client"

import { useEffect, useRef, useState } from "react"
import { animate, type AnimationPlaybackControls } from "motion/react"
import { Icon, type UiName } from "@/components/glyph"
import { useAutoplay } from "@/lib/autoplay"
import { Zipper } from "@/registry/motion/zipper"

const INSIDE: [UiName, string][] = [["camera", "linear-gradient(180deg,#5db8ff,#1464e8)"], ["music", "linear-gradient(180deg,#ff8a72,#e02f1d)"], ["heart", "linear-gradient(180deg,#6be48f,#0f9d4c)"]]
const PLACES = [0.05, 0.98, 0.5, 0.9]

export default function Demo() {
  const [value, setValue] = useState(0.72)
  const turn = useRef(0)
  const pull = useRef<AnimationPlaybackControls>(undefined)
  useEffect(() => () => pull.current?.stop(), [])
  useAutoplay(() => { pull.current = animate(value, PLACES[turn.current++ % PLACES.length]!, { duration: 0.85, ease: [0.5, 0, 0.2, 1], onUpdate: setValue }) }, 1700, 700)
  return (
    <Zipper label="Zip" value={value} onValueChange={(next) => { pull.current?.stop(); setValue(next) }}>
      <div className="flex gap-3">{INSIDE.map(([name, color]) => <span key={name} style={{ background: color }} className="grid size-[54px] place-items-center rounded-[27%] text-white shadow-[inset_0_1px_0.5px_#ffffffb0,inset_0_-1px_1px_#0004,0_5px_8px_-2px_#0009]"><Icon name={name} size={28} live={false} /></span>)}</div>
    </Zipper>
  )
}
