"use client"

import { useRef, type PointerEvent } from "react"
import { useRound } from "@/lib/look"
import { FONTS, type Font } from "@/lib/fonts"
import { radioKeys } from "@/components/segmented"

/** The name of the font, set in the font. Letters near the pointer get heavier and rounder. */
function Word({ font }: { font: Font }) {
  const box = useRef<HTMLSpanElement>(null)
  const round = useRound()
  const [low, high, rest] = font.weight
  const move = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse") return
    for (const letter of box.current!.children as HTMLCollectionOf<HTMLElement>) {
      const r = letter.getBoundingClientRect()
      const near = Math.max(0, 1 - Math.abs(e.clientX - r.left - r.width / 2) / (r.height * 0.9))
      letter.style.fontWeight = String(Math.round(low + (high - low) * near ** 1.3))
      letter.style.fontVariationSettings = `"ROND" ${Math.round(round + (100 - round) * near)}`
    }
  }
  const leave = (): void => { for (const letter of box.current!.children as HTMLCollectionOf<HTMLElement>) { letter.style.fontWeight = ""; letter.style.fontVariationSettings = "" } }
  return (
    <span className="absolute inset-0 grid place-items-center pb-[4cqw]" onPointerMove={move} onPointerLeave={leave}>
      <span ref={box} aria-hidden className={`flex text-[23cqw] leading-none whitespace-nowrap ${font.className}`} style={{ fontWeight: rest, fontVariationSettings: `"ROND" ${round}` }}>
        {Array.from(font.name).map((letter, i) => <span key={i} className="transition-[font-weight,font-variation-settings] duration-300 ease-out">{letter}</span>)}
      </span>
    </span>
  )
}

/** Two tiles. The one you are looking at takes the room. */
export function FontPicker({ value, onChange }: { value: Font["id"]; onChange: (id: Font["id"]) => void }) {
  return (
    <div role="radiogroup" aria-label="Font" onKeyDown={(e) => radioKeys(e, FONTS.map((f) => f.id), value, onChange)} className="grid gap-2.5 transition-[grid-template-columns] duration-500 ease-[cubic-bezier(.6,0,.2,1)] sm:gap-4" style={{ gridTemplateColumns: value === "display" ? "1.9fr 1fr" : "1fr 1.9fr" }}>
      {FONTS.map((font) => (
        <button key={font.id} type="button" role="radio" aria-checked={font.id === value} aria-label={`${font.name}. ${font.job}`} tabIndex={font.id === value ? 0 : -1} onClick={() => onChange(font.id)} className="group @container relative h-[clamp(190px,33vw,440px)] min-w-0 overflow-hidden rounded-[calc(var(--rond)*0.44px)] text-left transition-[scale] active:scale-[0.99]" style={{ background: font.color, color: font.ink }}>
          <Word font={font} />
          <span className="pointer-events-none absolute inset-x-[clamp(14px,2vw,28px)] bottom-[clamp(12px,1.6vw,24px)] text-[clamp(13px,1.3vw,18px)] leading-tight opacity-0 transition-opacity duration-300 group-aria-checked:opacity-100">{font.job}</span>
        </button>
      ))}
    </div>
  )
}
