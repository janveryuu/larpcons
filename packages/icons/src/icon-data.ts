import type { SVGProps } from "react"

export type IconVariant = "cut" | "duo" | "line"

export type IconMotion = {
  frames: Keyframe[]
  duration: number
  delay?: number
  easing?: string
  origin?: string
}

/** path, 1 when it is the back part, motion */
export type IconPath = [d: string, back?: 0 | 1, move?: IconMotion]

export type IconData = Record<IconVariant, IconPath[]>

export type StaticIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Pixels or any CSS length. Default 24. */
  size?: number | string
  /** `duo` (default), `cut` or `line` */
  variant?: IconVariant
  /** Names the icon for screen readers. Leave it out when nearby text already says it. */
  title?: string
}

export type IconProps = StaticIconProps & {
  /**
   * `hover` (default) plays when the pointer or keyboard focus reaches the icon,
   * or the button or link around it. `mount` plays once on first render.
   */
  motion?: "hover" | "mount" | "none"
}
