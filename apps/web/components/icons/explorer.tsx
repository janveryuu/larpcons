"use client"

import Link from "next/link"
import { useDeferredValue, useEffect, useRef, useState } from "react"
import type { IconVariant } from "@shipcons/react"
import { Button, buttonClass } from "@/components/button"
import { CopyButton } from "@/components/copy"
import { Glyph, Icon } from "@/components/glyph"
import { IconActions } from "@/components/icons/actions"
import { Stage } from "@/components/icons/stage"
import { Segmented } from "@/components/segmented"
import { findIcons, GROUPS, ICONS, STYLES, toSvg, type IconMeta } from "@/lib/icons"
import { setLook, useLook, useStep } from "@/lib/look"
import { reactSnippet } from "@/lib/snippets"
import { usePack } from "@/lib/use-pack"
import { useQuery } from "@/lib/use-query"
import { saveFile, zip } from "@/lib/zip"
import { Sheet } from "@/registry/motion/sheet"

const SIZES = [16, 20, 24, 32, 48].map((value) => ({ value, label: String(value) }))
const words = (name: string): string => name.replace(/-/g, " ")

export function Explorer() {
  const [params, setParams] = useQuery()
  const query = params.get("q") ?? ""
  const group = GROUPS.find((g) => g.toLowerCase() === params.get("group"))
  const found = findIcons(useDeferredValue(query), group)
  const picked = ICONS.find((icon) => icon.name === params.get("icon")) ?? found[0] ?? ICONS[0]!
  const { variant, align } = useLook()
  const middle = align === "center"
  const step = useStep()
  const { pack, variant: drawn, failed } = usePack(step, variant)
  const [size, setSize] = useState(32)
  const [sheet, setSheet] = useState(false)
  const [choosing, setChoosing] = useState(false)
  const [chosen, setChosen] = useState<Set<string>>(() => new Set())
  const field = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const style = new URLSearchParams(window.location.search).get("style")
    if (STYLES.some((s) => s.value === style)) setLook({ variant: style as IconVariant })
    const press = (e: KeyboardEvent): void => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
      if (e.key !== "/" || typing || e.metaKey || e.ctrlKey) return
      e.preventDefault()
      field.current?.focus()
    }
    window.addEventListener("keydown", press)
    return () => window.removeEventListener("keydown", press)
  }, [])

  const select = (icon: IconMeta): void => {
    if (choosing) {
      setChosen((was) => {
        const next = new Set(was)
        if (!next.delete(icon.name)) next.add(icon.name)
        return next
      })
      return
    }
    setParams({ icon: icon.name })
    if (middle || !matchMedia("(min-width: 1024px)").matches) setSheet(true)
  }
  const chosenIcons = ICONS.filter((icon) => chosen.has(icon.name))
  const details = (
    <>
      <Stage paths={pack[picked.name]!} variant={drawn} name={picked.name} />
      <div className="flex items-baseline justify-between gap-4 pt-5">
        <h2 className="display display-3 first-letter:uppercase">{words(picked.name)}</h2>
        <Link href={`/icons/${picked.name}`} className="link inline-flex min-h-11 items-center text-[15px] whitespace-nowrap">Open page</Link>
      </div>
      <p className="pb-5 text-[15px] text-muted-foreground">{picked.tags.join(", ")}</p>
      <IconActions icon={picked} paths={pack[picked.name]!} variant={drawn} size={size} />
    </>
  )

  return (
    <div className="wrap grid lg:grid-cols-[minmax(0,1fr)_348px] lg:gap-10 mid:lg:grid-cols-1">
      <div className="min-w-0 lg:border-r lg:pr-10 mid:lg:border-r-0 mid:lg:pr-0">
        <div aria-hidden className="hidden pt-[clamp(36px,4.4vw,68px)] pb-6 text-center mid:block"><p className="display display-2">{ICONS.length} icons</p></div>
        <div className="sticky top-16 z-20 -mx-4 border-b bg-background/92 px-4 py-3 backdrop-blur-md">
          <div className="flex flex-wrap gap-2 mid:justify-center">
            <label className="relative min-w-[200px] flex-1 mid:md:max-w-[440px]">
              <span className="sr-only">Search icons</span>
              <Icon name="search" className="pointer-events-none absolute top-3 left-3.5 text-muted-foreground" live={false} />
              <input
                ref={field}
                type="search"
                value={query}
                onChange={(e) => setParams({ q: e.target.value, icon: undefined })}
                onKeyDown={(e) => e.key === "Escape" && setParams({ q: undefined })}
                placeholder={`Search ${ICONS.length} icons`}
                autoComplete="off"
                enterKeyHint="search"
                className="h-11 w-full rounded-control border border-input bg-card pr-11 pl-11 text-base outline-offset-0 placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
              />
              <kbd aria-hidden className="pointer-events-none absolute top-2.5 right-3 hidden size-6 place-items-center rounded-xs border font-mono text-[13px] text-muted-foreground md:grid">/</kbd>
            </label>
            <Segmented label="Icon style" value={variant} options={STYLES} onChange={(value) => { setLook({ variant: value }); setParams({ style: value === "duo" ? undefined : value }) }} />
            <Segmented label="Icon size in pixels" value={size} options={SIZES} onChange={setSize} className="max-sm:hidden" />
            <Button kind={choosing ? "solid" : "quiet"} aria-pressed={choosing} onClick={() => { setChoosing(!choosing); setChosen(new Set()) }}>{choosing ? "Done" : "Select several"}</Button>
          </div>
          <div className="-mx-4 mt-2 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] mid:justify-center-safe" role="group" aria-label="Filter by group">
            {["All", ...GROUPS].map((name) => {
              const on = name === "All" ? !group : name === group
              return (
                <button key={name} type="button" aria-pressed={on} onClick={() => setParams({ group: name === "All" ? undefined : name.toLowerCase(), icon: undefined })} className="min-h-11 shrink-0 px-2.5 text-[15px] text-muted-foreground underline-offset-[6px] transition-colors first:pl-0 hover:text-foreground aria-pressed:text-foreground aria-pressed:underline">
                  {name}
                </button>
              )
            })}
          </div>
        </div>

        <p className="sr-only" role="status">{found.length} icons found</p>
        {failed ? <p className="border-b py-3 text-[15px]">That style did not load. Check your connection, then pick it again.</p> : null}
        {found.length ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-1 py-4 pb-24 mid:flex mid:flex-wrap mid:justify-center">
            {found.map((icon) => {
              const on = choosing ? chosen.has(icon.name) : icon.name === picked.name && (!middle || sheet)
              return (
                <li key={icon.name} className="mid:w-[104px]">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => select(icon)}
                    className="group relative flex h-[116px] w-full flex-col items-center justify-center gap-3.5 rounded-lg px-1 transition-[background-color,color,scale] duration-150 hover:bg-accent active:scale-[0.96] aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                  >
                    <span className="grid h-12 place-items-center"><Glyph paths={pack[icon.name]!} variant={drawn} size={size} live /></span>
                    <span className="w-full truncate text-center text-[13px] text-muted-foreground group-aria-pressed:text-primary-foreground/75">{words(icon.name)}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="flex min-h-[50vh] flex-col items-start justify-center gap-4">
            <p className="display display-3">No icon for “{query}” yet</p>
            <p className="max-w-[44ch] text-muted-foreground">Try a broader word, or let the Draw skill make one that matches the set.</p>
            <div className="flex gap-2">
              <Button onClick={() => setParams({ q: undefined, group: undefined })}>Show all icons</Button>
              <Link href="/skills" className={buttonClass("quiet")}>See the Draw skill</Link>
            </div>
          </div>
        )}
      </div>

      <aside aria-label="Selected icon" className="hidden lg:block mid:lg:hidden">
        <div className="sticky top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto py-4">{details}</div>
      </aside>
      <Sheet open={sheet} onOpenChange={setSheet} title={words(picked.name)[0]!.toUpperCase() + words(picked.name).slice(1)}>
        <div className="[&_h2]:hidden">{details}</div>
      </Sheet>

      {choosing ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 backdrop-blur-md">
          <div className="wrap flex flex-wrap items-center gap-2 py-3">
            <p className="mr-auto text-[15px]" role="status">{chosen.size ? `${chosen.size} selected` : "Choose the icons you want"}</p>
            <CopyButton text={reactSnippet(chosenIcons, drawn, size)} className={chosen.size ? "" : "pointer-events-none opacity-45"}>Copy React</CopyButton>
            <Button disabled={!chosen.size} onClick={() => saveFile(zip(chosenIcons.map((icon) => ({ name: `${icon.name}.svg`, text: toSvg(pack[icon.name]!, drawn, size) }))), `icons-${step}-${drawn}.zip`)}>
              <Icon name="download" size={18} live={false} />Download ZIP
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
