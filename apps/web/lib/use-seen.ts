"use client"

import { useEffect, useState, type RefObject } from "react"
import { useInView } from "motion/react"
import { whenEntered } from "@/lib/splash"

/** True from the first time a visitor sees it. The opening screen leafs through the page, and that does not count. */
export function useSeen(ref: RefObject<Element | null>, amount: number): boolean {
  const here = useInView(ref, { amount })
  const [seen, setSeen] = useState(false)
  useEffect(() => (here ? whenEntered(() => setSeen(true)) : undefined), [here])
  return seen
}
