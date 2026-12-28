import type { Metadata } from "next"
import { PageHead } from "@/components/page-head"
import { SITE } from "@/lib/site"

export const metadata: Metadata = { title: "Licences", description: "What you may do with the icons, code, fonts and skills, and whose work they build on." }

const PARTS: { title: string; name: string; can: string; must: string }[] = [
  { title: "Icons, components and skills", name: "MIT", can: "Use, change and sell work that includes them, private or commercial.", must: "Keep the licence text when you share the source itself. You do not need to credit us on your site." },
  { title: "Fonts", name: "SIL Open Font License 1.1", can: "Use them in any product, site, logo or document, and change them.", must: "Keep the licence with the font files, and do not sell the files on their own." },
]
const THANKS = [
  ["Allo", "Josh Puckett", "Our text typeface is adapted from it. SIL Open Font License."],
  ["Inter", "Rasmus Andersson and the Inter Project Authors", "Allo began from it. SIL Open Font License."],
  ["Geist Mono", "Vercel and Basement Studio", "Used for code on this site. SIL Open Font License."],
  ["Base UI and Motion", "Their authors", "Some motion components build on them. MIT."],
]

export default function LicensePage() {
  return (
    <>
      <PageHead title="Free to use, even for work">The short version, in plain words. The full licence files are in the repository and next to the fonts.</PageHead>
      {PARTS.map((part) => (
        <section key={part.title} className="border-t">
          <div className="wrap grid gap-6 py-12 md:grid-cols-[1fr_1.6fr] md:gap-20 mid:max-w-[calc(860px+2*clamp(16px,3.4vw,48px))] mid:text-center mid:md:grid-cols-1 mid:md:gap-8">
            <div><h2 className="display display-3">{part.title}</h2><p className="mt-2 text-muted-foreground">{part.name}</p></div>
            <dl className="grid gap-5 sm:grid-cols-2"><div><dt className="font-semibold">You can</dt><dd className="mt-1 text-muted-foreground">{part.can}</dd></div><div><dt className="font-semibold">Please</dt><dd className="mt-1 text-muted-foreground">{part.must}</dd></div></dl>
          </div>
        </section>
      ))}
      <section className="border-t">
        <div className="wrap py-14 mid:text-center">
          <h2 className="display display-2">Built on the work of others</h2>
          <ul className="mt-8 border-t">
            {THANKS.map(([name, who, note]) => <li key={name} className="grid gap-x-8 border-b py-4 md:grid-cols-[1fr_1.4fr_1.8fr] mid:mx-auto mid:max-w-[860px] mid:md:grid-cols-1"><span className="font-semibold">{name}</span><span>{who}</span><span className="text-muted-foreground">{note}</span></li>)}
          </ul>
          <p className="mt-8 max-w-[62ch] text-muted-foreground mid:mx-auto">Every {SITE.name} icon and the headline typeface are original drawings. No path was traced or converted from another set.</p>
        </div>
      </section>
    </>
  )
}
