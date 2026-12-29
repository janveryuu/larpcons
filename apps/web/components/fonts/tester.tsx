"use client"

import { useRef, useState, type CSSProperties } from "react"
import { setLook, useRound } from "@/lib/look"

const LINES = {
  display: ["Type over this", "Ship it on Friday", "Señor Q bought 26 figs", "Rounder, sharper, yours"],
  text: [
    "Type over this. A paragraph has one job: to be read without anyone noticing the letters. The spacing has to be even and the curves have to stay quiet.",
    "The 7:42 to Lucena leaves from platform 3. Bring the blue folder, two copies of the form and a pen that works.",
    "Your card ending in 0118 was charged ₱1,250.00 on 28 December 2026. If that was not you, tell us and we will stop the card.",
  ],
}

function Slide({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  const share = ((value - min) / (max - min)) * 100
  return (
    <label className="grid min-w-0 grid-cols-[auto_1fr_3ch] items-center gap-4">
      <span className="text-[15px]">{label}</span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="range min-w-0" style={{ "--fill": `calc(${share}% + ${(0.5 - share / 100) * 22}px)`, "--thumb": "22px" } as CSSProperties} />
      <output className="text-right text-[15px] tabular-nums">{value}</output>
    </label>
  )
}

/** Words anyone can type over. They start as real text, so they read fine before scripts load. */
export function TypeTester({ font = "display" }: { font?: "display" | "text" }) {
  const round = useRound()
  const lines = LINES[font]
  const [weight, setWeight] = useState(font === "display" ? 520 : 400)
  const [size, setSize] = useState(32)
  const box = useRef<HTMLDivElement>(null)
  const turn = useRef(0)
  return (
    <div>
      <div
        ref={box}
        role="textbox"
        aria-multiline={font === "text"}
        aria-label="Try the font. Type anything"
        contentEditable="plaintext-only"
        suppressContentEditableWarning
        spellCheck={false}
        tabIndex={0}
        className={font === "display"
          ? "display overflow-hidden py-[0.08em] text-center text-[clamp(52px,12.6vw,208px)] leading-[0.98] break-words outline-none focus-visible:outline-none"
          : "mx-auto max-w-[24em] py-6 leading-[1.45] tracking-[-0.01em] break-words outline-none focus-visible:outline-none"}
        style={font === "display" ? { fontWeight: weight } : { fontWeight: weight, fontSize: `min(${size}px, ${size / 4.2}vw + 12px)` }}
      >
        {lines[0]}
      </div>
      <div className={`mt-6 grid gap-x-10 gap-y-1 border-t pt-4 md:items-center ${font === "display" ? "md:grid-cols-[1fr_1fr_auto]" : "md:grid-cols-[1fr_1fr_1fr_auto]"}`}>
        {font === "text" ? <Slide label="Size" value={size} min={13} max={56} onChange={setSize} /> : null}
        <Slide label="Weight" value={weight} min={font === "display" ? 300 : 400} max={font === "display" ? 800 : 700} onChange={setWeight} />
        <Slide label="Roundness" value={round} min={0} max={100} onChange={(value) => setLook({ round: value })} />
        <button
          type="button"
          onClick={() => {
            turn.current = (turn.current + 1) % lines.length
            if (box.current) box.current.textContent = lines[turn.current]!
          }}
          className="min-h-11 rounded-control border bg-card px-4 text-[15px] font-medium transition-[border-color,scale] hover:border-input active:scale-[0.97]"
        >
          {font === "display" ? "Another line" : "Other words"}
        </button>
      </div>
    </div>
  )
}
