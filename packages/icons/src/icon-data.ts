import type { SVGProps } from "react"

/** `solid` has three tones lit from above, `glass` is a tinted pane over solid colour, `cut` is one flat colour, `line` is a 1.5 outline. */
export type IconVariant = "solid" | "glass" | "cut" | "line"

export type IconMotion = {
  frames: Keyframe[]
  duration: number
  delay?: number
  easing?: string
  origin?: string
}

/** 0 catches the light, 1 is the body, 2 is the shade, 3 is a pale mark (Glass only) */
export type IconTone = 0 | 1 | 2 | 3

/** path, tone, motion */
export type IconPath = [d: string, tone?: IconTone, move?: IconMotion]

export type IconData = Record<IconVariant, IconPath[]>

export type StaticIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Pixels or any CSS length. Default 24. */
  size?: number | string
  /** `solid` (default), `glass`, `cut` or `line` */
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
