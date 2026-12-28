"use client"

import { useMemo, useSyncExternalStore } from "react"

const listeners = new Set<() => void>()
const subscribe = (call: () => void): (() => void) => {
  listeners.add(call)
  window.addEventListener("popstate", call)
  return () => {
    listeners.delete(call)
    window.removeEventListener("popstate", call)
  }
}

/** Keeps view state in the address bar, so a view can be shared and survives a reload. */
export function useQuery(): [URLSearchParams, (change: Record<string, string | undefined>) => void] {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "")
  const params = useMemo(() => new URLSearchParams(search), [search])
  return [
    params,
    (change) => {
      const next = new URLSearchParams(window.location.search)
      for (const [key, value] of Object.entries(change)) {
        if (value) next.set(key, value)
        else next.delete(key)
      }
      const text = next.toString()
      window.history.replaceState(window.history.state, "", text ? `?${text}` : window.location.pathname)
      listeners.forEach((call) => call())
    },
  ]
}
