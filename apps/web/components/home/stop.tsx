"use client"

import type { CSSProperties, ReactNode } from "react"
import { StopContext } from "@/lib/look"

/** A stretch of the homepage with its own roundness. The visitor's choice always wins. */
export function Stop({ at, className = "", children }: { at: number; className?: string; children: ReactNode }) {
  return (
    <StopContext value={at}>
      <div className={`stop ${className}`} style={{ "--stop": at } as CSSProperties}>{children}</div>
    </StopContext>
  )
}
