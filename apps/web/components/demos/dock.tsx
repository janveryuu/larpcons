"use client"

import { useRef, useState } from "react"
import { Dusk } from "@/components/demos/dusk"
import { Icon, type UiName } from "@/components/glyph"
import { useAutoplay } from "@/lib/autoplay"
import { Dock } from "@/registry/motion/dock"

const APPS: [UiName, string, [string, string], number?][] = [
  ["mail", "Mail", ["#5db8ff", "#1464e8"], 3], ["calendar", "Calendar", ["#ff8a72", "#e02f1d"]], ["music", "Music", ["#ffb14a", "#f0610c"]],
  ["chat", "Chat", ["#6be48f", "#0f9d4c"], 1], ["settings", "Settings", ["#a9b0bb", "#5a606b"]],
]
const TOUR = [0.1, 0.5, 0.9, 0.3, null]

export default function Demo() {
  const [active, setActive] = useState("Music")
  const [glance, setGlance] = useState<number | null>(null)
  const turn = useRef(0)
  useAutoplay(() => setGlance(TOUR[turn.current++ % TOUR.length]!), 1100, 700)
  return (
    <Dusk className="flex h-[236px] w-[340px] items-end justify-center pb-4">
      <Dock glance={glance} items={APPS.map(([icon, label, color, badge]) => ({ label, color, badge, active: active === label, onSelect: () => setActive(label), icon: <Icon name={icon} size={25} live={false} /> }))} />
    </Dusk>
  )
}
