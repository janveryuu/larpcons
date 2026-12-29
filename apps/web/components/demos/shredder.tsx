"use client"

import { useEffect, useRef, useState } from "react"
import { Icon } from "@/components/glyph"
import { useAutoplay } from "@/lib/autoplay"
import { Shredder, type ShredderHandle } from "@/registry/motion/shredder"

const FILES = [["music", "Demo tape", "linear-gradient(135deg,#ff9a4a,#e2371b)"], ["image", "Old photos", "linear-gradient(135deg,#5db8ff,#1464e8)"], ["calendar", "Last year", "linear-gradient(135deg,#57d98a,#0d8a4a)"]] as const
// Shred it, change your mind, then shred it and mean it.
const PRESS = [true, true, true, false, false]

export default function Demo() {
  const [turn, setTurn] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const machine = useRef<ShredderHandle>(null)
  const beat = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  useAutoplay(() => { if (PRESS[beat.current++ % PRESS.length]) machine.current?.press() }, 2700, 500)
  const [icon, name, color] = FILES[turn % FILES.length]!
  return (
    <Shredder ref={machine} key={turn} name={name} onDelete={() => (timer.current = setTimeout(() => setTurn((n) => n + 1), 1000))}>
      <div className="h-full p-2.5">
        <div style={{ background: color }} className="grid h-[58px] place-items-center rounded-[3px] text-white"><Icon name={icon} size={32} live={false} /></div>
        <p className="mt-2 text-[15px] leading-5 font-semibold">{name}</p>
        <div className="mt-1.5 grid gap-[5px]">{[100, 82, 92].map((w) => <span key={w} style={{ width: `${w}%` }} className="h-[3px] bg-[#1c1a16]/25" />)}</div>
      </div>
    </Shredder>
  )
}
