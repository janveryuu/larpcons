"use client"

import { useId, useState, type ReactNode } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { AnimatePresence, motion } from "motion/react"

export type ExpandingCard = { id: string; title: string; summary: string; media?: ReactNode; body: ReactNode }

const spring = { type: "spring", duration: 0.5, bounce: 0.12 } as const

/** The card you press is the panel you read. Closing puts it back in its place. */
export function ExpandingCards({ cards, className = "grid gap-3 sm:grid-cols-2" }: { cards: ExpandingCard[]; className?: string }) {
  const scope = useId()
  const [openId, setOpenId] = useState<string | null>(null)
  const active = cards.find((card) => card.id === openId)
  const part = (id: string, name: string): string => `${scope}-${id}-${name}`

  return (
    <>
      <ul className={className}>
        {cards.map((card) => (
          <li key={card.id} className="min-w-0">
            <motion.button
              type="button"
              aria-haspopup="dialog"
              layoutId={part(card.id, "card")}
              transition={spring}
              whileTap={{ scale: 0.985 }}
              onClick={() => setOpenId(card.id)}
              style={{ borderRadius: "var(--radius)" }}
              className="flex w-full items-center gap-4 border border-border bg-card p-4 text-left text-card-foreground hover:bg-accent"
            >
              {card.media ? <motion.span layoutId={part(card.id, "media")} transition={spring} className="shrink-0">{card.media}</motion.span> : null}
              <span className="min-w-0">
                <motion.span layoutId={part(card.id, "title")} layout="position" transition={spring} className="block truncate text-[15px] font-semibold">{card.title}</motion.span>
                <span className="block truncate text-sm text-muted-foreground">{card.summary}</span>
              </span>
            </motion.button>
          </li>
        ))}
      </ul>
      <Dialog.Root open={active !== undefined} onOpenChange={(open) => !open && setOpenId(null)}>
        <AnimatePresence>
          {active ? (
            <Dialog.Portal keepMounted>
              <Dialog.Backdrop render={<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} />} className="fixed inset-0 z-50 bg-black/45" />
              <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
                <Dialog.Popup
                  render={<motion.div layoutId={part(active.id, "card")} transition={spring} initial={{ opacity: 1 }} exit={{ opacity: 0.99 }} style={{ borderRadius: "calc(var(--radius) * 1.5)" }} />}
                  className="pointer-events-auto max-h-[calc(100dvh-2rem)] w-full max-w-[480px] overflow-y-auto border border-border bg-popover p-6 text-popover-foreground outline-none"
                >
                  <div className="flex items-start gap-4">
                    {active.media ? <motion.span layoutId={part(active.id, "media")} transition={spring} className="shrink-0">{active.media}</motion.span> : null}
                    <Dialog.Title render={<motion.h2 layoutId={part(active.id, "title")} layout="position" transition={spring} />} className="min-w-0 flex-1 text-xl font-semibold">{active.title}</Dialog.Title>
                    <Dialog.Close className="-mt-2 -mr-3 min-h-11 rounded-md px-3 text-[15px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">Close</Dialog.Close>
                  </div>
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.12, duration: 0.3 } }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="pt-4 text-[15px] leading-relaxed text-muted-foreground">
                    {active.body}
                  </motion.div>
                </Dialog.Popup>
              </div>
            </Dialog.Portal>
          ) : null}
        </AnimatePresence>
      </Dialog.Root>
    </>
  )
}
