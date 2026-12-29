"use client"

import { useRef, useState } from "react"
import { Button } from "@/components/button"
import { useAutoplay } from "@/lib/autoplay"
import { PeelNote, type PeelHandle } from "@/registry/motion/peel-note"

const NOTES = [
  { id: "a", content: "Drag this corner, or press it" },
  { id: "b", content: "Water the plants before Friday" },
  { id: "c", content: "Call Mia about the keys" },
]

export default function Demo() {
  const [turn, setTurn] = useState(0)
  const pad = useRef<PeelHandle>(null)
  const beat = useRef(0)
  useAutoplay(() => { if (beat.current++ % 5 < 3) pad.current?.peel(); else if (beat.current % 5 === 0) setTurn((n) => n + 1) }, 1700, 700)
  return (
    <PeelNote
      ref={pad}
      key={turn}
      notes={NOTES}
      empty={<div className="grid justify-items-center gap-4"><p className="text-xl font-semibold">All clear</p><Button kind="quiet" onClick={() => setTurn((n) => n + 1)}>Stick them back</Button></div>}
    />
  )
}
