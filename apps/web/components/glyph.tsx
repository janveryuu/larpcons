"use client"

import { useEffect, useRef } from "react"
import { playIcon, type IconPath, type IconVariant } from "@larpcons/react"
import ui from "@/lib/generated/ui.json"
import { useStep, type Step } from "@/lib/look"

type GlyphProps = {
  paths: IconPath[]
  variant?: IconVariant
  size?: number | string
  className?: string
  /** Plays when this element, or the control around it, is pointed at */
  live?: boolean
  title?: string
}

/** Draws packed icon data. The site uses it to swap styles and roundness without mounting new components. */
export function Glyph({ paths, variant = "duo", size = 24, className, live, title }: GlyphProps) {
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const svg = ref.current
    if (!live || !svg) return
    const target = svg.closest("button,a,label,[data-icon-trigger]") ?? svg
    const play = (): void => playIcon(svg, paths)
    const focus = (): void => {
      if (target.matches(":focus-visible")) play()
    }
    target.addEventListener("pointerenter", play)
    target.addEventListener("focus", focus)
    return () => {
      target.removeEventListener("pointerenter", play)
      target.removeEventListener("focus", focus)
    }
  }, [live, paths])

  return (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      overflow="visible"
      data-variant={variant}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={className}
    >
      {paths.map(([d, back, move], i) => (
        <path
          key={i}
          d={d}
          opacity={back && variant === "duo" ? 0.38 : undefined}
          style={move ? { transformBox: "view-box", transformOrigin: move.origin } : undefined}
        />
      ))}
    </svg>
  )
}

const UI = ui as unknown as Record<Step, Record<string, IconPath[]>>
export type UiName = keyof (typeof ui)["soft"]

/** An icon used by the site itself. Follows the roundness control. */
export function Icon({ name, size = 20, className, live = true }: { name: UiName; size?: number | string; className?: string; live?: boolean }) {
  const step = useStep()
  return <Glyph paths={UI[step][name]!} size={size} className={className} live={live} />
}
