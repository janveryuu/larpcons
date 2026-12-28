"use client"

import { useState } from "react"
import { SwatchFan } from "@/registry/motion/swatch-fan"

export default function Demo() {
  const [value, setValue] = useState("#ff7f1f")
  return <SwatchFan value={value} onValueChange={setValue} />
}
