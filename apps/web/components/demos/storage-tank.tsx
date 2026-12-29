"use client"

import { useRef, useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { StorageTank } from "@/registry/motion/storage-tank"

const ITEMS = [
  { id: "system", name: "System", size: 14.8, color: "#1f5fff" },
  { id: "photos", name: "Photos", size: 31.4, color: "#12b886", clear: true },
  { id: "video", name: "Video", size: 24.6, color: "#ffc21f", clear: true },
  { id: "bin", name: "Bin", size: 17.2, color: "#ff4d1f", clear: true },
]
// Empties the bin, then the videos, then fills both again.
const SCRIPT: [pick: string, freed: string[]][] = [["bin", ["bin"]], ["video", ["bin"]], ["video", ["bin", "video"]], ["bin", []]]

export default function Demo() {
  const [freed, setFreed] = useState<string[]>([])
  const [pick, setPick] = useState("bin")
  const at = useRef(0)
  useAutoplay(() => {
    const [next, gone] = SCRIPT[at.current++ % SCRIPT.length]!
    setPick(next)
    setFreed(gone)
  }, 2600)
  return <StorageTank items={ITEMS} capacity={128} freed={freed} onFreedChange={setFreed} selected={pick} onSelectedChange={setPick} />
}
