"use client"

import { useEffect, useState, type ReactNode } from "react"
import { Button, buttonClass } from "@/components/button"
import { Icon, type UiName } from "@/components/glyph"
import { CommandMenu } from "@/registry/motion/command-menu"
import { CopyButton } from "@/registry/motion/copy-button"
import { DetentRange } from "@/registry/motion/detent-range"
import { Dock } from "@/registry/motion/dock"
import { ExpandingCards } from "@/registry/motion/expanding-cards"
import { HoldButton } from "@/registry/motion/hold-button"
import { LineReveal } from "@/registry/motion/line-reveal"
import { MorphTabs } from "@/registry/motion/morph-tabs"
import { NumberRoll } from "@/registry/motion/number-roll"
import { Sheet } from "@/registry/motion/sheet"
import { Bone, SkeletonSwap } from "@/registry/motion/skeleton-swap"
import { toast, ToastStack } from "@/registry/motion/toast-stack"

function Hold() {
  const [count, setCount] = useState(3)
  return (
    <div className="flex flex-col items-center gap-4">
      <HoldButton doneLabel="Deleted" onConfirm={() => setCount((n) => (n > 1 ? n - 1 : 3))} className="min-w-[190px]">Hold to delete</HoldButton>
      <p className="text-[15px] text-muted-foreground">{count} {count === 1 ? "file" : "files"} left</p>
    </div>
  )
}

function Tabs() {
  const line = (text: string): ReactNode => <p className="text-[15px] text-muted-foreground mid:text-center">{text}</p>
  return (
    <MorphTabs
      label="Plan"
      className="w-full max-w-[380px]"
      tabs={[
        { value: "preview", label: "Preview", content: line("See the change before anyone else does.") },
        { value: "code", label: "Code", content: line("Read every line. It is yours once installed.") },
        { value: "props", label: "Props", content: line("Few options, each with a sensible default.") },
      ]}
    />
  )
}

function Roll() {
  const [value, setValue] = useState(998)
  const add = (by: number) => (): void => setValue((n) => Math.max(0, n + by))
  return (
    <div className="flex flex-col items-center gap-5">
      <NumberRoll value={value} format={{ style: "currency", currency: "PHP", maximumFractionDigits: 0 }} className="display text-[clamp(44px,5vw,72px)]" />
      <div className="flex gap-2">
        <Button kind="quiet" aria-label="Take 1 away" onClick={add(-1)} className="px-3.5"><Icon name="minus" /></Button>
        <Button kind="quiet" aria-label="Add 1" onClick={add(1)} className="px-3.5"><Icon name="plus" /></Button>
        <Button kind="quiet" onClick={add(1275)}>Add 1,275</Button>
      </div>
    </div>
  )
}

const NOTES = [
  { title: "Link copied" },
  { title: "Draft saved", description: "You can close this tab." },
  { title: "Invite sent", description: "Mia will get an email in a moment." },
]
let sent = 0
function Toasts() {
  return (
    <>
      <Button kind="quiet" onClick={() => toast(NOTES[sent++ % NOTES.length]!)}>Show a message</Button>
      <ToastStack />
    </>
  )
}

function SheetDemo() {
  return (
    <Sheet trigger={<button type="button" className={buttonClass("quiet")}>Open the sheet</button>} title="Share this file" description="Drag it down, or flick it.">
      <ul className="border-t">
        {([["link", "Copy link"], ["mail", "Send by email"], ["user", "Invite someone"]] as [UiName, string][]).map(([icon, label]) => (
          <li key={label} className="flex min-h-14 items-center gap-4 border-b"><Icon name={icon} size={22} />{label}</li>
        ))}
      </ul>
    </Sheet>
  )
}

const APPS: [UiName, string][] = [["home", "Home"], ["search", "Search"], ["mail", "Mail"], ["calendar", "Calendar"], ["music", "Music"], ["settings", "Settings"]]
function DockDemo() {
  const [active, setActive] = useState("Home")
  return <Dock items={APPS.map(([icon, label]) => ({ label, active: active === label, onSelect: () => setActive(label), icon: <Icon name={icon} size={24} live={false} /> }))} className="max-lg:scale-[0.86]" />
}

