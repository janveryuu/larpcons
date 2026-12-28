"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { buttonClass } from "@/components/button"
import { Icon } from "@/components/glyph"

export type CopyState = "idle" | "done" | "failed"

/** Copies text and reports what happened for a moment. */
export function useCopy(): [CopyState, (text: string) => Promise<void>] {
  const [state, setState] = useState<CopyState>("idle")
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return [
    state,
    async (text) => {
      try {
        await navigator.clipboard.writeText(text)
        setState("done")
      } catch {
        setState("failed")
      }
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setState("idle"), 1600)
    },
  ]
}

/** Two marks trade places in one spot */
export function CopyMark({ state, size = 18 }: { state: CopyState; size?: number }) {
  const done = state === "done"
  return (
    <span className="grid shrink-0 [&>*]:col-start-1 [&>*]:row-start-1 [&>*]:transition-[opacity,scale,filter] [&>*]:duration-200 [&>*]:ease-out">
      <span className={done ? "scale-50 opacity-0 blur-[2px]" : ""}><Icon name="copy" size={size} live={false} /></span>
      <span className={done ? "" : "scale-50 opacity-0 blur-[2px]"}><Icon name="check" size={size} live={false} /></span>
    </span>
  )
}

export function CopyButton({ text, children = "Copy", kind = "quiet", className = "" }: { text: string; children?: ReactNode; kind?: "solid" | "quiet" | "bare"; className?: string }) {
  const [state, copy] = useCopy()
  return (
    <button type="button" className={buttonClass(kind, className)} onClick={() => copy(text)}>
      <CopyMark state={state} />
      <span aria-live="polite">{state === "done" ? "Copied" : state === "failed" ? "Copy failed" : children}</span>
    </button>
  )
}

/** A command you can press anywhere on */
export function Command({ text, className = "" }: { text: string; className?: string }) {
  const [state, copy] = useCopy()
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      aria-label={`Copy command: ${text}`}
      className={`group flex min-h-11 w-full min-w-0 items-center gap-3 rounded-control border border-border bg-card pr-3.5 pl-4 text-left font-mono text-[13.5px] transition-[border-color,scale] duration-150 hover:border-input active:scale-[0.985] ${className}`}
    >
      <span className="min-w-0 flex-1 truncate">{state === "failed" ? "Select the text and copy it by hand" : text}</span>
      <span className="text-muted-foreground transition-colors group-hover:text-foreground"><CopyMark state={state} size={17} /></span>
      <span className="sr-only" aria-live="polite">{state === "done" ? "Copied" : ""}</span>
    </button>
  )
}
