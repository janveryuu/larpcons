"use client"

import { createContext, useContext, useEffect, useRef } from "react"

/** True while a cell on the library page may play by itself. Always false on a detail page. */
export const Stage = createContext(false)

/** Calls `step` again and again while the cell is on stage. Pointing at the cell, or focusing it, stops it. */
export function useAutoplay(step: () => void, every = 3200, first = 1600): void {
  const on = useContext(Stage)
  const latest = useRef(step)
  useEffect(() => { latest.current = step })
  useEffect(() => {
    if (!on) return
    let timer = setTimeout(function next() {
      latest.current()
      timer = setTimeout(next, every)
    }, first)
    return () => clearTimeout(timer)
  }, [on, every, first])
}
