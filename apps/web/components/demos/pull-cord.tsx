"use client"

import { useState } from "react"
import { PullCord } from "@/registry/motion/pull-cord"

export default function Demo() {
  const [on, setOn] = useState(true)
  return (
    <PullCord checked={on} onCheckedChange={setOn} label="Lamp">
      <p className="display text-[30px]">{on ? "Good morning" : "Good night"}</p>
    </PullCord>
  )
}
