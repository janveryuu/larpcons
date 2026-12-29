"use client"

import { useRef, useState } from "react"
import { Icon, type UiName } from "@/components/glyph"
import { useAutoplay } from "@/lib/autoplay"
import { PatchCable } from "@/registry/motion/patch-cable"

const APPS: [UiName, string, string][] = [["mail", "Mail", "linear-gradient(180deg,#5db8ff,#1464e8)"], ["calendar", "Calendar", "linear-gradient(180deg,#ff8a72,#e02f1d)"], ["chat", "Chat", "linear-gradient(180deg,#6be48f,#0f9d4c)"]]
const TOUR = ["mail", "chat", null, "calendar"]

export default function Demo() {
  const [to, setTo] = useState<string | null>("calendar")
  const turn = useRef(0)
  useAutoplay(() => setTo(TOUR[turn.current++ % TOUR.length]!), 1700, 700)
  return <PatchCable label="Connect your app" source={<>Your<br />app</>} value={to} onValueChange={setTo} sockets={APPS.map(([id, label, color]) => ({ id, label, color, icon: <Icon name={id} size={20} live={false} /> }))} />
}
