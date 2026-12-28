"use client"

import { Blinds } from "@/registry/motion/blinds"

export default function Demo() {
  return (
    <Blinds label="Tilt the blinds">
      <svg viewBox="0 0 280 230" preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden>
        <rect width="280" height="230" className="fill-foreground/10" />
        <circle cx="186" cy="82" r="34" className="fill-foreground" />
        <path d="M0 150Q60 96 118 140T280 118V230H0Z" className="fill-foreground/35" />
        <path d="M0 186Q80 138 160 180T280 164V230H0Z" className="fill-foreground/70" />
        <path d="M0 214Q90 186 180 210T280 202V230H0Z" className="fill-foreground" />
      </svg>
    </Blinds>
  )
}
