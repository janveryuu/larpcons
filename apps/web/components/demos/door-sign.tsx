"use client"

import { useState } from "react"
import { DoorSign } from "@/registry/motion/door-sign"

export default function Demo() {
  const [open, setOpen] = useState(true)
  return <DoorSign checked={open} onCheckedChange={setOpen} label="Shop is open" />
}
