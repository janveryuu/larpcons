"use client"

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type CommandItem = {
  id: string
  label: string
  group: string
  onSelect: () => void
  icon?: ReactNode
  /** Background of the icon. Any CSS background */
  color?: string
  /** Other words people may type */
  keywords?: string
  /** Shown beside the list while this one is lit */
  preview?: ReactNode
}

type CommandPanelProps = {
  items: CommandItem[]
  /** Runs after something is chosen */
  onDone?: () => void
  placeholder?: string
  query?: string
  onQueryChange?: (query: string) => void
  /** Ids used last. They come first while the field is empty */
  recent?: string[]
  className?: string
}

/** Marks the letters that matched what you typed. */
function Found({ text, words }: { text: string; words: string[] }) {
  const word = words.find((w) => text.toLowerCase().includes(w))
  if (!word) return text
  const at = text.toLowerCase().indexOf(word)
  return <>{text.slice(0, at)}<b className="font-semibold text-[#c23607] dark:text-[#ffb08a]">{text.slice(at, at + word.length)}</b>{text.slice(at + word.length)}</>
}

/** The menu itself, without the window around it. Use it inside a page, or inside CommandMenu. */
export function CommandPanel({ items, onDone, placeholder = "Search commands", query: given, onQueryChange, recent = [], className = "" }: CommandPanelProps) {
  const id = useId()
  const still = Boolean(useReducedMotion())
  const [own, setOwn] = useState("")
  const query = given ?? own
  const [index, setIndex] = useState(0)
  const [asked, setAsked] = useState(query)
  if (asked !== query) { setAsked(query); setIndex(0) }
  const list = useRef<HTMLDivElement>(null)
  // Following the pointer should be instant. Following the arrow keys should glide.
  const [byKey, setByKey] = useState(false)
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const search = words.join(" "), latest = recent.join(" ")

  const found = useMemo(() => {
    const wanted = search.split(" ").filter(Boolean), used = latest.split(" ").filter(Boolean)
    if (!wanted.length) return [...used.flatMap((r) => items.filter((i) => i.id === r).map((i) => ({ ...i, group: "Recent" }))), ...items.filter((i) => !used.includes(i.id))]
    return items.filter((item) => {
      const text = `${item.label} ${item.group} ${item.keywords ?? ""}`.toLowerCase()
      return wanted.every((word) => text.includes(word))
    })
  }, [items, search, latest])
  const at = Math.min(index, found.length - 1), lit = found[at]

  const go = (to: number): void => {
    const next = (to + found.length) % found.length
    setByKey(true)
    setIndex(next)
    // Only the list scrolls, never the page around it.
    const box = list.current!, row = box.querySelectorAll<HTMLElement>("[role=option]")[next]!
    const top = row.offsetTop - 34, bottom = row.offsetTop + row.offsetHeight + 8
    if (top < box.scrollTop) box.scrollTop = top
    else if (bottom > box.scrollTop + box.clientHeight) box.scrollTop = bottom - box.clientHeight
  }
  const choose = (item?: CommandItem): void => {
    if (!item) return
    onDone?.()
    item.onSelect()
  }
  const key = (e: KeyboardEvent): void => {
    if (e.nativeEvent.isComposing) return
    const moves: Record<string, () => void> = { ArrowDown: () => go(at + 1), ArrowUp: () => go(at - 1), Home: () => go(0), End: () => go(found.length - 1), Enter: () => choose(lit) }
    if (!moves[e.key] || !found.length) return
    e.preventDefault()
    moves[e.key]?.()
  }
  const side = items.some((i) => i.preview)
  return (
    <div className={`@container relative overflow-hidden rounded-[calc(var(--radius)*1.800)] bg-[#fbfaf7]/90 text-[#17181b] shadow-[inset_0_1px_0.5px_#fff,inset_0_0_0_1px_#ffffff80,0_0_0_1px_#0000001f,0_40px_60px_-34px_#000c] backdrop-blur-2xl backdrop-saturate-150 dark:bg-[#1d1f23]/88 dark:text-white dark:shadow-[inset_0_1px_0.5px_#ffffff59,inset_0_0_0_1px_#ffffff1a,0_0_0_1px_#0008,0_40px_60px_-30px_#000] ${className}`}>
      <div className="relative">
        <svg aria-hidden viewBox="0 0 20 20" className="absolute top-1/2 left-[18px] size-5 -translate-y-1/2 opacity-70" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="8.500" cy="8.500" r="5.500" /><path d="m13 13 4 4" /></svg>
        <input
          role="combobox"
          aria-expanded
          aria-controls={`${id}-list`}
          aria-activedescendant={lit ? `${id}-${lit.id}` : undefined}
          aria-label={placeholder}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => { setOwn(e.target.value); onQueryChange?.(e.target.value) }}
          onKeyDown={key}
          className="h-[58px] w-full border-b border-black/12 bg-transparent pr-5 pl-[50px] text-[18px] outline-none placeholder:text-[#5f636b] dark:border-white/12 dark:placeholder:text-[#a4a9b3]"
        />
      </div>
      <div className={side ? "@lg:grid @lg:grid-cols-[1fr_230px]" : ""}>
        <div ref={list} id={`${id}-list`} role="listbox" aria-label="Commands" className="relative h-[236px] overflow-y-auto overscroll-contain p-2 [scrollbar-width:none] @lg:h-[340px]">
          {found.map((item, i) => (
            <div key={item.id} role="presentation">
              {item.group !== found[i - 1]?.group ? <div role="presentation" className="px-3 pt-2.5 pb-1.5 text-[13px] font-medium opacity-75">{item.group}</div> : null}
              <div
                id={`${id}-${item.id}`}
                role="option"
                aria-selected={i === at}
                onPointerMove={() => { if (i !== at) { setByKey(false); setIndex(i) } }}
                onClick={() => choose(item)}
                className="relative flex min-h-[46px] cursor-pointer items-center gap-3 px-2.5 text-[16px]"
              >
                {i === at ? <motion.span aria-hidden layoutId={still ? undefined : `${id}-light`} transition={byKey ? { type: "spring", stiffness: 640, damping: 42 } : { duration: 0 }} style={{ borderRadius: "calc(var(--radius) * 1.1)" }} className="absolute inset-0 bg-black/8 shadow-[inset_0_0_0_1px_#0000000f] dark:bg-white/12 dark:shadow-[inset_0_1px_0_#ffffff2b]" /> : null}
                {item.icon ? <span aria-hidden className="relative grid size-[30px] shrink-0 place-items-center rounded-[28%] text-white shadow-[inset_0_1px_0.5px_#ffffffa0,inset_0_-1px_1px_#0004,0_2px_4px_-1px_#0007]" style={{ background: item.color ?? "linear-gradient(180deg,#8b919d,#4a4e57)" }}>{item.icon}</span> : null}
                <span className="relative min-w-0 flex-1 truncate"><Found text={item.label} words={words} /></span>
                {i === at ? <svg aria-hidden viewBox="0 0 16 16" className="relative mr-1 size-4 opacity-70" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" strokeLinejoin="round"><path d="M13 3.500V7a2.500 2.500 0 0 1-2.500 2.500H3.500M6.500 6.500l-3 3 3 3" /></svg> : null}
              </div>
            </div>
          ))}
          {found.length === 0 ? (
            <div className="grid h-full content-center justify-items-center px-6 text-center">
              <svg aria-hidden viewBox="0 0 48 48" className="size-12 opacity-55" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round"><circle cx="21" cy="21" r="13" /><path d="m31 31 10 10M16 18h.01M26 18h.01M16.500 26q4.500-4 9 0" /></svg>
              <p className="mt-3 text-[16px] font-semibold">Nothing for “{query}”</p><p className="mt-0.5 text-[15px] opacity-75">Try a shorter word</p>
            </div>
          ) : null}
        </div>
        {side ? (
          <div aria-hidden className="grid h-[88px] border-t border-black/12 bg-black/[0.03] [&>*]:[grid-area:1/1] @lg:h-auto @lg:border-t-0 @lg:border-l dark:border-white/12 dark:bg-white/[0.03]">
            <AnimatePresence initial={false}>
              {lit?.preview ? <motion.div key={lit.id} initial={{ opacity: 0, y: still ? 0 : 8 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.22, ease: [0.2, 0.8, 0.2, 1] } }} exit={{ opacity: 0, transition: { duration: 0.08 } }} className="grid min-w-0 items-center px-5 @lg:content-center @lg:justify-items-center @lg:text-center">{lit.preview}</motion.div> : null}
            </AnimatePresence>
          </div>
        ) : null}
      </div>
    </div>
  )
}

