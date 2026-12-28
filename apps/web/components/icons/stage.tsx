"use client"

import { useRef } from "react"
import { playIcon, type IconPath, type IconVariant } from "@shipcons/react"
import { Button } from "@/components/button"
import { Glyph, Icon } from "@/components/glyph"

/** The icon, large, on its own 24 unit grid */
export function Stage({ paths, variant, name }: { paths: IconPath[]; variant: IconVariant; name: string }) {
  const box = useRef<HTMLDivElement>(null)
  const play = (): void => {
    const svg = box.current?.querySelector<SVGSVGElement>("svg[data-variant]")
    if (svg) playIcon(svg, paths)
  }
  return (
    <div ref={box} onPointerEnter={play} className="relative aspect-square overflow-hidden rounded-lg border bg-card">
      <div className="absolute inset-[13%]">
        <svg aria-hidden viewBox="0 0 24 24" className="absolute inset-0 size-full overflow-visible text-foreground">
          {Array.from({ length: 25 }, (_, i) => (
            <path key={i} d={`M${i} 0V24M0 ${i}H24`} stroke="currentColor" strokeWidth={0.03} opacity={i % 12 === 0 ? 0.5 : 0.16} />
          ))}
        </svg>
        <Glyph key={`${name}-${variant}`} paths={paths} variant={variant} size="100%" title={`${name.replace(/-/g, " ")} icon`} className="relative" />
      </div>
      <Button kind="bare" onClick={play} aria-label="Play the animation" className="absolute right-1.5 bottom-1.5 px-3"><Icon name="play" live={false} /></Button>
    </div>
  )
}
