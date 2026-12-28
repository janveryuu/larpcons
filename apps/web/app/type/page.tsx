import type { Metadata } from "next"
import { Code } from "@/components/code"
import { buttonClass } from "@/components/button"
import { Icon } from "@/components/glyph"
import { PageHead } from "@/components/page-head"
import { GlyphGrid } from "@/components/type/glyphs"
import { TypeTester } from "@/components/type-tester"
import { SITE } from "@/lib/site"

export const metadata: Metadata = {
  title: "Type",
  description: "Two open source variable typefaces with a roundness axis: one drawn from zero for headlines, one made for paragraphs.",
}

const css = `@font-face {
  font-family: "${SITE.name} Display";
  src: url("/fonts/ShipconsDisplay-Variable.woff2") format("woff2");
  font-weight: 300 800;
  font-display: swap;
}
@font-face {
  font-family: "${SITE.name} Text";
  src: url("/fonts/ShipconsText-Web.woff2") format("woff2");
  font-weight: 400 700;
  font-display: swap;
}

html {
  font-family: "${SITE.name} Text", sans-serif;
  font-variation-settings: "ROND" 60; /* 0 sharp, 100 round */
}
h1, h2 {
  font-family: "${SITE.name} Display", sans-serif;
  letter-spacing: -0.03em;
}`

const FILES = [
  ["ShipconsDisplay-Variable.woff2", "Display for websites", "Weight 300 to 800, roundness 0 to 100"],
  ["ShipconsText-Web.woff2", "Text for websites", "Western European letters, weight 400 to 700, roundness 0 to 100"],
  ["ShipconsText-Variable.woff2", "Text, everything", "Adds Cyrillic, Vietnamese, weight 100 to 900 and optical size"],
  ["ShipconsDisplay-Variable.ttf", "Display for design apps", "TTF for Figma and your computer"],
  ["ShipconsText-Variable.ttf", "Text for design apps", "TTF for Figma and your computer"],
]

export default function TypePage() {
  return (
    <>
      <PageHead title="Two typefaces, one curve">
        Both have a roundness axis that runs on the same scale as the icons. Set all three to 60 and they look like they came from the same hand.
      </PageHead>
      <section aria-label="Try it" className="border-t"><div className="wrap pt-6 pb-[clamp(48px,6vw,96px)]"><TypeTester /></div></section>

      <section aria-labelledby="pair" className="border-t">
        <div className="wrap py-[clamp(48px,6vw,96px)]">
          <h2 id="pair" className="sr-only">Used together</h2>
          <article className="grid gap-x-16 gap-y-8 lg:grid-cols-[1.15fr_1fr] mid:justify-items-center mid:lg:grid-cols-1">
            <p className="display text-[clamp(38px,5.4vw,84px)] mid:text-center">A headline gets one breath</p>
            <div className="grid gap-5 text-[clamp(17px,1.3vw,19px)] leading-[1.62] lg:pt-2 mid:max-w-[64ch]">
              <p>A paragraph has a different job. Nobody should notice it. The spacing has to be even, the curves have to be quiet, and a lowercase l must never pass for a capital I.</p>
              <p>{SITE.name} Text starts from Allo by Josh Puckett, which started from Inter by Rasmus Andersson. We pulled every bowl a little towards its corners in all 48 master drawings, narrowed the letters by 3%, and gave the l a tail.</p>
              <p className="text-[15px] text-muted-foreground">Small print keeps its shape too: Il1, O0, rn and m, ₱1,250.00 on 28 December 2026.</p>
            </div>
          </article>
        </div>
      </section>

      <section aria-labelledby="set" className="border-t">
        <div className="wrap py-[clamp(48px,6vw,96px)]">
          <h2 id="set" className="display display-2 pb-10 mid:text-center">Every character</h2>
          <GlyphGrid />
        </div>
      </section>

      <section aria-labelledby="get" className="border-t">
        <div className="wrap grid gap-12 py-[clamp(48px,6vw,96px)] lg:grid-cols-2 lg:gap-20 mid:gap-20 mid:lg:grid-cols-1">
          <div className="min-w-0 mid:mx-auto mid:w-full mid:max-w-[760px]">
            <h2 id="get" className="display display-2 mid:text-center">Download</h2>
            <ul className="mt-8 border-t">
              {FILES.map(([file, name, note]) => (
                <li key={file} className="flex items-center gap-4 border-b py-3">
                  <div className="min-w-0 flex-1"><p className="font-semibold">{name}</p><p className="text-[15px] text-muted-foreground">{note}</p></div>
                  <a href={`/fonts/${file}`} download aria-label={`Download ${name}`} className={buttonClass("quiet", "px-3.5")}><Icon name="download" /></a>
                </li>
              ))}
            </ul>
          </div>
          <div className="min-w-0 mid:mx-auto mid:w-full mid:max-w-[760px]"><h2 className="display display-2 pb-8 mid:text-center">Use it</h2><Code title="styles.css" code={css} /></div>
        </div>
      </section>
    </>
  )
}
