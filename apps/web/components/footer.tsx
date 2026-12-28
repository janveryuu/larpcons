import Link from "next/link"
import { NAV, SITE } from "@/lib/site"

const MORE = [
  { href: "/changelog", label: "Changelog" },
  { href: "/license", label: "Licences" },
  { href: "/llms.txt", label: "For AI agents" },
]

export function Footer() {
  return (
    <footer className="border-t">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1fr_auto_auto] md:gap-24 mid:justify-items-center mid:gap-4 mid:text-center mid:md:grid-cols-1">
        <p className="max-w-[36ch] text-muted-foreground mid:order-last mid:max-w-[60ch] mid:pt-6">Code and icons are MIT. Fonts are under the SIL Open Font License. Use them in anything, including paid work.</p>
        {[NAV, MORE].map((list, i) => (
          <ul key={i} className="-my-2 mid:my-0 mid:flex mid:flex-wrap mid:justify-center mid:gap-x-7">
            {list.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center transition-colors hover:text-muted-foreground">{item.label}</Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
      <div aria-hidden className="wrap overflow-hidden">
        <p className="display -mb-[0.12em] text-center leading-[0.86] select-none" style={{ fontSize: "min(22.6vw, 346px)" }}>
          {SITE.name.toLowerCase()}
        </p>
      </div>
    </footer>
  )
}
