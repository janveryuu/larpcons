"use client"

import { Typewriter } from "@/registry/motion/typewriter"

export default function Demo() {
  return <Typewriter label="Note" placeholder="Click and type" defaultLines={["Dear reader,"]} />
}
