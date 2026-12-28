"use client"

import { Icon, type UiName } from "@/components/glyph"
import { Loupe } from "@/registry/motion/loupe"

const NAMES: UiName[] = ["search", "copy", "download", "sun", "moon", "terminal", "code", "trash", "home", "settings", "bell", "user", "folder", "calendar", "heart", "star", "mail", "lock", "camera", "image", "music", "globe", "bookmark", "chat", "cloud", "send", "link", "monitor", "play", "check", "plus", "external", "menu", "close", "minus"]

export default function Demo() {
  return (
    <Loupe className="p-2">
      <div className="grid grid-cols-7 gap-x-4.5 gap-y-5">{NAMES.map((name) => <Icon key={name} name={name} size={22} live={false} />)}</div>
    </Loupe>
  )
}
