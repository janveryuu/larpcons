"use client"

import { useRef, useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { Billfold } from "@/registry/motion/billfold"

/** What the library page does with it: the card in hand, and whether the wallet is open. */
const PLAY: [card: string | null, open: boolean][] = [["travel", true], [null, true], ["everyday", true], [null, true], [null, false], [null, true]]

export default function Demo() {
  const [open, setOpen] = useState(true)
  const [card, setCard] = useState<string | null>(null)
  const step = useRef(0)
  useAutoplay(() => {
    const [next, wide] = PLAY[step.current++ % PLAY.length]!
    setCard(next)
    setOpen(wide)
  }, 1900)
  return (
    <Billfold
      open={open}
      onOpenChange={setOpen}
      card={card}
      onCardChange={setCard}
      cards={[
        { id: "travel", name: "Travel", digits: "2718", holder: "Ada Reyes", background: "radial-gradient(120% 120% at 0% 0%, #7ff0ff, #1d6bff 46%, #0a1f7a)" },
        { id: "studio", name: "Studio", digits: "1618", holder: "Ada Reyes", background: "linear-gradient(115deg, #17171a, #3b3c42 44%, #17171a 62%)" },
        { id: "everyday", name: "Everyday", digits: "3141", holder: "Ada Reyes", background: "linear-gradient(120deg, #fffdf7, #dedbd1 52%, #fbfaf5)", ink: "#17171a" },
      ]}
    />
  )
}