const tile = (icon: UiName): ReactNode => <span className="grid size-12 place-items-center rounded-md bg-muted"><Icon name={icon} size={24} live={false} /></span>
function Cards() {
  return (
    <ExpandingCards
      className="grid w-full max-w-[420px] gap-3"
      cards={[
        { id: "sharp", title: "Sharp", summary: "Roundness 0", media: tile("folder"), body: <p>Square corners and full weight. It holds up well in dense tools, where every pixel of a small icon has to count.</p> },
        { id: "soft", title: "Soft", summary: "Roundness 60", media: tile("bell"), body: <p>The default. Corners are clearly rounded, yet edges stay straight for most of their length, so shapes keep their character.</p> },
        { id: "round", title: "Round", summary: "Roundness 100", media: tile("heart"), body: <p>Every corner turns as far as it can. Friendly at large sizes, and a good match for apps with pill buttons.</p> },
      ]}
    />
  )
}

function Commands() {
  const [open, setOpen] = useState(false)
  const [last, setLast] = useState("")
  const row = (id: string, group: string, label: string, icon: UiName, keywords = "") => ({ id, group, label, keywords, icon: <Icon name={icon} live={false} />, onSelect: () => setLast(label) })
  return (
    <div className="flex flex-col items-center gap-4">
      <Button kind="quiet" onClick={() => setOpen(true)}>Open the menu <kbd className="font-mono text-[13px] text-muted-foreground">Ctrl K</kbd></Button>
      <p className="min-h-6 text-[15px] text-muted-foreground" aria-live="polite">{last ? `You chose “${last}”` : "Works from the keyboard"}</p>
      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        items={[
          row("new", "Files", "New folder", "folder", "create"), row("send", "Files", "Send a copy", "send", "share email"), row("bin", "Files", "Move to trash", "trash", "delete remove"),
          row("home", "Go to", "Home", "home"), row("cal", "Go to", "Calendar", "calendar", "date schedule"), row("set", "Go to", "Settings", "settings", "preferences"),
          row("copy", "Actions", "Copy link", "copy"), row("lock", "Actions", "Lock this file", "lock", "secure private"),
        ]}
      />
    </div>
  )
}

function Lines() {
  const [turn, setTurn] = useState(0)
  return (
    <div className="flex w-full max-w-[460px] flex-col items-start gap-5 mid:items-center mid:text-center">
      <LineReveal key={turn} as="p" className="display display-3">Good motion explains what changed, then gets out of the way.</LineReveal>
      <Button kind="quiet" onClick={() => setTurn((n) => n + 1)}><Icon name="play" />Play again</Button>
    </div>
  )
}

function Range() {
  const [value, setValue] = useState(100)
  return (
    <div className="w-full max-w-[400px]">
      <p className="display flex justify-between px-3 text-[28px]"><span>Zoom</span><span>{value}%</span></p>
      <DetentRange label="Zoom" min={50} max={200} detents={[50, 100, 150, 200]} ticks={30} value={value} onValueChange={setValue} />
    </div>
  )
}

function Skeleton() {
  const [loading, setLoading] = useState(false)
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 1500)
    return () => clearTimeout(timer)
  }, [loading])
  return (
    <div className="flex w-full max-w-[360px] flex-col items-start gap-5">
      <SkeletonSwap
        loading={loading}
        className="w-full"
        skeleton={<div className="flex items-center gap-4"><Bone className="size-14" /><div className="flex-1"><Bone className="my-[3px] h-[18px] w-2/5" /><Bone className="my-[5px] h-3.5 w-4/5" /></div></div>}
      >
        <div className="flex items-center gap-4">
          <span className="grid size-14 place-items-center rounded-md bg-primary text-primary-foreground"><Icon name="music" size={28} /></span>
          <div><p className="leading-6 font-semibold">Field notes</p><p className="text-[15px] leading-6 text-muted-foreground">12 recordings, updated today</p></div>
        </div>
      </SkeletonSwap>
      <Button kind="quiet" disabled={loading} onClick={() => setLoading(true)}>{loading ? "Loading" : "Load again"}</Button>
    </div>
  )
}

const DEMOS: Record<string, () => ReactNode> = {
  "hold-button": Hold, "morph-tabs": Tabs, "number-roll": Roll, "toast-stack": Toasts, sheet: SheetDemo, dock: DockDemo,
  "copy-button": () => <CopyButton text="npm install motion" />, "expanding-cards": Cards, "command-menu": Commands, "line-reveal": Lines, "detent-range": Range, "skeleton-swap": Skeleton,
}

export function Demo({ slug }: { slug: string }) {
  const Show = DEMOS[slug]
  return Show ? <Show /> : null
}

