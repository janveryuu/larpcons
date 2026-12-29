"use client"

import { useState } from "react"
import { DemoCell } from "@/components/demo-cell"
import { Button } from "@/components/button"
import { Icon } from "@/components/glyph"
import { COLLECTIONS } from "@/lib/collections"
import { COMPONENTS } from "@/lib/components"
import { useQuery } from "@/lib/use-query"
import { pack, WALL } from "@/lib/wall"

const GAP = 12
const HEIGHT = new Map(WALL)
const ORDER = WALL.map(([slug]) => slug)
// Anything missing from the wall still shows, at the end.
const place = (slug: string): number => (ORDER.indexOf(slug) + 1 || 999)
const ITEMS = [...COMPONENTS].sort((a, b) => place(a.slug) - place(b.slug))

/** Every component, narrowed by what it does or by a word. The choice lives in the address bar. */
export function MotionWall() {
  const [params, setParams] = useQuery()
  const [play, setPlay] = useState(true)
  const words = (params.get("q") ?? "").toLowerCase().trim()
  const group = COLLECTIONS.find((c) => c.name.toLowerCase() === params.get("group"))?.name ?? "All"
  const inGroup = ITEMS.filter((c) => group === "All" || c.group === group)
  const found = inGroup.filter((c) => !words || `${c.name} ${c.slug} ${c.summary} ${c.group}`.toLowerCase().includes(words))
  const heights = found.map((c) => HEIGHT.get(c.slug) ?? 420)
  const two = pack(heights, 2, GAP)
  const three = pack(heights, 3, GAP)

  return (
    <>
      <div className="wrap flex flex-col gap-3 pb-8 md:flex-row md:items-center md:justify-center md:gap-8">
        <label className="flex h-11 items-center gap-2.5 rounded-control border border-input bg-card px-3.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring md:w-[300px]">
          <Icon name="search" live={false} />
          <span className="sr-only">Search components</span>
          <input type="search" value={params.get("q") ?? ""} onChange={(e) => setParams({ q: e.target.value || undefined })} placeholder="Try “wallet” or “delete”" autoComplete="off" className="w-full bg-transparent text-[16px] outline-none placeholder:text-muted-foreground" />
        </label>
        <div role="group" aria-label="Collection" className="-mx-1 flex overflow-x-auto px-1 max-md:justify-between">
          {(["All", ...COLLECTIONS.map((c) => c.name)] as const).map((name) => (
            <button key={name} type="button" aria-pressed={name === group} onClick={() => setParams({ group: name === "All" ? undefined : name.toLowerCase() })} className="min-h-11 shrink-0 px-2 text-[15px] text-muted-foreground underline-offset-[6px] transition-colors hover:text-foreground aria-pressed:text-foreground aria-pressed:underline sm:px-2.5">{name}</button>
          ))}
        </div>
        <button type="button" onClick={() => setPlay(!play)} className="flex min-h-11 items-center gap-2 self-start text-[15px] text-muted-foreground transition-colors hover:text-foreground motion-reduce:hidden md:self-auto"><Icon name={play ? "pause" : "play"} live={false} />{play ? "Pause" : "Play"}</button>
        <p role="status" className="sr-only">{found.length} {found.length === 1 ? "component" : "components"}</p>
      </div>
      {found.length ? (
        <ul className="wall-cells wrap pb-[clamp(56px,8vw,112px)]">
          {found.map((item, i) => <DemoCell key={item.slug} item={item} two={two[i]!} three={three[i]!} eager={i < 6} play={play} />)}
        </ul>
      ) : (
        <div className="grid min-h-[360px] place-content-center justify-items-center gap-5 border-t p-6 text-center">
          <p className="display display-3">Nothing matches “{params.get("q")}”</p>
          <Button kind="quiet" onClick={() => setParams({ q: undefined, group: undefined })}>Show all {COMPONENTS.length}</Button>
        </div>
      )}
    </>
  )
}
