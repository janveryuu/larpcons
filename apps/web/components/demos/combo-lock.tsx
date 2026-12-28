"use client"

import { ComboLock } from "@/registry/motion/combo-lock"

export default function Demo() {
  return <ComboLock onTry={(code) => code === "1234"} wrongLabel="Not quite. It is 1234." />
}
