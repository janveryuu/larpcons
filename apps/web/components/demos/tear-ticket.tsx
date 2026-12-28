"use client"

import { TearTicket } from "@/registry/motion/tear-ticket"

export default function Demo() {
  return (
    <TearTicket
      tornLabel="Have a good trip"
      stub={
        <div className="flex h-full flex-col items-center justify-between bg-[#ffcf3a] py-5 pr-1 pl-2 text-[#1c0d05]">
          <span className="text-[13px] font-medium">Seat</span>
          <span className="display text-[34px] leading-none">C14</span>
          <span className="flex items-center gap-1 text-[13px] font-semibold">Pull<svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 8h10M9 4l4 4-4 4" /></svg></span>
        </div>
      }
    >
      <div className="relative h-full bg-[#ff5a2b] text-white">
        <svg viewBox="0 0 238 156" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <circle cx="170" cy="92" r="58" fill="#ffcf3a" /><circle cx="170" cy="92" r="43" fill="#ff8f1f" /><circle cx="170" cy="92" r="28" fill="#fff0c2" />
          <path d="M0 104q20-12 40 0t40 0 40 0 40 0 40 0 40 0V156H0Z" fill="#12407a" /><path d="M-20 118q20-12 40 0t40 0 40 0 40 0 40 0 40 0 40 0V156H-20Z" fill="#0c2a57" /><path d="M0 133q20-12 40 0t40 0 40 0 40 0 40 0 40 0V156H0Z" fill="#071937" />
        </svg>
        <div className="relative flex h-full flex-col justify-between p-5">
          <p className="display text-[31px] leading-[0.95] text-[#1c0700]">Night<br />ferry</p>
          <p className="flex gap-4 text-[13px] leading-none font-medium"><span>Fri 14 Aug</span><span>21:30</span><span>Pier 4</span></p>
        </div>
      </div>
    </TearTicket>
  )
}
