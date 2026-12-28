"use client"

import { useId } from "react"
import type { drawDuo } from "@/lib/live"

const AREA = { x: -2, y: -2, width: 28, height: 28 }

/** One icon at an exact roundness. Masks make the gaps, so it can change on every frame. */
export function LiveIcon({ parts, gap }: { parts: ReturnType<typeof drawDuo>; gap: number }) {
  const id = useId()
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor" aria-hidden>
      {parts.map((part, i) => {
        const masked = part.gaps.length + part.holes.length > 0
        return (
          <g key={i}>
            {masked ? (
              <mask id={`${id}-${i}`} maskUnits="userSpaceOnUse" {...AREA}>
                <rect {...AREA} fill="#fff" />
                {part.gaps.map((d, k) => <path key={k} d={d} fillRule="evenodd" fill="#000" stroke="#000" strokeWidth={gap * 2} strokeLinejoin="round" />)}
                {part.holes.map((d, k) => <path key={`h${k}`} d={d} fillRule="evenodd" fill="#000" />)}
              </mask>
            ) : null}
            <g opacity={part.back ? 0.38 : undefined} mask={masked ? `url(#${id}-${i})` : undefined}>
              {part.d.map((d, k) => <path key={k} d={d} fillRule="evenodd" />)}
            </g>
          </g>
        )
      })}
    </svg>
  )
}
