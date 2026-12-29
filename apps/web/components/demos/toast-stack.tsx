"use client"

import { useRef } from "react"
import { Dusk } from "@/components/demos/dusk"
import { Icon } from "@/components/glyph"
import { useAutoplay } from "@/lib/autoplay"
import { toast, ToastStack, type ToastOptions } from "@/registry/motion/toast-stack"

const NOTES: ToastOptions[] = [
  { title: "Maya Santos", description: "Are you still coming tonight?", icon: <Icon name="chat" size={22} live={false} />, color: "linear-gradient(180deg,#6be48f,#0f9d4c)" },
  { title: "You were paid $48.00", description: "From Leo, for the tickets", icon: <Icon name="wallet" size={22} live={false} />, color: "linear-gradient(180deg,#5db8ff,#1464e8)" },
  { title: "Draft deleted", description: "Spring letter", icon: <Icon name="trash" size={22} live={false} />, color: "linear-gradient(180deg,#a9b0bb,#5a606b)", action: { label: "Undo", onClick: () => toast({ title: "Draft is back", description: "Spring letter", icon: <Icon name="check" size={22} live={false} />, color: "linear-gradient(180deg,#6be48f,#0f9d4c)" }) } },
  { title: "Rain in 20 minutes", description: "Lasts until about five", icon: <Icon name="cloud" size={22} live={false} />, color: "linear-gradient(180deg,#8ed0ff,#3a78c9)" },
]
let sent = 0
const next = (): void => { toast(NOTES[sent++ % NOTES.length]!) }

export default function Demo() {
  const wall = useRef<HTMLDivElement>(null)
  useAutoplay(next, 1700, 600)
  return (
    <Dusk className="h-[330px] w-[320px]">
      <p aria-hidden className="pt-6 text-center text-white [text-shadow:0_1px_6px_#0006]"><span className="block text-[15px] font-medium">Friday 2 October</span><span className="block text-[68px] leading-none font-semibold tracking-[-0.045em] tabular-nums">5:42</span></p>
      <div className="mt-4 text-center"><button type="button" onClick={next} className="min-h-11 rounded-full bg-white/22 px-5 text-[15px] font-semibold text-white shadow-[inset_0_1px_0.5px_#fff9,inset_0_0_0_1px_#ffffff3d] outline-white backdrop-blur-xl transition-[scale] duration-150 [text-shadow:0_1px_3px_#0007] active:scale-95">Show a message</button></div>
      <div ref={wall} className="absolute inset-x-0 bottom-0" />
      <ToastStack container={wall} />
    </Dusk>
  )
}
