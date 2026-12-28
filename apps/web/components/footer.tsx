import Link from "next/link"
import { NAV, SITE } from "@/lib/site"

const MORE = [
  { href: `https://github.com/${SITE.repo}`, label: "GitHub" },
  { href: "/changelog", label: "Changelog" },
  { href: "/license", label: "Licences" },
  { href: "/llms.txt", label: "For AI agents" },
]

export function Footer() {
  return (
    <footer className="border-t">
      <div className="wrap grid py-14 justify-items-center gap-4 text-center">
        <p className="text-muted-foreground order-last max-w-[60ch] pt-6">Code and icons are MIT. Fonts are under the SIL Open Font License. Use them in anything, including paid work.</p>
        {[NAV, MORE].map((list, i) => (
          <ul key={i} className="flex flex-wrap justify-center gap-x-7">
            {list.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center transition-colors hover:text-muted-foreground">{item.label}</Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
      <div aria-hidden className="wrap overflow-hidden">
        <p className="display -mb-[0.12em] text-center leading-[0.86] select-none" style={{ fontSize: "min(23.6vw, 362px)" }}>
          {SITE.name.toLowerCase()}
        </p>
      </div>
    </footer>
  )
}
