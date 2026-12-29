"use client"

import { useRef, useState } from "react"
import { Icon, type UiName } from "@/components/glyph"
import { useAutoplay } from "@/lib/autoplay"
import { CommandMenu, CommandPanel, type CommandItem } from "@/registry/motion/command-menu"

const [BLUE, RED, GREEN, GREY, AMBER] = ["linear-gradient(180deg,#5db8ff,#1464e8)", "linear-gradient(180deg,#ff8a72,#e02f1d)", "linear-gradient(180deg,#6be48f,#0f9d4c)", "linear-gradient(180deg,#a9b0bb,#5a606b)", "linear-gradient(180deg,#ffcb5a,#f0860c)"]
const ROWS: [id: string, group: string, label: string, icon: UiName, color: string, note: string, words?: string][] = [
  ["new", "Files", "New folder", "folder", AMBER, "In Projects", "create"], ["send", "Files", "Send a copy", "send", BLUE, "To anyone with an email", "share email"], ["bin", "Files", "Move to trash", "trash", GREY, "Kept for 30 days", "delete remove"],
  ["cal", "Go to", "Calendar", "calendar", RED, "Two things today", "date schedule"], ["home", "Go to", "Home", "home", GREEN, "Where you started"], ["set", "Go to", "Settings", "settings", GREY, "Name, sound and theme", "preferences"],
  ["copy", "Actions", "Copy link", "copy", BLUE, "Anyone here can open it"], ["lock", "Actions", "Lock this file", "lock", AMBER, "Only you can open it", "secure private"],
]
const TYPED = ["c", "ca", "cal", "cal", "", "lo", "lock", "lock", ""]

export default function Demo() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [last, setLast] = useState("")
  const turn = useRef(0)
  useAutoplay(() => setQuery(TYPED[turn.current++ % TYPED.length]!), 620, 900)
  const items: CommandItem[] = ROWS.map(([id, group, label, icon, color, note, keywords]) => ({
    id, group, label, color, keywords, icon: <Icon name={icon} size={18} live={false} />, onSelect: () => setLast(label),
    preview: (
      <div className="flex min-w-0 items-center gap-4 @lg:flex-col">
        <span className="grid size-14 shrink-0 place-items-center rounded-[27%] text-white shadow-[inset_0_1px_1px_#ffffffa8,inset_0_-1px_2px_#0004,0_8px_12px_-6px_#0009] @lg:size-24" style={{ background: color }}><Icon name={icon} size={32} live={false} /></span>
        <span className="min-w-0"><span className="block truncate text-[16px] font-semibold">{label}</span><span className="block text-[14px] opacity-75">{note}</span></span>
      </div>
    ),
  }))
  return (
    <div className="grid w-[320px] gap-3">
      <CommandPanel items={items} query={query} onQueryChange={setQuery} recent={["cal"]} />
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 truncate text-[15px] text-muted-foreground" aria-live="polite">{last ? `You chose “${last}”` : "Or press Ctrl K"}</p>
        <button type="button" onClick={() => setOpen(true)} className="min-h-11 shrink-0 rounded-control bg-foreground/8 px-4 text-[15px] font-semibold transition-[scale,background-color] duration-150 hover:bg-foreground/14 active:scale-[0.97]">Open the menu</button>
      </div>
      <CommandMenu open={open} onOpenChange={setOpen} items={items} recent={["cal"]} />
    </div>
  )
}
