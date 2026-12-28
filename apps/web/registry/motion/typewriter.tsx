"use client"

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import { motion, useReducedMotion } from "motion/react"

const BARS = 9
const LINE = 28
// Every letter lands slightly differently, but the same letter in the same place never changes.
const uneven = (char: string, i: number): CSSProperties => {
  const n = (char.charCodeAt(0) * 31 + i * 17) % 100
  return { opacity: 0.74 + (n % 27) / 100, translate: `0 ${((n % 5) - 2) * 0.35}px` }
}
const Ink = ({ text }: { text: string }) => <>{Array.from(text, (char, i) => <span key={i} className="inline-block whitespace-pre" style={uneven(char, i)}>{char}</span>)}</>

type TypewriterProps = {
  label: string
  /** Runs on Enter, with the finished line */
  onLine?: (line: string) => void
  maxLength?: number
  placeholder?: string
  defaultLines?: string[]
  className?: string
}

/** A text field where the paper moves and the typing point stays put. Enter returns the carriage. */
export function Typewriter({ label, onLine, maxLength = 20, placeholder = "Type here", defaultLines = [], className = "" }: TypewriterProps) {
  const [text, setText] = useState("")
  const [lines, setLines] = useState(defaultLines)
  const [strike, setStrike] = useState({ bar: 0, count: 0 })
  const [returning, setReturning] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  const still = useReducedMotion()

  const change = (next: string): void => {
    if (next.length > text.length) setStrike((s) => ({ bar: next.charCodeAt(next.length - 1) % BARS, count: s.count + 1 }))
    setReturning(false)
    setText(next)
  }
  const enter = (e: KeyboardEvent): void => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return
    e.preventDefault()
    if (!text.trim()) return
    onLine?.(text)
    setReturning(true)
    setLines((all) => [...all, text].slice(-4))
    setText("")
  }

  return (
    <div className={`relative h-[250px] w-[312px] overflow-hidden rounded-xl bg-secondary font-mono text-[17px] ${className}`}>
      <div
        style={{ transform: `translateX(calc(${-text.length} * 1ch))`, transition: still ? "none" : returning ? "transform 460ms cubic-bezier(0.5,0,0.3,1.15)" : "transform 70ms cubic-bezier(0.2,0,0.2,1)" }}
        className="absolute inset-y-0 left-1/2 w-0"
      >
        <div style={{ width: `calc(${maxLength}ch + 44px)` }} className="absolute top-0 -left-[22px] h-[168px]">
          <div className="absolute inset-x-0 top-3 bottom-0 overflow-hidden rounded-t-sm bg-card text-card-foreground shadow-[inset_0_0_0_1px_var(--border)]">
            <motion.div key={lines.length ? `${lines.length}${lines.at(-1)}` : "first"} initial={still || !returning ? false : { y: LINE }} animate={{ y: 0 }} transition={{ duration: 0.16 }} className="absolute inset-x-[22px] bottom-[34px]" style={{ lineHeight: `${LINE}px` }}>
              {lines.map((line, i) => <p key={i} style={{ height: LINE }} className="whitespace-pre"><Ink text={line} /></p>)}
              <p style={{ height: LINE }} className="whitespace-pre">{text ? <Ink text={text} /> : <span className={lines.length ? "invisible" : "text-muted-foreground"}>{placeholder}</span>}</p>
            </motion.div>
          </div>
          <div className="absolute -inset-x-7 bottom-0 h-8">
            <span className="absolute inset-x-4 inset-y-0 rounded-sm bg-[color-mix(in_srgb,var(--foreground)_78%,var(--background))]" />
            {["left-0", "right-0"].map((side) => <span key={side} className={`absolute inset-y-0.5 w-3.5 rounded-[calc(var(--radius)*0.35)] bg-foreground ${side}`} />)}
          </div>
        </div>
      </div>
      <svg viewBox="0 0 312 250" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
        <path d="M0 164H88Q100 164 106 174Q122 206 156 206T206 174Q212 164 224 164H312V250H0Z" className="fill-primary" />
        {Array.from({ length: BARS }, (_, i) => {
          const angle = (i - (BARS - 1) / 2) * 15
          return <path key={i} d="M156 236V196" transform={`rotate(${angle} 156 248)`} className="stroke-primary-foreground/45" strokeWidth="2.5" strokeLinecap="round" />
        })}
        {strike.count && !still ? (
          <motion.path key={strike.count} d="M156 236V150" initial={{ rotate: (strike.bar - 4) * 10, opacity: 1 }} animate={{ rotate: [0, (strike.bar - 4) * 13], opacity: [1, 0] }} transition={{ duration: 0.17, times: [0.25, 1] }} style={{ originX: 0.5, originY: 1 }} className="stroke-primary-foreground" strokeWidth="3.5" strokeLinecap="round" />
        ) : null}
      </svg>
      <input
        ref={field}
        aria-label={label}
        value={text}
        maxLength={maxLength}
        autoComplete="off"
        enterKeyHint="enter"
        onChange={(e) => change(e.target.value)}
        onKeyDown={enter}
        onSelect={(e) => e.currentTarget.setSelectionRange(text.length, text.length)}
        className="peer absolute inset-0 z-1 size-full cursor-text bg-transparent text-[17px] text-transparent caret-transparent outline-none selection:bg-transparent"
      />
      {/* The guide is the caret: it marks where the next letter lands. */}
      <span aria-hidden className="pointer-events-none absolute top-[107px] left-[calc(50%+1px)] h-[26px] w-[calc(1ch+2px)] border-x-[1.5px] border-input transition-colors duration-150 peer-focus:border-foreground" />
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-xl peer-focus-visible:shadow-[inset_0_0_0_2px_var(--ring)]" />
    </div>
  )
}
