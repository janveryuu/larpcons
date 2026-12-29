"use client"

import { LateLink } from "@/components/late-link"
import { useDeferredValue, useEffect, useRef, useState } from "react"
import type { IconVariant } from "@larpcons/react"
import { Button, buttonClass } from "@/components/button"
import { CopyButton } from "@/components/copy"
import { Glyph, Icon, type UiName } from "@/components/glyph"
import { IconCard } from "@/components/icons/card"
import { Search, SizeSlider, StylePicker, Swatches } from "@/components/icons/controls"
import { RoundSlider } from "@/components/round-slider"
import { COLORS, findIcons, GROUPS, ICONS, STYLES, toSvg, type IconMeta } from "@/lib/icons"
import { setLook, useLook, useStep } from "@/lib/look"
import { reactSnippet } from "@/lib/snippets"
import { usePack } from "@/lib/use-pack"
import { useQuery } from "@/lib/use-query"
import { saveFile, zip } from "@/lib/zip"
import { Sheet } from "@/registry/motion/sheet"

const words = (name: string): string => name.replace(/-/g, " ")
const MARKS: Record<string, UiName> = { Interface: "sliders", Development: "code", Communication: "chat", Files: "folder", Media: "play", People: "users", Everyday: "gift", Arrows: "arrow-right" }
const SHELVES = ["All", ...GROUPS].map((name) => ({ name, mark: MARKS[name] ?? ("grid" as UiName), count: name === "All" ? ICONS.length : ICONS.filter((i) => i.group === name).length }))

