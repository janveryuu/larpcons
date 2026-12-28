"use client"

import { useState } from "react"
import { Thumbwheel } from "@/registry/motion/thumbwheel"

export default function Demo() {
  const [value, setValue] = useState(24)
  return <Thumbwheel label="Focal length" unit="mm" value={value} onValueChange={setValue} min={10} max={80} every={5} />
}
