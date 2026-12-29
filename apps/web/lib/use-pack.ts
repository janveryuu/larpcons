"use client"

import { useEffect, useState } from "react"
import type { IconVariant } from "@larpcons/react"
import first from "@/lib/generated/soft-solid.json"
import type { Pack } from "@/lib/icons"
import type { Step } from "@/lib/look"

const loaded = new Map<string, Pack>([["soft-solid", first as unknown as Pack]])

async function load(key: string): Promise<Pack> {
  const ready = loaded.get(key)
  if (ready) return ready
  const response = await fetch(`/data/${key}.json`)
  if (!response.ok) throw new Error(`Icon data ${key} did not load`)
  const pack = (await response.json()) as Pack
  loaded.set(key, pack)
  return pack
}

/** Keeps showing the last set until the next one has arrived, so a grid never goes blank. */
export function usePack(step: Step, variant: IconVariant): { pack: Pack; variant: IconVariant; failed: boolean } {
  const key = `${step}-${variant}`
  const [shown, setShown] = useState({ key: "soft-solid", variant: "solid" as IconVariant, failed: false })
  useEffect(() => {
    let current = true
    load(key).then(
      () => current && setShown({ key, variant, failed: false }),
      () => current && setShown((was) => ({ ...was, failed: true }))
    )
    return () => {
      current = false
    }
  }, [key, variant])
  // Already loaded sets apply in the same render
  if (loaded.has(key) && typeof window !== "undefined") return { pack: loaded.get(key)!, variant, failed: false }
  return { pack: loaded.get(shown.key)!, variant: shown.variant, failed: shown.failed }
}