type CommandMenuProps = Omit<CommandPanelProps, "onDone"> & { open: boolean; onOpenChange: (open: boolean) => void; /** Listens for Ctrl K and Command K */ shortcut?: boolean }

/** Opens with Ctrl K or Command K. Opens instantly on purpose: people use it many times a day. */
export function CommandMenu({ open, onOpenChange, shortcut = true, placeholder = "Search commands", ...panel }: CommandMenuProps) {
  useEffect(() => {
    if (!shortcut) return
    const press = (e: globalThis.KeyboardEvent): void => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey)) return
      e.preventDefault()
      onOpenChange(!open)
    }
    window.addEventListener("keydown", press)
    return () => window.removeEventListener("keydown", press)
  }, [open, onOpenChange, shortcut])

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/45 transition-opacity duration-150 data-ending-style:opacity-0" />
        <Dialog.Popup className="fixed top-[14dvh] left-1/2 z-50 w-[calc(100vw-2rem)] max-w-[680px] -translate-x-1/2 outline-none transition-[opacity,scale] duration-120 data-ending-style:scale-[0.985] data-ending-style:opacity-0">
          <Dialog.Title className="sr-only">{placeholder}</Dialog.Title>
          <CommandPanel {...panel} placeholder={placeholder} onDone={() => onOpenChange(false)} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
