import Link from "next/link"
import type { ComponentProps, ReactNode } from "react"

const base =
  "inline-flex min-h-11 select-none items-center justify-center gap-2 rounded-control px-4.5 text-[15px] font-medium whitespace-nowrap transition-[background-color,color,border-color,scale] duration-150 ease-out active:scale-[0.97] disabled:opacity-45 disabled:active:scale-100"
const look = {
  solid: "bg-primary text-primary-foreground hover:bg-primary/85",
  quiet: "border border-border bg-card text-foreground hover:border-input hover:bg-accent/50",
  bare: "text-muted-foreground hover:bg-accent hover:text-foreground",
}
type Kind = keyof typeof look

export const buttonClass = (kind: Kind = "solid", extra = ""): string => `${base} ${look[kind]} ${extra}`

export function Button({ kind = "solid", className = "", ...props }: ComponentProps<"button"> & { kind?: Kind }) {
  return <button type="button" className={buttonClass(kind, className)} {...props} />
}

export function ButtonLink({ kind = "solid", className = "", href, children }: { kind?: Kind; className?: string; href: string; children: ReactNode }) {
  return (
    <Link href={href} className={buttonClass(kind, className)}>
      {children}
    </Link>
  )
}
