"use client"

import { useRef, type ReactNode } from "react"
import { playIcon, type IconPath, type IconVariant } from "@larpcons/react"
import { Glyph, Icon } from "@/components/glyph"

/** The icon, large. It plays when you point at it or press it. */
export function Stage({ paths, variant, name, color, className = "", children }: { paths: IconPath[]; variant: IconVariant; name: string; color: string; className?: string; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const play = (): void => {
    const svg = box.current?.querySelector<SVGSVGElement>("[data-big]")
    if (svg) playIcon(svg, paths)
  }
  return (
    <div className={`relative grid aspect-square place-items-center bg-cell ${className}`}>
      <div ref={box} data-art onPointerEnter={play} onClick={play} className="grid size-[58%] place-items-center" style={{ color: color || undefined }}>
        <Glyph key={`${name}-${variant}`} data-big paths={paths} variant={variant} size="100%" title={`${name.replace(/-/g, " ")} icon`} />
      </div>
      <button type="button" onClick={play} aria-label="Play the animation" className="absolute right-2 bottom-2 grid size-11 place-items-center rounded-control text-muted-foreground transition-[background-color,color,scale] hover:bg-foreground/8 hover:text-foreground active:scale-[0.94]"><Icon name="play" live={false} /></button>
      {children}
    </div>
  )
}
