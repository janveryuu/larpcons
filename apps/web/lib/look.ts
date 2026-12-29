"use client"

import { createContext, useContext, useSyncExternalStore } from "react"
import { flushSync } from "react-dom"
import type { IconVariant } from "@larpcons/react"

/** The visitor's choices. They live on <html>, so CSS follows without React. */
export type Theme = "system" | "light" | "dark"
export type Step = "sharp" | "soft" | "round"
/** `chosen` is false until someone moves a roundness control. Until then the homepage changes shape as you scroll. */
type Look = { round: number; chosen: boolean; theme: Theme; variant: IconVariant }

export const ROUND = 60
const START: Look = { round: ROUND, chosen: false, theme: "system", variant: "solid" }
const KEY = "look"
const listeners = new Set<() => void>()
let look: Look | undefined
let saving: ReturnType<typeof setTimeout> | undefined

function read(): Look {
  if (look) return look
  look = START
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Look>
    const chosen = saved.chosen === true && typeof saved.round === "number"
    look = {
      chosen,
      round: chosen ? Math.min(100, Math.max(0, saved.round!)) : START.round,
      theme: saved.theme === "light" || saved.theme === "dark" ? saved.theme : "system",
      variant: saved.variant === "glass" || saved.variant === "cut" || saved.variant === "line" ? saved.variant : "solid",
    }
  } catch {
    // Storage can be blocked. The defaults still work.
  }
  return look
}

const systemDark = (): boolean => matchMedia("(prefers-color-scheme: dark)").matches
const isDark = (theme: Theme): boolean => theme === "dark" || (theme === "system" && systemDark())

export function setLook(change: Partial<Look>): void {
  look = { ...read(), ...change }
  if (change.round !== undefined) look.chosen = true
  const root = document.documentElement
  root.style.setProperty("--rond", String(look.round))
  if (look.chosen) root.dataset.chosen = ""
  root.dataset.theme = isDark(look.theme) ? "dark" : "light"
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

/** From "system" the first press always changes something you can see. */
export function nextTheme(theme: Theme): Theme {
  if (theme === "system") return systemDark() ? "light" : "dark"
  return isDark(theme) === systemDark() ? "system" : systemDark() ? "dark" : "light"
}

let shift: ViewTransition | undefined
/** Opens the new theme from `from`, as a square, a circle or anything between: whatever the slider says. */
export function switchTheme(theme: Theme, from?: Element | null): void {
  const root = document.documentElement
  const same = root.dataset.theme === (isDark(theme) ? "dark" : "light")
  if (same || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return setLook({ theme })
  const box = from?.getBoundingClientRect()
  const x = box?.width ? box.left + box.width / 2 : innerWidth / 2
  const y = box?.width ? box.top + box.height / 2 : 0
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 8
  const shape = (half: number): string =>
    `inset(${y - half}px ${innerWidth - x - half}px ${innerHeight - y - half}px ${x - half}px round ${(half * read().round) / 100}px)`

  root.dataset.shift = "theme"
  const now = document.startViewTransition(() => flushSync(() => setLook({ theme })))
  shift = now
  now.ready
    .then(() => root.animate({ clipPath: [shape(0), shape(reach)] }, { duration: 700, easing: "cubic-bezier(0.6, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" }))
    .catch(() => undefined) // A second press skips the first reveal. The theme is already right.
  now.finished.finally(() => {
    if (shift === now) delete root.dataset.shift
  })
}

let watching = false
function subscribe(call: () => void): () => void {
  listeners.add(call)
  if (!watching) {
    watching = true
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      if (read().theme === "system") switchTheme("system", document.querySelector("[data-theme-button]"))
    })
  }
  return () => {
    listeners.delete(call)
  }
}

export const useLook = (): Look => useSyncExternalStore(subscribe, read, () => START)

/** How far the homepage tour has come, 0 to 100, or null away from it. Only the header slider listens. */
let tour: number | null = null
const riders = new Set<() => void>()
export function setTour(value: number | null): void {
  if (value === tour) return
  tour = value
  riders.forEach((call) => call())
}
function ride(call: () => void): () => void {
  const leave = subscribe(call)
  riders.add(call)
  return () => {
    leave()
    riders.delete(call)
  }
}
/** The roundness to show on a control: the visitor's own, or the point the tour has reached. */
export const useShownRound = (): number => useSyncExternalStore(ride, () => (read().chosen ? read().round : (tour ?? read().round)), () => ROUND)

/** The roundness a section uses while nobody has chosen one. See components/home/stop.tsx */
export const StopContext = createContext<number | null>(null)
export function useRound(): number {
  const stop = useContext(StopContext)
  const { round, chosen } = useLook()
  return chosen || stop === null ? round : stop
}

export const stepOf = (round: number): Step => (round < 30 ? "sharp" : round > 80 ? "round" : "soft")
/** Changes only when a baked icon set changes, so big grids do not render on every tick. */
export function useStep(): Step {
  const stop = useContext(StopContext)
  const current = (): Step => stepOf(read().chosen || stop === null ? read().round : stop)
  return useSyncExternalStore(subscribe, current, () => stepOf(stop ?? ROUND))
}
