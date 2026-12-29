"use client"

import { useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { MorphTabs } from "@/registry/motion/morph-tabs"

const TABS = [["day", "Day", "4,210", "steps, a little under your usual"], ["week", "Week", "38,940", "steps, your best since May"], ["year", "Year", "1.9 M", "steps, about 1,300 km"]] as const
const ORDER = ["week", "year", "day", "year", "week", "day"]

export default function Demo() {
  const [value, setValue] = useState("day")
  const [turn, setTurn] = useState(0)
  useAutoplay(() => { setValue(ORDER[turn % ORDER.length]!); setTurn(turn + 1) }, 1700, 900)
  return (
    <MorphTabs
      label="Period"
      className="w-[304px]"
      value={value}
      onValueChange={setValue}
      tabs={TABS.map(([v, label, big, small]) => ({ value: v, label, content: <p className="text-center"><span className="block text-[44px] leading-[1.1] font-semibold tracking-[-0.04em] tabular-nums">{big}</span><span className="mt-1 block text-[15px] text-muted-foreground">{small}</span></p> }))}
    />
  )
}
