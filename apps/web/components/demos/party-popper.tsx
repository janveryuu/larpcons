"use client"

import { useRef } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { PartyPopper, type PopperHandle } from "@/registry/motion/party-popper"

export default function Demo() {
  const popper = useRef<PopperHandle>(null)
  useAutoplay(() => popper.current?.pop(), 5200, 900)
  return (
    <PartyPopper ref={popper} label="Celebrate your first sale">
      <div className="flex items-center gap-3.5 rounded-[calc(var(--radius)*1.6)] bg-[linear-gradient(180deg,#ffffff,#efece4)] p-4 text-[#1b1a17] shadow-[inset_0_1px_0_#fff,0_0_0_1px_#0000000d,0_18px_30px_-16px_#000a]">
        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_34%_26%,#c9ffe2,#1fbf80_44%,#08694a)] shadow-[inset_0_1px_1px_#fff9,0_4px_8px_-3px_#0008]"><svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="#fff" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round"><path d="m5.500 12.500 4.500 4.500 8.500-9.500" /></svg></span>
        <p className="leading-tight"><span className="block text-[18px] font-semibold tracking-[-0.01em]">Your first sale</span><span className="mt-1 block text-[14px] text-[#5b564b]">$48.00 from Maya, just now</span></p>
      </div>
    </PartyPopper>
  )
}
