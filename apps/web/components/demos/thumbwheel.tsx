"use client"

import { useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { Thumbwheel } from "@/registry/motion/thumbwheel"

export default function Demo() {
  const [value, setValue] = useState(24)
  useAutoplay(() => setValue((now) => (now < 30 ? 50 : now < 60 ? 70 : 24)), 2800, 1900)
  return <Thumbwheel label="Focal length" unit="mm" value={value} onValueChange={setValue} min={10} max={80} every={5} />
}
