import Link from "next/link"
import { Demo } from "@/components/demos"
import type { ComponentInfo } from "@/lib/components"

/** A working component on the page grid, with its name as the way in. */
export function DemoCell({ item, className = "" }: { item: ComponentInfo; className?: string }) {
  return (
    <li className={`flex min-h-[360px] flex-col border-r border-b ${className}`}>
      <div className="grid flex-1 place-items-center px-4 py-6 sm:px-6 max-[355px]:[zoom:0.86] [&>*]:max-w-full"><Demo slug={item.slug} /></div>
      <Link href={`/motion/${item.slug}`} className="group block px-6 py-4 mid:text-center transition-colors hover:bg-foreground hover:text-background">
        <span className="block font-semibold">{item.name}</span>
        <span className="block text-[15px] text-muted-foreground transition-colors group-hover:text-background/70">{item.summary}</span>
      </Link>
    </li>
  )
}
