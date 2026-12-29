"use client"

import type { KeyboardEvent } from "react"

/** Arrow keys for a group of radio buttons, as in a native one. */
export function radioKeys<T>(e: KeyboardEvent<HTMLElement>, values: readonly T[], value: T, onChange: (value: T) => void): void {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
  if (!step) return
  e.preventDefault()
  const next = (values.indexOf(value) + step + values.length) % values.length
  onChange(values[next]!)
  e.currentTarget.querySelectorAll<HTMLElement>("[role=radio]")[next]?.focus()
}

/** One choice out of a few. Arrow keys move, as in a native radio group. */
export function Segmented<T extends string | number>({ label, value, options, onChange, className = "" }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void; className?: string }) {
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={(e) => radioKeys(e, options.map((o) => o.value), value, onChange)} className={`flex h-11 rounded-control bg-muted p-1 ${className}`}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          tabIndex={option.value === value ? 0 : -1}
          onClick={() => onChange(option.value)}
          className="relative flex-1 rounded-[calc(var(--rond)*0.18px)] px-3.5 text-[15px] whitespace-nowrap text-muted-foreground transition-colors after:absolute after:-inset-y-1 after:inset-x-0 hover:text-foreground aria-checked:bg-background aria-checked:text-foreground aria-checked:shadow-[0_1px_2px_rgb(0_0_0/0.1)]"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
