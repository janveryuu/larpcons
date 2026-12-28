"use client"

import { useState } from "react"
import { BalanceScale } from "@/registry/motion/balance-scale"

export default function Demo() {
  const [votes, setVotes] = useState({ left: 2, right: 4 })
  return <BalanceScale label="Tabs or spaces?" left={{ label: "Tabs", value: votes.left }} right={{ label: "Spaces", value: votes.right }} onAdd={(side) => setVotes((v) => ({ ...v, [side]: v[side] + 1 }))} />
}
