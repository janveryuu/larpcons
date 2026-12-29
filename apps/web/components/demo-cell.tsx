"use client"

import Link from "next/link"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { useInView, useReducedMotion } from "motion/react"
import { Demo } from "@/components/demos"
import { Icon } from "@/components/glyph"
import { Stage } from "@/lib/autoplay"
import { tint } from "@/lib/collections"
import type { ComponentInfo } from "@/lib/components"
import type { Spot } from "@/lib/wall"

/** One object on a quiet ground. The name under it is the way in, and so is the arrow. */
export function DemoCell({ item, two, three, eager, play }: { item: ComponentInfo; two: Spot; three: Spot; eager: boolean; play: boolean }) {
  const cell = useRef<HTMLLIElement>(null)
  const near = useInView(cell, { once: true, margin: "700px 0px" })
  const seen = useInView(cell, { amount: 0.6 })
  const still = useReducedMotion()
  // It stops the moment someone wants to use it, and starts again a little after they leave.
  const [busy, setBusy] = useState(false)
  const later = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(later.current), [])
  const take = (): void => { clearTimeout(later.current); setBusy(true) }
  const leave = (): void => { clearTimeout(later.current); later.current = setTimeout(() => setBusy(Boolean(cell.current?.contains(document.activeElement))), 2500) }
  const place = { "--h": `${two.height}px`, "--c2": two.col + 1, "--r2": two.top / 4 + 1, "--s2": two.height / 4, "--h3": `${three.height}px`, "--c3": three.col + 1, "--r3": three.top / 4 + 1, "--s3": three.height / 4 }
  return (
    <li ref={cell} onPointerEnter={take} onPointerLeave={leave} onFocus={take} onBlur={leave} style={{ ...place, ...tint(item.group) } as CSSProperties} className="wall-cell group/cell relative flex min-w-0 flex-col overflow-clip bg-(--cell) transition-colors duration-300">
      <div className="grid min-h-0 flex-1 place-items-center px-3 pt-8 max-[400px]:[zoom:0.94] max-[375px]:[zoom:0.86] max-[340px]:[zoom:0.74] sm:px-5 [&>*]:max-w-full"><Stage value={play && seen && !busy && !still}>{near || eager ? <Demo slug={item.slug} /> : null}</Stage></div>
      <Link href={`/motion/${item.slug}`} className="relative z-10 mx-auto mb-2 flex min-h-11 items-center rounded-control px-4 text-[15px] text-muted-foreground transition-colors group-hover/cell:text-foreground hover:text-foreground">{item.name}</Link>
      <Link href={`/motion/${item.slug}`} tabIndex={-1} aria-hidden className="absolute top-3 right-3 z-10 grid size-11 scale-90 place-items-center rounded-full bg-foreground text-background opacity-0 transition-[opacity,scale] duration-200 ease-out group-focus-within/cell:scale-100 group-focus-within/cell:opacity-100 group-hover/cell:scale-100 group-hover/cell:opacity-100 active:scale-95 pointer-coarse:hidden"><span className="-rotate-45"><Icon name="arrow-right" live={false} /></span></Link>
    </li>
  )
}
