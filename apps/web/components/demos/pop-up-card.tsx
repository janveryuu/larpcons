"use client"

import { PopUpCard } from "@/registry/motion/pop-up-card"

export default function Demo() {
  return (
    <PopUpCard
      label="Greeting card"
      defaultOpen
      cover={<span className="display text-[34px]">For you</span>}
      back={<span className="block pt-3.5 text-center"><span className="display block text-[35px]">Thank you</span></span>}
      layers={[
        { id: "hills", at: 0.28, content: <svg width="212" height="66" viewBox="0 0 212 66"><path d="M0 66V44Q34 6 74 34T146 22Q186 4 212 40V66Z" className="fill-muted-foreground" /></svg> },
        { id: "homes", at: 0.55, content: <svg width="190" height="56" viewBox="0 0 190 56"><path d="M4 56V28L24 12L44 28V56ZM66 56V22L92 0L118 22V56ZM144 56V30L163 14L182 30V56Z" className="fill-foreground" strokeLinejoin="round" /><path d="M19 56V42H29V56ZM84 56V36H100V56ZM158 56V43H168V56Z" className="fill-card" /></svg> },
        { id: "front", at: 0.82, content: <svg width="224" height="22" viewBox="0 0 224 22"><path d="M0 22V12Q56-4 112 10T224 8V22Z" className="fill-foreground" /></svg> },
      ]}
    />
  )
}
