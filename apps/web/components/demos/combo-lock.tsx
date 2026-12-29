"use client"

import { useRef } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { ComboLock, type LockHandle } from "@/registry/motion/combo-lock"

const TRIES = ["7086", "1234", "", "1034", "1234", ""]

export default function Demo() {
  const lock = useRef<LockHandle>(null)
  const turn = useRef(0)
  useAutoplay(() => lock.current?.enter(TRIES[turn.current++ % TRIES.length]!), 2300, 500)
  return <ComboLock ref={lock} onTry={(code) => code === "1234"} wrongLabel="Not quite. It is 1234." />
}
