"use client"

import { useSyncExternalStore } from "react"

const query = "(prefers-reduced-motion: reduce)"
const subscribe = (call: () => void): (() => void) => {
  const media = matchMedia(query)
  media.addEventListener("change", call)
  return () => media.removeEventListener("change", call)
}
/** True when the visitor prefers less motion. False while the server renders, so markup always matches. */
export const useStill = (): boolean => useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => false)
