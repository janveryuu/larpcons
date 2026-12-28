"use client"

import { useEffect, useRef } from "react"
import type { IconData, IconPath, IconProps } from "./icon-data.js"

const TRIGGER = "[data-icon-trigger],button,a,label,[role=button],[role=menuitem],[role=tab],[role=option]"

/** Plays an icon once. A second call while it is moving does nothing. */
export function playIcon(svg: SVGSVGElement, paths: IconPath[]): void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const parts = svg.querySelectorAll<SVGPathElement>("path")
  if (Array.from(parts).some((p) => p.getAnimations().length > 0)) return
  paths.forEach(([, back, move], i) => {
    if (!move) return
    const dim = back && svg.dataset.variant === "duo" ? 0.38 : 1
    parts[i]?.animate(
      // Blinks are written from 0 to 1, so scale them to the part's own opacity.
      move.frames.map((f) => (f.opacity == null ? f : { ...f, opacity: Number(f.opacity) * dim })),
      { duration: move.duration, delay: move.delay, easing: move.easing }
    )
  })
}

export function createIcon(name: string, data: IconData) {
  function Icon({ size = 24, variant = "duo", title, motion = "hover", ...props }: IconProps) {
    const ref = useRef<SVGSVGElement>(null)
    const paths = data[variant]

    useEffect(() => {
      const svg = ref.current
      if (!svg || motion === "none") return
      const play = (): void => playIcon(svg, paths)
      if (motion === "mount") return play()
      const trigger = svg.closest(TRIGGER) ?? svg
      const focus = (): void => {
        if (trigger.matches(":focus-visible")) play()
      }
      trigger.addEventListener("pointerenter", play)
      trigger.addEventListener("focus", focus)
      return () => {
        trigger.removeEventListener("pointerenter", play)
        trigger.removeEventListener("focus", focus)
      }
    }, [motion, paths])

    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        overflow="visible"
        data-variant={variant}
        role={title ? "img" : undefined}
        aria-hidden={title ? undefined : true}
        {...props}
      >
        {title ? <title>{title}</title> : null}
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
  Icon.displayName = name
  return Icon
}