export function Explorer() {
  const [params, setParams] = useQuery()
  const query = params.get("q") ?? ""
  const group = GROUPS.find((g) => g.toLowerCase() === params.get("group"))
  const color = COLORS.find((c) => c.value && c.name.toLowerCase() === params.get("color"))?.value ?? ""
  const found = findIcons(useDeferredValue(query), group)
  const picked = ICONS.find((icon) => icon.name === params.get("icon"))
  const { variant } = useLook()
  const step = useStep()
  const { pack, variant: drawn, failed } = usePack(step, variant)
  const [size, setSize] = useState(44)
  const [sheet, setSheet] = useState(false)
  const [choosing, setChoosing] = useState(false)
  const [chosen, setChosen] = useState<Set<string>>(() => new Set())
  const field = useRef<HTMLInputElement>(null)
  const top = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const style = new URLSearchParams(window.location.search).get("style")
    if (STYLES.some((s) => s.value === style)) setLook({ variant: style as IconVariant })
    const press = (e: KeyboardEvent): void => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
      if (e.key !== "/" || typing || e.metaKey || e.ctrlKey) return
      const box = [...document.querySelectorAll<HTMLInputElement>("main input[type=search]")].find((el) => el.offsetParent)
      if (!box) return
      e.preventDefault()
      box.focus()
    }
    window.addEventListener("keydown", press)
    return () => window.removeEventListener("keydown", press)
  }, [])

  /** A new filter starts at its first icon, not wherever the last one was scrolled to. */
  const back = (): void => {
    const y = top.current!.getBoundingClientRect().top + scrollY - 80
    if (scrollY > y) scrollTo({ top: y })
  }
  const search = (text: string): void => { setParams({ q: text || undefined, icon: undefined }); back() }
  const browse = (name: string): void => { setParams({ group: name === "All" ? undefined : name.toLowerCase(), icon: undefined }); back() }
  const paint = (value: string): void => setParams({ color: COLORS.find((c) => c.value && c.value === value)?.name.toLowerCase() })
  const select = (icon: IconMeta): void => {
    if (!choosing) return setParams({ icon: icon.name })
    setChosen((was) => {
      const next = new Set(was)
      if (!next.delete(icon.name)) next.add(icon.name)
      return next
    })
  }
  const move = (by: number): void => {
    const list = picked && found.includes(picked) ? found : ICONS
    setParams({ icon: list[(list.indexOf(picked!) + by + list.length) % list.length]!.name })
  }
  const chosenIcons = ICONS.filter((icon) => chosen.has(icon.name))
  const sections = query || group ? [{ name: group ?? "Found", icons: found }] : GROUPS.map((name) => ({ name, icons: found.filter((i) => i.group === name) }))
  const several = <Button kind={choosing ? "solid" : "quiet"} aria-pressed={choosing} onClick={() => { setChoosing(!choosing); setChosen(new Set()) }}>{choosing ? "Done" : "Select several"}</Button>
  const looks = (
    <>
      <div><p className="pb-2 text-[13px] text-muted-foreground">Style</p><StylePicker onPick={(style) => setParams({ style: style === "solid" ? undefined : style })} /></div>
      <div className="grid">
        <p className="text-[13px] text-muted-foreground">Roundness</p><RoundSlider thumb={20} />
        <p className="text-[13px] text-muted-foreground">Size</p><SizeSlider value={size} onChange={setSize} />
        <p className="text-[13px] text-muted-foreground">Colour</p><Swatches value={color} onChange={paint} />
      </div>
    </>
  )

  return (
    <div className="wrap pb-24">
      <div aria-hidden className="pt-[clamp(28px,2.6vw,40px)] pb-[clamp(20px,2vw,28px)] text-center"><p className="display display-2">{ICONS.length} icons</p></div>
      <div ref={top} className="grid gap-x-[clamp(24px,2.6vw,40px)] lg:grid-cols-[276px_minmax(0,1fr)]">
        <aside aria-label="Find and style icons" className="hidden lg:block">
          <div className="sticky top-20 grid max-h-[calc(100svh-96px)] gap-5 overflow-y-auto overscroll-contain rounded-xl border bg-popover p-4 [scrollbar-width:thin]">
            <Search value={query} onChange={search} field={field} count={ICONS.length} />
            <div role="group" aria-label="Filter by group" className="grid">
              {SHELVES.map(({ name, mark, count }) => (
                <button key={name} type="button" aria-pressed={name === (group ?? "All")} onClick={() => browse(name)} className="relative flex h-9 items-center gap-3 rounded-md px-2.5 text-[15px] text-muted-foreground transition-colors after:absolute after:-inset-y-1 after:inset-x-0 hover:text-foreground aria-pressed:bg-foreground/7 aria-pressed:text-foreground">
                  <Icon name={mark} size={19} className="text-foreground" /><span className="flex-1 text-left">{name}</span><span className="text-[13px] tabular-nums">{count}</span>
                </button>
              ))}
            </div>
            {looks}
            {several}
          </div>
        </aside>

        <div className="min-w-0">
          <div className="sticky top-16 z-20 -mx-4 grid gap-2 border-b bg-background/92 px-4 py-3 backdrop-blur-md lg:hidden">
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <Search value={query} onChange={search} field={null} count={ICONS.length} />
              <Button kind="quiet" onClick={() => setSheet(true)}><Icon name="sliders" size={18} live={false} />Style</Button>
            </div>
            <div className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none]" role="group" aria-label="Filter by group">
              {SHELVES.map(({ name }) => <button key={name} type="button" aria-pressed={name === (group ?? "All")} onClick={() => browse(name)} className="min-h-11 shrink-0 rounded-control px-3.5 text-[15px] text-muted-foreground transition-colors aria-pressed:bg-foreground/8 aria-pressed:text-foreground">{name}</button>)}
            </div>
          </div>

          <p className="sr-only" role="status">{found.length} icons found</p>
          {failed ? <p className="border-b py-3 text-[15px]">That style did not load. Check your connection, then pick it again.</p> : null}
          {found.length ? sections.map((section) => (
            <section key={section.name} aria-label={section.name} className="pb-10 max-lg:pt-6">
              <h2 className="flex items-baseline gap-2.5 pb-3 text-[17px] font-medium">{section.name}<span className="text-[15px] font-normal text-muted-foreground tabular-nums">{section.icons.length}</span></h2>
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-x-2.5 gap-y-4 sm:grid-cols-[repeat(auto-fill,minmax(124px,1fr))]" style={{ color: color || undefined }}>
                {section.icons.map((icon) => (
                  <li key={icon.name}>
                    <button type="button" aria-pressed={choosing ? chosen.has(icon.name) : undefined} aria-haspopup={choosing ? undefined : "dialog"} onClick={() => select(icon)} className="group block w-full rounded-[calc(var(--rond)*0.28px)] text-center">
                      <span data-tile={icon.name} className="relative grid aspect-square place-items-center rounded-[calc(var(--rond)*0.28px)] bg-cell transition-[background-color,box-shadow,scale] duration-200 ease-out group-hover:bg-card group-hover:shadow-[0_0_0_1px_var(--border),0_10px_24px_-10px_rgb(0_0_0/0.28)] group-active:scale-[0.96] group-aria-pressed:shadow-[0_0_0_2px_var(--foreground)]">
                        <Glyph paths={pack[icon.name]!} variant={drawn} size={size} live />
                        <span className="absolute top-1.5 right-1.5 grid size-6 scale-50 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 transition-[opacity,scale] duration-150 group-aria-pressed:scale-100 group-aria-pressed:opacity-100"><Icon name="check" size={14} live={false} /></span>
                      </span>
                      <span className="block truncate pt-2 text-[13px] text-muted-foreground transition-colors group-hover:text-foreground">{words(icon.name)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )) : (
            <div className="flex min-h-[50vh] flex-col items-start justify-center gap-4">
              <p className="display display-3">No icon for “{query}” yet</p>
              <p className="max-w-[44ch] text-muted-foreground">Try a broader word, or let the Draw skill make one that matches the set.</p>
              <div className="flex gap-2">
                <Button onClick={() => setParams({ q: undefined, group: undefined })}>Show all icons</Button>
                <LateLink href="/skills#larpcons-draw" className={buttonClass("quiet")}>See the Draw skill</LateLink>
              </div>
            </div>
          )}
        </div>
      </div>

      <Sheet open={sheet} onOpenChange={setSheet} title="Style">
        <div className="grid gap-5">{looks}<div className="grid" onClick={() => setSheet(false)}>{several}</div></div>
      </Sheet>
      {picked && !choosing ? <IconCard icon={picked} paths={pack[picked.name]!} variant={drawn} size={size} color={color} onColor={paint} onStep={move} onClose={() => setParams({ icon: undefined })} /> : null}

      {choosing ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 backdrop-blur-md">
          <div className="wrap flex flex-wrap items-center gap-2 py-3">
            <p className="mr-auto text-[15px]" role="status">{chosen.size ? `${chosen.size} selected` : "Choose the icons you want"}</p>
            <CopyButton text={reactSnippet(chosenIcons, drawn, size, color)} className={chosen.size ? "" : "pointer-events-none opacity-45"}>Copy React</CopyButton>
            <Button disabled={!chosen.size} onClick={() => saveFile(zip(chosenIcons.map((icon) => ({ name: `${icon.name}.svg`, text: toSvg(icon.name, pack[icon.name]!, drawn, size, color) }))), `icons-${step}-${drawn}.zip`)}>
              <Icon name="download" size={18} live={false} />Download ZIP
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
