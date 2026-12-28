"use client"

import { useRef, useState, type CSSProperties } from "react"
import { setLook, useLook } from "@/lib/look"

const LINES = ["Type over this", "Ship it on Friday", "Señor Q bought 26 figs", "Rounder, sharper, yours"]

function Slide({ className = "", label, value, min, max, onChange }: { className?: string; label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  const share = ((value - min) / (max - min)) * 100
  return (
    <label className={`grid grid-cols-[auto_1fr_3ch] items-center gap-4 ${className}`}>
      <span className="text-[15px]">{label}</span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="range" style={{ "--fill": `calc(${share}% + ${(0.5 - share / 100) * 22}px)`, "--thumb": "22px" } as CSSProperties} />
      <output className="text-right text-[15px] tabular-nums">{value}</output>
    </label>
  )
}

/** A line anyone can type in. It starts as real text, so it reads fine before scripts load. */
export function TypeTester({ size = "clamp(52px, 12.6vw, 208px)" }: { size?: string }) {
  const { round } = useLook()
  const [weight, setWeight] = useState(520)
  const box = useRef<HTMLDivElement>(null)
  const turn = useRef(0)
  return (
    <div>
      <div
        ref={box}
        role="textbox"
        aria-label="Try the typeface. Type anything"
        contentEditable="plaintext-only"
        suppressContentEditableWarning
        spellCheck={false}
        tabIndex={0}
        className="display overflow-hidden py-[0.08em] leading-[0.98] break-words outline-none mid:text-center focus-visible:outline-none"
        style={{ fontSize: size, fontWeight: weight }}
      >
        {LINES[0]}
      </div>
      <div className="mt-6 grid gap-x-12 gap-y-1 border-t pt-4 md:grid-cols-[1fr_1fr_auto] md:items-center mid:md:grid-cols-[1fr_auto_1fr]">
        <Slide label="Weight" value={weight} min={300} max={800} onChange={setWeight} />
        <Slide className="mid:md:order-2" label="Roundness" value={round} min={0} max={100} onChange={(value) => setLook({ round: value })} />
        <button
          type="button"
          onClick={() => {
            turn.current = (turn.current + 1) % LINES.length
            if (box.current) box.current.textContent = LINES[turn.current]!
          }}
          className="min-h-11 rounded-control border bg-card mid:md:order-1 px-4 text-[15px] font-medium transition-[border-color,scale] hover:border-input active:scale-[0.97]"
        >
          Another line
        </button>
      </div>
    </div>
  )
}
