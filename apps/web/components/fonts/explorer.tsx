"use client"

import { useRef } from "react"
import { buttonClass } from "@/components/button"
import { Code } from "@/components/code"
import { Characters } from "@/components/fonts/characters"
import { FontPicker } from "@/components/fonts/picker"
import { TypeTester } from "@/components/fonts/tester"
import { InUse } from "@/components/fonts/use"
import { Icon } from "@/components/glyph"
import { Segmented } from "@/components/segmented"
import { FONTS, type Font } from "@/lib/fonts"
import { useQuery } from "@/lib/use-query"

const PARTS = [["try", "Try it"], ["use", "In use"], ["characters", "Characters"], ["download", "Download"]] as const
const space = "scroll-mt-11 max-sm:scroll-mt-20 border-t py-[clamp(40px,5vw,80px)]"

/** One font at a time, always in the same order: try it, see it used, look at every character, take it home. */
export function FontExplorer() {
  const [params, setParams] = useQuery()
  const font = FONTS.find((f) => f.id === params.get("font")) ?? FONTS[0]
  const body = useRef<HTMLDivElement>(null)

  /** Switching keeps you at the same part of the page, now about the other font. */
  const change = (id: Font["id"]): void => {
    const parts = [...body.current!.children] as HTMLElement[]
    const at = parts.findLast((el) => el.getBoundingClientRect().top < 200)
    setParams({ font: id === "display" ? undefined : id })
    if (at) requestAnimationFrame(() => at.scrollIntoView())
  }

  return (
    <div className="wrap">
      <FontPicker value={font.id} onChange={change} />
      <p className="lead mx-auto max-w-[56ch] py-7 text-center" aria-live="polite">{font.about}</p>
      <div className="sticky top-16 z-20 -mx-4 flex flex-wrap items-center justify-between gap-x-4 border-t bg-background/92 px-4 py-2.5 backdrop-blur-md">
        <Segmented label="Font" value={font.id} options={FONTS.map((f) => ({ value: f.id, label: f.name }))} onChange={change} className="max-sm:w-full" />
        <nav aria-label="Parts of this page" className="flex max-sm:w-full max-sm:justify-between">
          {PARTS.map(([id, label]) => <a key={id} href={`#${id}`} className="flex min-h-11 items-center rounded-control text-[15px] text-muted-foreground transition-colors hover:text-foreground sm:px-3.5">{label}</a>)}
        </nav>
      </div>

      <div ref={body}>
        <section id="try" aria-label="Try it" className={space}><TypeTester key={font.id} font={font.id} /></section>
        <section id="use" aria-labelledby="use-title" className={space}><h2 id="use-title" className="display display-3 pb-6">In use</h2><InUse font={font.id} /></section>
        <section id="characters" aria-labelledby="characters-title" className={space}><h2 id="characters-title" className="display display-3 pb-6">Characters</h2><Characters key={font.id} font={font} /></section>
        <section id="download" aria-labelledby="download-title" className={space}>
          <h2 id="download-title" className="display display-3 pb-6">Download {font.name}</h2>
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="min-w-0">
              <ul className="border-t">
                {font.files.map(([file, name, note], i) => (
                  <li key={file} className="flex items-center gap-4 border-b py-4">
                    <div className="min-w-0 flex-1"><p className="font-semibold">{name}</p><p className="text-[15px] text-muted-foreground">{note}</p></div>
                    <a href={`/fonts/${file}`} download aria-label={`Download ${font.name}, ${name.toLowerCase()}`} className={buttonClass(i ? "quiet" : "solid")}><Icon name="download" size={18} />Download</a>
                  </li>
                ))}
              </ul>
              <p className="pt-5 text-[15px] text-muted-foreground">Free for any project under the <a href="/fonts/OFL.txt" className="link">SIL Open Font License</a>.{font.id === "text" ? " Adapted from Allo by Josh Puckett and Inter by Rasmus Andersson." : ""}</p>
            </div>
            <Code title="styles.css" code={font.css} />
          </div>
        </section>
      </div>
    </div>
  )
}
