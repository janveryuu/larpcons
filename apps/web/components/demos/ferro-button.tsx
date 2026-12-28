"use client"

import { useEffect, useState } from "react"
import { FerroButton } from "@/registry/motion/ferro-button"

export default function Demo() {
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setDone(false), 1800)
    return () => clearTimeout(t)
  }, [done])
  return <FerroButton onClick={() => setDone(true)}><span aria-live="polite">{done ? "You are in" : "Get started"}</span></FerroButton>
}
