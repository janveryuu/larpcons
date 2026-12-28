"use client"

import { useState } from "react"
import { DayPad } from "@/registry/motion/day-pad"

export default function Demo() {
  const [day, setDay] = useState(() => new Date(2027, 0, 1))
  return <DayPad value={day} onValueChange={setDay} />
}
