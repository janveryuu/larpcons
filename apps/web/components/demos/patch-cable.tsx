"use client"

import { useState } from "react"
import { Icon } from "@/components/glyph"
import { PatchCable } from "@/registry/motion/patch-cable"

export default function Demo() {
  const [to, setTo] = useState<string | null>("calendar")
  return (
    <PatchCable
      label="Connect your app"
      source={<>Your<br />app</>}
      value={to}
      onValueChange={setTo}
      sockets={[
        { id: "mail", label: "Mail", icon: <Icon name="mail" size={22} live={false} /> },
        { id: "calendar", label: "Calendar", icon: <Icon name="calendar" size={22} live={false} /> },
        { id: "chat", label: "Chat", icon: <Icon name="chat" size={22} live={false} /> },
      ]}
    />
  )
}
