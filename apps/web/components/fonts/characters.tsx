"use client"

import { useState, type CSSProperties } from "react"
import { CopyMark, useCopy } from "@/components/copy"
import { Segmented } from "@/components/segmented"
import type { Font } from "@/lib/fonts"

const SETS = [
  { value: "capitals", label: "Capitals", glyphs: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" },
  { value: "small", label: "Small", glyphs: "abcdefghijklmnopqrstuvwxyz" },
  { value: "figures", label: "Figures", glyphs: "0123456789" },
  { value: "accents", label: "Accents", glyphs: "ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØŒÙÚÛÜÝÞŠŽàáâãäåæçèéêëìíîïðñòóôõöøœùúûüýÿþßšž" },
  { value: "signs", label: "Signs", glyphs: ".,:;…·•!¡?¿'\"‘’“”‚„‹›«»-–—_/\\|()[]{}@&#%*+−±×÷=<>~^°©®™$€£¥₱¢←↑→↓" },
]

/** One letter at a time on its real lines, beside everything the font has. A press copies the letter. */
export function Characters({ font }: { font: Font }) {
  const [set, setSet] = useState("small")
  const [shown, setShown] = useState("g")
  const [state, copy] = useCopy()
  const m = font.metrics
  const line = (y: number): CSSProperties => ({ top: `calc(var(--f) * ${(m.top - y) / m.unit})` })
  const glyphs = Array.from(SETS.find((s) => s.value === set)!.glyphs)
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="@container overflow-hidden rounded-[calc(var(--rond)*0.44px)] lg:sticky lg:top-36 lg:self-start" style={{ background: font.color, color: font.ink }}>
        <div className="relative [--f:min(78cqw,430px)]" style={{ height: `calc(var(--f) * ${(m.top - m.bottom) / m.unit})` }}>
          {([[m.capital, "Capitals"], [m.small, "Small letters"], [0, "Baseline"], [m.below, "Tails"]] as const).map(([y, name]) => (
            <span key={name} aria-hidden className="absolute inset-x-0 border-t border-current/35 pl-4 text-[13px] leading-none" style={line(y)}><span className="block pt-1.5 opacity-80">{name}</span></span>
          ))}
          <span aria-hidden className={`absolute inset-0 text-center text-[length:var(--f)] !tracking-normal ${font.className}`} style={{ lineHeight: (m.top - m.bottom) / m.unit, fontWeight: font.weight[2] }}>{shown}</span>
        </div>
        <button type="button" onClick={() => copy(shown)} className="flex min-h-14 w-full items-center gap-3 px-4 text-[15px] transition-opacity hover:opacity-75">
          <span className="font-mono">U+{shown.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}</span>
          <span className="ml-auto" aria-live="polite">{state === "done" ? "Copied" : state === "failed" ? "Copy failed" : `Copy ${shown}`}</span><CopyMark state={state} />
        </button>
      </div>
      <div className="min-w-0">
        <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none]"><Segmented label="Character set" value={set} options={SETS} onChange={(next) => { setSet(next); setShown(Array.from(SETS.find((s) => s.value === next)!.glyphs)[next === "small" ? 6 : 0]!) }} className="min-w-max" /></div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(clamp(52px,5.4vw,78px),1fr))] pt-4">
          {glyphs.map((glyph) => (
            <button
              key={glyph}
              type="button"
              aria-pressed={glyph === shown}
              aria-label={`Copy ${glyph}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && setShown(glyph)}
              onFocus={() => setShown(glyph)}
              onClick={() => { setShown(glyph); void copy(glyph) }}
              className={`grid aspect-square place-items-center rounded-md text-[clamp(24px,2.6vw,38px)] !leading-none !tracking-normal transition-[background-color,color,scale] duration-100 active:scale-[0.92] aria-pressed:bg-primary aria-pressed:text-primary-foreground ${font.className}`}
              style={{ fontWeight: font.weight[2] }}
            >
              {glyph}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
