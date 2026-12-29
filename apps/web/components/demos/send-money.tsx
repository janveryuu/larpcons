"use client"

import { useState } from "react"
import { useAutoplay } from "@/lib/autoplay"
import { SendMoney, type SendState } from "@/registry/motion/send-money"

export default function Demo() {
  const [state, setState] = useState<SendState>("ready")
  useAutoplay(() => setState((now) => (now === "sent" ? "ready" : "sending")), 3800, 1200)
  return (
    <SendMoney
      to="Maya Santos"
      amount={1250}
      state={state}
      onStateChange={setState}
      details={[["From", "Everyday 4821"], ["Arrives", "In seconds"], ["Fee", "Free"]]}
      receipt={[["Paid from", "Everyday 4821"], ["Arrived", "Just now"], ["Reference", "LP 7731 04"]]}
    />
  )
}
