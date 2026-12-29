"use client"

import { useEffect, useId, useRef } from "react"
import type { IconData, IconPath, IconProps } from "./icon-data.js"
import { Paint } from "./paint.js"

const TRIGGER = "[data-icon-trigger],button,a,label,[role=button],[role=menuitem],[role=tab],[role=option]"

/** Plays an icon once. A second call while it is moving does nothing. */
export function playIcon(svg: SVGSVGElement, paths: IconPath[]): void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const parts = svg.querySelectorAll<SVGElement>("[data-part]")
  if (Array.from(parts).some((p) => p.getAnimations().length > 0)) return
  paths.forEach(([, , move], i) => {
    if (move) parts[i]?.animate(move.frames, { duration: move.duration, delay: move.delay, easing: move.easing })
  })
}

export function createIcon(name: string, data: IconData) {
  function Icon({ size = 24, variant = "solid", title, motion = "hover", ...props }: IconProps) {
    const ref = useRef<SVGSVGElement>(null)
    const id = useId()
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
        <Paint paths={paths} variant={variant} id={id} />
      </svg>
    )
  }
  Icon.displayName = name
  return Icon
}
