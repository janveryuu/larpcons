"use client"

import { FoilCards } from "@/registry/motion/foil-cards"

export default function Demo() {
  return (
    <div className="max-w-full max-sm:[zoom:0.84]"><FoilCards
      label="Today"
      defaultIndex={1}
      cards={[
        { id: "orders", label: "Orders", value: "318", note: "41 more than last Monday", tag: "Up", foil: "emerald" },
        { id: "speed", label: "Page speed", value: "0.9", unit: "s", note: "Faster than 9 in 10 shops", tag: "Fast", foil: "cobalt" },
        { id: "stock", label: "Left in stock", value: "12", note: "Reorder before Thursday", tag: "Low", foil: "ember" },
      ]}
    /></div>
  )
}
