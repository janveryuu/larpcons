"use client"

import type { CSSProperties } from "react"
import type { IconPath, IconVariant } from "@larpcons/react"
import { Glyph, Icon } from "@/components/glyph"
import samples from "@/lib/generated/samples.json"
import { COLORS, STYLES } from "@/lib/icons"
import { setLook, useLook, useStep, type Step } from "@/lib/look"
import { radioKeys } from "@/components/segmented"

const SAMPLES = samples as unknown as Record<Step, Record<IconVariant, IconPath[]>>

/** Four styles, shown rather than described */
export function StylePicker({ onPick, className = "" }: { onPick?: (style: IconVariant) => void; className?: string }) {
  const { variant } = useLook()
  const step = useStep()
  const pick = (style: IconVariant): void => { setLook({ variant: style }); onPick?.(style) }
  return (
    <div role="radiogroup" aria-label="Icon style" className={`grid grid-cols-4 gap-1.5 ${className}`} onKeyDown={(e) => radioKeys(e, STYLES.map((s) => s.value), variant, pick)}>
      {STYLES.map(({ value, label }) => (
        <button key={value} type="button" role="radio" aria-checked={variant === value} tabIndex={variant === value ? 0 : -1} onClick={() => pick(value)} className="grid justify-items-center gap-1.5 rounded-md border border-transparent bg-foreground/5 pt-3 pb-2 text-[13px] text-muted-foreground transition-[background-color,border-color,color,scale] hover:text-foreground active:scale-[0.97] aria-checked:border-foreground aria-checked:text-foreground">
          <Glyph paths={SAMPLES[step][value]} variant={value} size={26} live />
          {label}
        </button>
      ))}
    </div>
  )
}

export function Swatches({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Icon colour" className="-mx-1.5 flex justify-between" onKeyDown={(e) => radioKeys(e, COLORS.map((c) => c.value), value, onChange)}>
      {COLORS.map((c) => (
        <button key={c.name} type="button" role="radio" aria-checked={value === c.value} aria-label={c.name} title={c.name} tabIndex={value === c.value ? 0 : -1} onClick={() => onChange(c.value)} className="group grid h-11 min-w-0 flex-1 place-items-center">
          <span className="grid size-6 place-items-center rounded-[calc(var(--rond)*0.5%)] text-background transition-[scale,box-shadow] duration-200 ease-out group-hover:scale-110 group-aria-checked:shadow-[0_0_0_2px_var(--popover),0_0_0_4px_var(--foreground)]" style={{ background: c.value || "var(--foreground)" }} />
        </button>
      ))}
    </div>
  )
}

export function SizeSlider({ value, onChange }: { value: number; onChange: (size: number) => void }) {
  const share = ((value - 16) / 48) * 100
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-4">
      <input type="range" min={16} max={64} step={4} value={value} aria-label="Icon size" aria-valuetext={`${value} pixels`} onChange={(e) => onChange(Number(e.target.value))} className="range" style={{ "--fill": `calc(${share}% + ${(0.5 - share / 100) * 20}px)`, "--thumb": "20px" } as CSSProperties} />
      <output className="w-[4ch] text-right text-[13px] text-muted-foreground tabular-nums">{value}px</output>
    </div>
  )
}

export function Search({ value, onChange, field, count }: { value: string; onChange: (text: string) => void; field: React.Ref<HTMLInputElement>; count: number }) {
  return (
    <label className="relative block">
      <span className="sr-only">Search icons</span>
      <Icon name="search" className="pointer-events-none absolute top-3 left-3.5 text-muted-foreground" live={false} />
      <input
        ref={field}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onChange("")}
        placeholder={`Search ${count} icons`}
        autoComplete="off"
        enterKeyHint="search"
        className="h-11 w-full rounded-control border border-input bg-background pr-10 pl-11 text-base outline-offset-0 placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
      />
      <kbd aria-hidden className="pointer-events-none absolute top-2.5 right-3 hidden size-6 place-items-center rounded-xs border font-mono text-[13px] text-muted-foreground lg:grid">/</kbd>
    </label>
  )
}
