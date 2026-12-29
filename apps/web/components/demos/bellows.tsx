"use client"

import { useRef, useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { Bellows } from "@/registry/motion/bellows"

const ITEMS = [
  { id: "send", title: "When will it arrive?", content: "Orders placed before 2 pm leave the same day. Most reach you in two days, and we email you the moment it is on its way." },
  { id: "back", title: "Can I send it back?", content: "Yes, for 30 days. Wear it, wash it, change your mind. The label is already in the box, and the money is back within a week." },
  { id: "size", title: "What if it does not fit?", content: "Tell us and we send the other size first. You can return the wrong one afterwards, in the same box." },
]
const ORDER = ["back", "size", null, "send"]

export default function Demo() {
  const [open, setOpen] = useState<string | null>("send")
  const turn = useRef(0)
  useAutoplay(() => setOpen(ORDER[turn.current++ % ORDER.length]!), 2600, 1000)
  return <div className="flex min-h-[344px] items-start"><Bellows heading="h2" items={ITEMS} open={open} onOpenChange={setOpen} /></div>
}
