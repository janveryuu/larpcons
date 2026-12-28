"use client"

import { useState } from "react"
import { Metronome } from "@/registry/motion/metronome"

export default function Demo() {
  const [tempo, setTempo] = useState(96)
  return <Metronome value={tempo} onValueChange={setTempo} />
}
