"use client"

import { RubberStamp } from "@/registry/motion/rubber-stamp"

export default function Demo() {
  return (
    <RubberStamp note="28 Dec 2026">
      <p className="text-[19px] leading-6 font-semibold">Studio rent</p>
      <p className="mt-1 text-[15px] text-muted-foreground">January, ₱18,500</p>
      <div className="mt-5 grid gap-2.5">{[100, 88, 95, 60].map((w) => <span key={w} style={{ width: `${w}%` }} className="h-1.5 bg-foreground/15" />)}</div>
    </RubberStamp>
  )
}
