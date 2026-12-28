"use client"

import { useEffect, useRef, useState } from "react"
import { Icon } from "@/components/glyph"
import { Shredder } from "@/registry/motion/shredder"

const FILES = [["music", "Demo tape"], ["image", "Old photos"], ["calendar", "Last year"]] as const

export default function Demo() {
  const [turn, setTurn] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const [icon, name] = FILES[turn % FILES.length]!
  return (
    <Shredder key={turn} name={name} onDelete={() => (timer.current = setTimeout(() => setTurn((n) => n + 1), 1400))}>
      <div className="grid h-full content-between p-3.5">
        <Icon name={icon} size={38} live={false} />
        <div>
          <p className="text-[15px] leading-5 font-semibold">{name}</p>
          <div className="mt-2 grid gap-1.5">{[100, 82, 92].map((w) => <span key={w} style={{ width: `${w}%` }} className="h-1 bg-foreground/20" />)}</div>
        </div>
      </div>
    </Shredder>
  )
}
