import type { Metadata } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { Code } from "@/components/code"
import { Faq } from "@/components/faq"
import { PageHead } from "@/components/page-head"
import { COMPONENTS } from "@/lib/components"
import { FAQ } from "@/lib/faq"
import { repoSlug, SITE } from "@/lib/site"

export const metadata: Metadata = { title: "Docs", description: "Install the icons, fonts, motion components and skills, and change how they look and move." }

const C = ({ children }: { children: ReactNode }) => <code className="rounded-xs bg-muted px-1.5 py-0.5 font-mono text-[0.86em]">{children}</code>
const A = ({ href, children }: { href: string; children: ReactNode }) => <Link href={href} className="link text-foreground">{children}</Link>

const SECTIONS: { id: string; title: string; body: ReactNode }[] = [
  {
    id: "install", title: "Install",
    body: (
      <>
        <p>Pick the package if you use many icons. Bundlers only keep the ones you import.</p>
        <Code title="Terminal" code={`npm install ${SITE.package}`} />
        <Code title="app.tsx" code={`import { BellIcon } from "${SITE.package}"\n\n<BellIcon />`} />
        <p>Pick single files if you want to own the code. This uses the shadcn command and puts the icon in <C>components/icons</C>.</p>
        <Code title="Terminal" code={`npx shadcn@latest add ${SITE.url}/r/bell.json`} />
        <p>Without React, copy or download the SVG from <A href="/icons">the icon page</A>.</p>
      </>
    ),
  },
  {
    id: "look", title: "Size, style and colour",
    body: (
      <>
        <Code title="app.tsx" code={`<BellIcon size={20} />\n<BellIcon variant="cut" />   // one solid tone\n<BellIcon variant="line" />  // outlines\n<BellIcon className="text-red-600" />`} />
        <p>Icons take the text colour around them. They stay sharp at 16, 20, 24, 32 and 48 pixels. In Duo the back part is the same colour at 38%, so it works on light and dark without changes.</p>
        <p>The package ships the soft drawings, roundness 60. Sharp and round are SVG files: <C>{SITE.package}/svg/sharp/duo/bell.svg</C>.</p>
      </>
    ),
  },
  {
    id: "motion", title: "Motion",
    body: (
      <>
        <p>An icon plays once when someone points at it or reaches it with the keyboard. Inside a button, link or label, the whole control starts it.</p>
        <Code title="app.tsx" code={`<BellIcon motion="hover" />  // default\n<BellIcon motion="mount" />  // once, when it appears\n<BellIcon motion="none" />   // never\n\n// your own element can start it\n<div data-icon-trigger>\n  <BellIcon />\n  Notifications\n</div>`} />
        <p>For pages without client code, the static entry draws the same icons with no script at all.</p>
        <Code title="server-component.tsx" code={`import { BellIcon } from "${SITE.package}/static"`} />
      </>
    ),
  },
  {
    id: "names", title: "Names for screen readers",
    body: (
      <>
        <p>Icons are hidden from screen readers by default, because the text beside them usually says enough. When there is no text, name the button. When the icon stands alone and means something, give it a title.</p>
        <Code title="app.tsx" code={`<button aria-label="Notifications">\n  <BellIcon />\n</button>\n\n<ShieldIcon title="Verified" />`} />
      </>
    ),
  },
  {
    id: "components", title: "Motion components",
    body: (
      <>
        <p>Each one is a single file. The command copies it to <C>components/motion</C> and installs what it needs. They use the colour names of shadcn/ui, such as <C>bg-primary</C> and <C>text-muted-foreground</C>, and the <C>--radius</C> variable.</p>
        <Code title="Terminal" code={`npx shadcn@latest add ${SITE.url}/r/hold-button.json`} />
        <p>See <A href="/motion">all {COMPONENTS.length}</A>.</p>
      </>
    ),
  },
  {
    id: "fonts", title: "Fonts",
    body: (
      <>
        <p>Download the files from <A href="/type">the type page</A>. In Next.js, load them like this:</p>
        <Code title="layout.tsx" code={`import localFont from "next/font/local"\n\nconst display = localFont({\n  src: "./ShipconsDisplay-Variable.woff2",\n  weight: "300 800",\n  variable: "--font-display",\n})`} />
        <p>Set roundness with the ROND axis. Use one value for both fonts and pick the icon set nearest to it: sharp under 30, soft up to 80, round above.</p>
        <Code title="styles.css" code={`html {\n  font-variation-settings: "ROND" 60;\n}`} />
      </>
    ),
  },
  {
    id: "skills", title: "Skills",
    body: (
      <>
        <Code title="Terminal" code={`npx skills add ${repoSlug}`} />
        <p>Then ask in plain words, such as “draw an icon for invoice”. Read what each one does on <A href="/skills">the skills page</A>. Agents can also read <A href="/llms.txt">llms.txt</A>, one plain file with every icon and component.</p>
      </>
    ),
  },
]

export default function DocsPage() {
  return (
    <>
      <PageHead title="Docs">Everything fits on one page. Start at the top, or jump to what you need.</PageHead>
      <div className="border-t">
        <div className="wrap grid lg:grid-cols-[240px_minmax(0,760px)] lg:gap-20 mid:justify-items-center mid:lg:grid-cols-1 mid:lg:gap-0">
          <nav aria-label="On this page" className="max-lg:border-b max-lg:py-4 lg:py-14 mid:w-full mid:border-b mid:py-3">
            <ul className="lg:sticky lg:top-24 mid:flex mid:flex-wrap mid:justify-center mid:gap-x-6">
              {[...SECTIONS, { id: "faq", title: "Questions" }].map((s) => <li key={s.id}><a href={`#${s.id}`} className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground">{s.title}</a></li>)}
            </ul>
          </nav>
          <div className="min-w-0 py-14 mid:w-full mid:max-w-[760px]">
            {SECTIONS.map((s) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="pb-20">
                <h2 id={`${s.id}-title`} className="display display-3 pb-5">{s.title}</h2>
                <div className="grid gap-5 text-muted-foreground [&_figure]:text-foreground [&_pre]:text-foreground [&>p]:max-w-[64ch]">{s.body}</div>
              </section>
            ))}
            <section id="faq" aria-labelledby="faq-title"><h2 id="faq-title" className="display display-3 pb-5">Questions</h2><Faq items={FAQ} /></section>
          </div>
        </div>
      </div>
    </>
  )
}
