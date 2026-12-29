import { useId } from "react"
import type { IconData, StaticIconProps } from "./icon-data.js"
import { Paint } from "./paint.js"

/** Draws an icon with no client code. Safe in server components. */
export function createStaticIcon(name: string, data: IconData) {
  function StaticIcon({ size = 24, variant = "solid", title, ...props }: StaticIconProps) {
    const id = useId()
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        role={title ? "img" : undefined}
        aria-hidden={title ? undefined : true}
        {...props}
      >
        {title ? <title>{title}</title> : null}
        <Paint paths={data[variant]} variant={variant} id={id} />
      </svg>
    )
  }
  StaticIcon.displayName = name
  return StaticIcon
}
