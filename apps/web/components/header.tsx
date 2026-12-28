"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Icon } from "@/components/glyph"
import { RoundSlider } from "@/components/round-slider"
import { nextTheme, switchTheme, useLook } from "@/lib/look"
import { NAV, SITE } from "@/lib/site"

const THEME = {
  system: { icon: "monitor", label: "Theme follows your system" },
  light: { icon: "sun", label: "Light theme" },
  dark: { icon: "moon", label: "Dark theme" },
} as const

function ThemeButton() {
  const { theme } = useLook()
  return (
    <button
      type="button"
      data-theme-button
      aria-label={`${THEME[theme].label}. Change theme`}
      title={THEME[theme].label}
      onClick={(e) => switchTheme(nextTheme(theme), e.currentTarget)}
      className="-mr-1 grid size-11 place-items-center rounded-control text-muted-foreground transition-[background-color,color,scale] duration-150 hover:bg-accent hover:text-foreground active:scale-[0.94]"
    >
      <span key={theme} className="theme-mark block"><Icon name={THEME[theme].icon} /></span>
    </button>
  )
}

export function Header() {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const [toHome, setToHome] = useState(false)
  const here = (href: string): boolean => path === href || path.startsWith(`${href}/`)

  return (
    <header className="sticky top-0 z-40 border-b bg-background/88 backdrop-blur-md">
      <div className="wrap flex h-16 items-center gap-2 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-0">
        {/* The homepage is the heaviest page, so it only loads ahead when someone points at the name. */}
        <Link href="/" prefetch={toHome ? null : false} onPointerEnter={() => setToHome(true)} onFocus={() => setToHome(true)} className="display mr-auto flex h-11 items-center justify-self-start text-[23px] tracking-[-0.03em] md:mr-0">
          {SITE.name.toLowerCase()}
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={here(item.href) ? "page" : undefined}
                  className="flex h-11 items-center rounded-control px-3.5 text-[15px] text-muted-foreground transition-colors duration-150 hover:text-foreground aria-[current=page]:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2 justify-self-end">
        <div className="hidden items-center gap-3 pr-2 sm:flex md:max-lg:hidden">
          <span aria-hidden className="size-3 border-[1.5px] border-current text-muted-foreground" />
          <RoundSlider className="!w-28" thumb={14} label="Site roundness" />
          <span aria-hidden className="size-3 rounded-full border-[1.5px] border-current text-muted-foreground" />
        </div>
        <div className="md:-mr-2"><ThemeButton /></div>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger aria-label="Open menu" className="grid size-11 place-items-center rounded-control transition-[background-color,scale] hover:bg-accent active:scale-[0.94] md:hidden">
            <Icon name="menu" size={22} />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Popup className="fixed inset-0 z-50 flex flex-col bg-background transition-[opacity,translate] duration-250 ease-out data-ending-style:-translate-y-2 data-ending-style:opacity-0 data-starting-style:-translate-y-2 data-starting-style:opacity-0">
              <div className="wrap flex h-16 shrink-0 items-center justify-between border-b">
                <Dialog.Title className="display text-[23px]">{SITE.name.toLowerCase()}</Dialog.Title>
                <Dialog.Close aria-label="Close menu" className="grid size-11 place-items-center rounded-control hover:bg-accent">
                  <Icon name="close" size={22} />
                </Dialog.Close>
              </div>
              <nav aria-label="Main" className="wrap flex-1 overflow-y-auto pt-4">
                {NAV.map((item) => (
                  <Link key={item.href} href={item.href} onClick={() => setOpen(false)} aria-current={here(item.href) ? "page" : undefined} className="display flex items-center justify-between border-b py-4 text-[40px]">
                    {item.label}
                    <Icon name="arrow-right" size={26} className="text-muted-foreground" />
                  </Link>
                ))}
              </nav>
              <div className="wrap border-t py-4">
                <p className="text-[15px] text-muted-foreground">Roundness</p>
                <RoundSlider thumb={26} />
              </div>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
        </div>
      </div>
    </header>
  )
}
