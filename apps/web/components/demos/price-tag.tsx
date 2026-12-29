"use client"

import { useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { PriceTag, type Billing } from "@/registry/motion/price-tag"

export default function Demo() {
  const [billing, setBilling] = useState<Billing>("monthly")
  useAutoplay(() => setBilling((now) => (now === "monthly" ? "yearly" : "monthly")), 3600, 1000)
  return <PriceTag name="Studio" monthly={24} yearly={18} features={["Unlimited projects", "Five people", "Help within a day"]} billing={billing} onBillingChange={setBilling} />
}
