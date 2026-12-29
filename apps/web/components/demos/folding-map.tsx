"use client"

import { useRef, useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { FoldingMap, type MapStop } from "@/registry/motion/folding-map"

const STOPS: MapStop[] = [
  { id: "bakery", name: "Oat & Ember", note: "8:10, breakfast", x: 14, y: 80 },
  { id: "park", name: "Fern Park", note: "9:00, a slow walk", x: 24, y: 28 },
  { id: "books", name: "Second Shelf", note: "10:30, over the river", x: 55, y: 50 },
  { id: "view", name: "Hill view", note: "12:15, lunch", x: 84, y: 24 },
]

export default function Demo() {
  const [open, setOpen] = useState(true)
  const [stop, setStop] = useState("bakery")
  const turn = useRef(0)
  useAutoplay(() => {
    const step = turn.current++ % 5
    if (step === 3) { setOpen(false); return }
    if (step === 4) { setStop("bakery"); setOpen(true); return }
    setStop(STOPS[step + 1]!.id)
  }, 1700, 1200)
  return <FoldingMap title="Saturday in Oro" stops={STOPS} open={open} onOpenChange={setOpen} stop={stop} onStopChange={setStop} />
}
