"use client"

import { useState } from "react"

const SETS: [string, string][] = [
  ["Capitals", "ABCDEFGHIJKLMNOPQRSTUVWXYZ"],
  ["Small letters", "abcdefghijklmnopqrstuvwxyz"],
  ["Figures", "0123456789"],
  ["Accents", "ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØŒÙÚÛÜÝÞŠŽàáâãäåæçèéêëìíîïðñòóôõöøœùúûüýÿþßšž"],
  ["Marks and signs", ".,:;…·•!¡?¿'\"‘’“”‚„‹›«»-–—_/\\|()[]{}@&#%*+−±×÷=<>~^°©®™$€£¥₱¢←↑→↓"],
]

export function GlyphGrid() {
  const [shown, setShown] = useState("g")
  const code = `U+${shown.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="order-2 lg:order-1">
        {SETS.map(([name, glyphs]) => (
          <section key={name} aria-label={name} className="pb-8">
            <h3 className="pb-3 text-[15px] text-muted-foreground">{name}</h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(52px,1fr))]">
              {Array.from(glyphs).map((glyph) => (
                <button
                  key={glyph}
                  type="button"
                  aria-pressed={glyph === shown}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setShown(glyph)}
                  onFocus={() => setShown(glyph)}
                  onClick={() => setShown(glyph)}
                  className="display grid h-[60px] place-items-center rounded-md text-[28px] tracking-normal transition-colors duration-100 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                >
                  {glyph}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="order-1 lg:order-2">
        <div className="sticky top-20 overflow-hidden rounded-lg border bg-card">
          <div className="relative grid h-[clamp(240px,34vw,420px)] place-items-center overflow-hidden">
            <span aria-hidden className="display -translate-y-[6%] text-[clamp(190px,24vw,320px)] leading-none tracking-normal">{shown}</span>
          </div>
          <p className="flex justify-between border-t px-4 py-3 font-mono text-[13px] text-muted-foreground"><span>{code}</span><span aria-live="polite">{shown}</span></p>
        </div>
      </div>
    </div>
  )
}
