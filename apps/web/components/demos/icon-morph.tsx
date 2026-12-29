"use client"

import { useState } from "react"
import shapes from "@/lib/generated/morph.json"
import { useAutoplay } from "@/lib/autoplay"
import { IconMorph } from "@/registry/motion/icon-morph"

const NAMES = ["heart", "star", "bell", "play", "pause", "cloud", "lock", "home"] as const
const SHAPES = shapes as unknown as Record<string, [path: string, tone: number][]>
const paths = (name: string): string[] => SHAPES[name]!.map(([d]) => d)

export default function Demo() {
  const [at, setAt] = useState(0)
  useAutoplay(() => setAt((now) => (now + 1) % NAMES.length), 1500, 800)
  const name = NAMES[at]!
  return (
    <div className="grid w-[304px] justify-items-center gap-7">
      <button type="button" aria-label={`${name}. Show the next icon`} onClick={() => setAt((at + 1) % NAMES.length)} className="grid size-[196px] place-items-center rounded-[calc(var(--radius)*4.4)] bg-[linear-gradient(165deg,#3b3f47,#15171a_70%)] shadow-[inset_0_1.500px_0_#ffffff59,inset_0_-2px_3px_#000a,inset_0_0_0_1px_#ffffff17,0_34px_44px_-26px_#000e] outline-offset-4 transition-[scale] duration-200 ease-out active:scale-[0.97]">
        <IconMorph paths={paths(name)} size={118} finish="chrome" />
      </button>
      <div role="group" aria-label="Icons" className="grid grid-cols-8">
        {NAMES.map((n, i) => (
          <button key={n} type="button" aria-label={n} aria-pressed={i === at} onClick={() => setAt(i)} className={`grid h-11 w-[38px] place-items-center rounded-control outline-offset-[-2px] transition-[color,scale] duration-150 active:scale-90 ${i === at ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            <IconMorph paths={paths(n)} size={20} />
          </button>
        ))}
      </div>
    </div>
  )
}
