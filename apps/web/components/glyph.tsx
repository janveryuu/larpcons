"use client"

import { useEffect, useId, useRef, type CSSProperties } from "react"
import { Paint, playIcon, type IconPath, type IconVariant } from "@larpcons/react"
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
  style?: CSSProperties
  "data-big"?: boolean
}

/** Draws packed icon data. The site uses it to swap styles and roundness without mounting new components. */
export function Glyph({ paths, variant = "solid", size = 24, className, live, title, style, "data-big": big }: GlyphProps) {
  const ref = useRef<SVGSVGElement>(null)
  const id = useId()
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
      data-big={big}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={className}
      style={style}
    >
      <Paint paths={paths} variant={variant} id={id} />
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
