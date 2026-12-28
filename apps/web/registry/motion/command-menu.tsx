"use client"

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { motion } from "motion/react"

export type CommandItem = { id: string; label: string; group: string; icon?: ReactNode; keywords?: string; onSelect: () => void }

function Panel({ items, onDone, placeholder }: { items: CommandItem[]; onDone: () => void; placeholder: string }) {
  const id = useId()
  const [query, setQuery] = useState("")
  const [index, setIndex] = useState(0)
  const list = useRef<HTMLDivElement>(null)
  // Following the pointer should be instant. Following the arrow keys should glide.
  const [byKey, setByKey] = useState(false)

  const found = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    return items.filter((item) => {
      const text = `${item.label} ${item.group} ${item.keywords ?? ""}`.toLowerCase()
      return words.every((word) => text.includes(word))
    })
  }, [items, query])
  const at = Math.min(index, found.length - 1)

  const go = (to: number): void => {
    const next = (to + found.length) % found.length
    setByKey(true)
    setIndex(next)
    list.current?.querySelectorAll("[role=option]")[next]?.scrollIntoView({ block: "nearest" })
  }
  const choose = (item?: CommandItem): void => {
    if (!item) return
    onDone()
    item.onSelect()
  }
  const key = (e: KeyboardEvent): void => {
    if (e.nativeEvent.isComposing) return
    const moves: Record<string, () => void> = { ArrowDown: () => go(at + 1), ArrowUp: () => go(at - 1), Home: () => go(0), End: () => go(found.length - 1), Enter: () => choose(found[at]) }
    if (!moves[e.key] || !found.length) return
    e.preventDefault()
    moves[e.key]?.()
  }

  return (
    <>
      <input
        role="combobox"
        aria-expanded
        aria-controls={`${id}-list`}
        aria-activedescendant={found[at] ? `${id}-${found[at].id}` : undefined}
        aria-label={placeholder}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setIndex(0)
        }}
        onKeyDown={key}
        className="h-14 w-full border-b border-border bg-transparent px-5 text-base outline-none placeholder:text-muted-foreground"
      />
      <div ref={list} id={`${id}-list`} role="listbox" aria-label="Commands" className="h-[min(340px,50dvh)] overflow-y-auto overscroll-contain p-2">
        {found.map((item, i) => (
          <div key={item.id}>
            {item.group !== found[i - 1]?.group ? <div role="presentation" className="px-3 pt-3 pb-1.5 text-[13px] text-muted-foreground">{item.group}</div> : null}
            <div
              id={`${id}-${item.id}`}
              role="option"
              aria-selected={i === at}
              onPointerMove={() => {
                if (i === at) return
                setByKey(false)
                setIndex(i)
              }}
              onClick={() => choose(item)}
              className="relative flex min-h-11 cursor-pointer items-center gap-3 px-3 text-[15px]"
            >
              {i === at ? <motion.span aria-hidden layoutId={`${id}-highlight`} transition={byKey ? { type: "spring", stiffness: 700, damping: 48 } : { duration: 0 }} style={{ borderRadius: "calc(var(--radius) * 0.75)" }} className="absolute inset-0 bg-accent" /> : null}
              {item.icon ? <span className="relative text-muted-foreground">{item.icon}</span> : null}
              <span className="relative truncate">{item.label}</span>
            </div>
          </div>
        ))}
        {found.length === 0 ? <p className="px-3 py-10 text-center text-[15px] text-muted-foreground">Nothing matches “{query}”. Try a shorter word.</p> : null}
      </div>
    </>
  )
}

/** Opens with Ctrl K or Command K. Opens instantly on purpose: people use it many times a day. */
export function CommandMenu({ items, open, onOpenChange, placeholder = "Search commands", shortcut = true }: { items: CommandItem[]; open: boolean; onOpenChange: (open: boolean) => void; placeholder?: string; shortcut?: boolean }) {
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
        <Dialog.Popup className="fixed top-[14dvh] left-1/2 z-50 w-[calc(100vw-2rem)] max-w-[560px] -translate-x-1/2 overflow-hidden rounded-[calc(var(--radius)*1.35)] border border-border bg-popover text-popover-foreground shadow-[0_24px_80px_-20px_rgb(0_0_0/0.35)] outline-none transition-[opacity,scale] duration-120 data-ending-style:scale-[0.985] data-ending-style:opacity-0">
          <Dialog.Title className="sr-only">{placeholder}</Dialog.Title>
          <Panel items={items} placeholder={placeholder} onDone={() => onOpenChange(false)} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
