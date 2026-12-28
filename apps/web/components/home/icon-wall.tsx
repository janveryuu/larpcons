"use client"

import Link from "next/link"
import { useDeferredValue, useEffect, useRef, useState, type CSSProperties } from "react"
import { useInView } from "motion/react"
import { playIcon } from "@larpcons/react"
import { buttonClass } from "@/components/button"
import { Glyph, Icon } from "@/components/glyph"
import { findIcons, ICONS, STYLES } from "@/lib/icons"
import { COLLECTIONS } from "@/lib/collections"
import { setLook, useLook, useStep } from "@/lib/look"
import { usePack } from "@/lib/use-pack"
import { useStill } from "@/lib/use-still"

// The two neutral collections would disappear into the page.
const LIGHTS = COLLECTIONS.filter((c) => c.name !== "Navigation" && c.name !== "Status")
const light = (i: number) => LIGHTS[(i * 5 + Math.floor(i / 7)) % LIGHTS.length]!

/** Every icon in the set. Pointing at one sends a small wave through its neighbours. */
export function IconWall() {
  const [query, setQuery] = useState("")
  const found = findIcons(useDeferredValue(query))
  const { variant } = useLook()
  const { pack, variant: drawn } = usePack(useStep(), variant)
  const grid = useRef<HTMLUListElement>(null)

  const wave = (index: number, reach: number): void => {
    const box = grid.current
    if (!box) return
    const columns = getComputedStyle(box).gridTemplateColumns.split(" ").length
    const cells = box.children
    const row = Math.floor(index / columns)
    const column = index % columns
    for (let r = row - reach; r <= row + reach; r++) {
      for (let c = Math.max(0, column - reach); c <= Math.min(columns - 1, column + reach); c++) {
        const i = r * columns + c
        const far = Math.hypot(r - row, c - column)
        const name = found[i]?.name
        const svg = cells[i]?.querySelector("svg")
        if (!name || !svg || far > reach) continue
        setTimeout(() => playIcon(svg, pack[name]!), far * 70)
      }
    }
  }

  // The first time the wall comes into view, one wave of colour runs across it.
  const still = useStill()
  const seen = useInView(grid, { once: true, amount: 0.2 })
  useEffect(() => {
    const box = grid.current
    if (!seen || still || !box) return
    const columns = getComputedStyle(box).gridTemplateColumns.split(" ").length
    box.querySelectorAll<HTMLElement>(".wall-cell").forEach((cell, i) => {
      const delay = (Math.floor(i / columns) + (i % columns)) * 48
      const { color, ink } = light(i)
      cell.animate([{ background: color, color: ink }, { background: color, color: ink, offset: 0.2 }, { background: "transparent" }], { duration: 800, delay, easing: "ease-out" })
    })
  }, [seen, still])

  return (
    <section aria-labelledby="wall" className="border-b">
      <div className="wrap grid gap-6 pt-[clamp(56px,7vw,112px)] pb-8 lg:items-end justify-items-center text-center">
        <h2 id="wall" className="display display-2">{ICONS.length} icons,<br />three ways each</h2>
        <div className="flex flex-col gap-3 sm:flex-row max-sm:w-full">
          <label className="relative block sm:w-[280px]">
            <span className="sr-only">Search icons</span>
            <Icon name="search" className="pointer-events-none absolute top-3 left-3.5 text-muted-foreground" live={false} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try “trash” or “money”"
              autoComplete="off"
              className="h-11 w-full rounded-control border border-input bg-card pr-3 pl-11 text-base outline-offset-0 placeholder:text-muted-foreground"
            />
          </label>
          <div role="radiogroup" aria-label="Icon style" className="flex rounded-control bg-muted p-1">
            {STYLES.map((style) => (
              <button
                key={style.value}
                type="button"
                role="radio"
                aria-checked={variant === style.value}
                onClick={() => {
                  setLook({ variant: style.value })
                }}
                className="min-h-9 flex-1 rounded-[calc(var(--rond)*0.18px)] px-4 text-[15px] text-muted-foreground transition-colors hover:text-foreground aria-checked:bg-background aria-checked:text-foreground aria-checked:shadow-[0_1px_2px_rgb(0_0_0/0.1)]"
              >
                {style.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="overflow-hidden border-t">
        <ul ref={grid} data-few={query ? "" : undefined} className={query ? "grid grid-cols-[repeat(auto-fit,minmax(72px,112px))] justify-center" : "wall-grid -mr-px -mb-px grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-12 2xl:grid-cols-16"}>
          {found.map((icon, i) => (
            <li key={icon.name} className={!query && i >= 50 ? "max-sm:hidden" : undefined}>
              <Link
                href={`/icons/${icon.name}`}
                prefetch={false}
                aria-label={icon.name.replace(/-/g, " ")}
                onPointerEnter={(e) => e.pointerType === "mouse" && wave(i, 1.5)}
                onFocus={() => wave(i, 0)}
                className="wall-cell grid aspect-square place-items-center border-r border-b in-data-few:-mr-px in-data-few:border-l focus-visible:outline-offset-[-3px]"
                style={{ "--c": light(i).color, "--ink": light(i).ink } as CSSProperties}
              >
                <Glyph paths={pack[icon.name]!} variant={drawn} size="34%" />
              </Link>
            </li>
          ))}
          {query ? null : (
            <li className="hidden sm:col-span-3 sm:block lg:col-span-7 2xl:col-span-3">
              <Link href="/icons" className="group flex size-full items-center justify-center gap-3 border-r border-b px-4 text-[17px] font-medium transition-colors duration-150 hover:bg-foreground hover:text-background focus-visible:outline-offset-[-3px]">
                Search and copy
                <span className="transition-[translate] duration-300 ease-out group-hover:translate-x-1"><Icon name="arrow-right" live={false} /></span>
              </Link>
            </li>
          )}
        </ul>
        {query ? null : (
          <div className="wrap border-t py-5 sm:hidden">
            <Link href="/icons" className={buttonClass("quiet", "w-full")}>Browse all {ICONS.length}</Link>
          </div>
        )}
        {found.length === 0 ? (
          <div className="wrap flex flex-col items-start gap-4 py-20">
            <p className="display display-3">No icon for “{query}” yet</p>
            <p className="text-muted-foreground">The drawing skill can make one that matches the set.</p>
            <Link href="/skills" className={buttonClass("quiet")}>See the drawing skill</Link>
          </div>
        ) : null}
      </div>
    </section>
  )
}
