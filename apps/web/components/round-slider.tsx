"use client"

import type { CSSProperties } from "react"
import { setLook, useShownRound } from "@/lib/look"

export function RoundSlider({ className = "", thumb = 18, label = "Roundness" }: { className?: string; thumb?: number; label?: string }) {
  const round = useShownRound()
  // The thumb is inset by half its width at both ends, so the filled part has to match.
  const fill = `calc(${round}% + ${(0.5 - round / 100) * thumb}px)`
  return (
    <input
      type="range"
      min={0}
      max={100}
      value={round}
      aria-label={label}
      aria-valuetext={`${round} out of 100`}
      onChange={(e) => setLook({ round: Number(e.target.value) })}
      className={`range ${className}`}
      style={{ "--fill": fill, "--thumb": `${thumb}px` } as CSSProperties}
    />
  )
}
