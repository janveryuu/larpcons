import type { IconData, StaticIconProps } from "./icon-data.js"

/** Draws an icon with no client code. Safe in server components. */
export function createStaticIcon(name: string, data: IconData) {
  function StaticIcon({ size = 24, variant = "duo", title, ...props }: StaticIconProps) {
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
        {data[variant].map(([d, back], i) => (
          <path key={i} d={d} opacity={back && variant === "duo" ? 0.38 : undefined} />
        ))}
      </svg>
    )
  }
  StaticIcon.displayName = name
  return StaticIcon
}
