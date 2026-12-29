import type { CSSProperties } from "react"
import type { IconMotion, IconPath, IconVariant } from "./icon-data.js"
import { GLASS, TONES } from "./markup.js"

const origin = (move?: IconMotion): CSSProperties | undefined =>
  move ? { transformBox: "view-box", transformOrigin: move.origin } : undefined

/** The inside of an icon. `id` has to be different for every icon on the page. */
export function Paint({ paths, variant, id }: { paths: IconPath[]; variant: IconVariant; id: string }) {
  if (variant === "solid") {
    return (
      <>
        <defs>
          {TONES.map(([top, bottom], tone) =>
            paths.some((p) => (p[1] ?? 0) === tone) ? (
              <linearGradient key={tone} id={`${id}-${tone}`} x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="currentColor" stopOpacity={top} />
                <stop offset="1" stopColor="currentColor" stopOpacity={bottom} />
              </linearGradient>
            ) : null
          )}
        </defs>
        {paths.map(([d, tone, move], i) => <path key={i} data-part="" d={d} fill={`url(#${id}-${tone ?? 0})`} style={origin(move)} />)}
      </>
    )
  }
  if (variant === "glass") {
    const panes = paths.filter((p) => p[1] === 1)
    const near = panes.length === paths.length ? panes : paths.filter((p) => p[1] !== 1 && p[1] !== 3)
    return (
      <>
        {panes.length ? (
          <defs>
            <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0.4" y2="1">
              <stop stopColor="#fff" stopOpacity={GLASS.sheen[0]} />
              <stop offset="1" stopColor="#fff" stopOpacity={GLASS.sheen[1]} />
            </linearGradient>
            <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="0.5" y2="1">
              {GLASS.edge.map(([at, opacity]) => <stop key={at} offset={at} stopColor="#fff" stopOpacity={opacity} />)}
            </linearGradient>
            <filter id={`${id}-blur`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={GLASS.blur} /></filter>
            <g id={`${id}-glow`} filter={`url(#${id}-blur)`} opacity={GLASS.glow}>{near.map(([d], i) => <path key={i} d={d} />)}</g>
            {paths.map(([d, tone], i) => (tone === 1 ? <clipPath key={i} id={`${id}-${i}`}><path d={d} /></clipPath> : null))}
          </defs>
        ) : null}
        {paths.map(([d, tone, move], i) =>
          tone === 1 ? (
            <g key={i} data-part="" style={origin(move)}>
              <g clipPath={`url(#${id}-${i})`}>
                <path d={d} opacity={GLASS.tint} />
                <use href={`#${id}-glow`} />
                <path d={d} fill={`url(#${id}-sheen)`} />
                <path d={d} fill="none" stroke={`url(#${id}-edge)`} strokeWidth={GLASS.rim} />
              </g>
            </g>
          ) : (
            <g key={i} data-part="" style={origin(move)}>
              <path d={d} fill={tone === 3 ? "#fff" : undefined} opacity={tone === 2 ? GLASS.shade : tone === 3 ? GLASS.detail : undefined} />
            </g>
          )
        )}
      </>
    )
  }
  return paths.map(([d, , move], i) => <path key={i} data-part="" d={d} style={origin(move)} />)
}
