"use client"

import { useState } from "react"
import { Icon, type UiName } from "@/components/glyph"
import { Matchbox } from "@/registry/motion/matchbox"

const TOOLS: [UiName, string][] = [["camera", "Camera"], ["image", "Photos"], ["music", "Music"], ["globe", "Browser"], ["mail", "Mail"], ["calendar", "Calendar"]]

export default function Demo() {
  const [last, setLast] = useState("")
  const inside = last ? `${last} picked` : "6 inside"
  return (
    <Matchbox label={`Tools ${inside}`} cover={<span className="text-center"><span className="display block text-[34px]">Tools</span>{" "}<span className="mt-1.5 block text-[13px]">{inside}</span></span>}>
      <ul className="grid h-full grid-cols-3 place-items-center p-2">
        {TOOLS.map(([icon, label]) => (
          <li key={label}><button type="button" aria-label={label} onClick={() => setLast(label)} className="grid size-13 place-items-center rounded-md transition-[scale,background-color] duration-150 hover:bg-background active:scale-90"><Icon name={icon} size={26} /></button></li>
        ))}
      </ul>
    </Matchbox>
  )
}
