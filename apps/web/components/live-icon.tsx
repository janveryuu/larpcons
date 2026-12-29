"use client"

import { useId } from "react"
import type { LivePart } from "@/lib/live"

const AREA = { x: -2, y: -2, width: 28, height: 28 }
const TONES = [[1, 0.8], [0.58, 0.42], [0.32, 0.2]] as const

/** One icon at an exact roundness. Masks take away what is hidden, so it can change on every frame. */
export function LiveIcon({ parts }: { parts: LivePart[] }) {
  const id = useId()
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor" aria-hidden>
      <defs>
        {TONES.map(([top, bottom], i) => (
          <linearGradient key={i} id={`${id}-${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity={top} /><stop offset="1" stopColor="currentColor" stopOpacity={bottom} />
          </linearGradient>
        ))}
      </defs>
      {parts.map((part, i) => {
        const masked = part.cuts.length > 0
        return (
          <g key={i} clipPath={part.clip ? `url(#${id}-in-${i})` : undefined}>
            {part.clip ? <clipPath id={`${id}-in-${i}`}>{part.clip.map((d, k) => <path key={k} d={d} clipRule="evenodd" />)}</clipPath> : null}
            {masked ? (
              <mask id={`${id}-cut-${i}`} maskUnits="userSpaceOnUse" {...AREA}>
                <rect {...AREA} fill="#fff" />
                {part.cuts.map((cut, n) => (
                  <g key={n} clipPath={cut.clip ? `url(#${id}-of-${i}-${n})` : undefined}>
                    {cut.clip ? <clipPath id={`${id}-of-${i}-${n}`}>{cut.clip.map((d, k) => <path key={k} d={d} clipRule="evenodd" />)}</clipPath> : null}
                    {cut.d.map((d, k) => <path key={k} d={d} fillRule="evenodd" fill="#000" stroke={cut.room > 0.01 ? "#000" : undefined} strokeWidth={cut.room * 2} strokeLinejoin="round" />)}
                  </g>
                ))}
              </mask>
            ) : null}
            <path mask={masked ? `url(#${id}-cut-${i})` : undefined} d={part.d.join("")} fillRule={part.d.length > 1 ? "nonzero" : "evenodd"} fill={`url(#${id}-${part.tone})`} />
          </g>
        )
      })}
    </svg>
  )
}
