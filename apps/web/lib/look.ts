"use client"

import { useSyncExternalStore } from "react"
import type { IconVariant } from "@shipcons/react"

/** The visitor's choices. They live on <html>, so CSS follows without React. */
export type Theme = "system" | "light" | "dark"
export type Step = "sharp" | "soft" | "round"
type Look = { round: number; theme: Theme; variant: IconVariant }

export const ROUND = 60
const START: Look = { round: ROUND, theme: "system", variant: "duo" }
const KEY = "look"
const listeners = new Set<() => void>()
let look: Look | undefined
let saving: ReturnType<typeof setTimeout> | undefined

function read(): Look {
  if (look) return look
  look = START
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Look>
    look = {
      round: typeof saved.round === "number" ? Math.min(100, Math.max(0, saved.round)) : START.round,
      theme: saved.theme === "light" || saved.theme === "dark" ? saved.theme : "system",
      variant: saved.variant === "cut" || saved.variant === "line" ? saved.variant : "duo",
    }
  } catch {
    // Storage can be blocked. The defaults still work.
  }
  return look
}

export function setLook(change: Partial<Look>): void {
  look = { ...read(), ...change }
  const root = document.documentElement
  root.style.setProperty("--rond", String(look.round))
  const dark = look.theme === "dark" || (look.theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches)
  root.dataset.theme = dark ? "dark" : "light"
  listeners.forEach((call) => call())
  clearTimeout(saving)
  saving = setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(look))
    } catch {
      // Nothing to do: the choice lasts until the tab closes.
    }
  }, 200)
}

function subscribe(call: () => void): () => void {
  listeners.add(call)
  const system = matchMedia("(prefers-color-scheme: dark)")
  const follow = (): void => {
    if (read().theme === "system") setLook({})
  }
  system.addEventListener("change", follow)
  return () => {
    listeners.delete(call)
    system.removeEventListener("change", follow)
  }
}

export const useLook = (): Look => useSyncExternalStore(subscribe, read, () => START)

export const stepOf = (round: number): Step => (round < 30 ? "sharp" : round > 80 ? "round" : "soft")
const readStep = (): Step => stepOf(read().round)
/** Changes only when a baked icon set changes, so big grids do not render on every tick. */
export const useStep = (): Step => useSyncExternalStore(subscribe, readStep, () => "soft")
