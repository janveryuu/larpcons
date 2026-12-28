import Link from "next/link"
import { ButtonLink } from "@/components/button"
import { Code } from "@/components/code"
import { DemoCell } from "@/components/demo-cell"
import { Faq } from "@/components/faq"
import { Anatomy } from "@/components/home/anatomy"
import { Hero } from "@/components/home/hero"
import { IconWall } from "@/components/home/icon-wall"
import { TypeTester } from "@/components/type-tester"
import { COMPONENTS } from "@/lib/components"
import { FAQ } from "@/lib/faq"
import { SITE } from "@/lib/site"
import { SKILLS } from "@/lib/skills"

const space = "py-[clamp(56px,7vw,112px)]"
const SHOWN = ["number-roll", "hold-button", "morph-tabs", "dock", "detent-range", "expanding-cards"]

export default function Home() {
  return (
    <>
      <Hero />
      <IconWall />
      <Anatomy />

      <section aria-labelledby="type" className="border-b">
        <div className={`wrap ${space}`}>
          <h2 id="type" className="sr-only">Typefaces</h2>
          <TypeTester />
          <div className="mt-[clamp(48px,6vw,96px)] grid gap-12 lg:grid-cols-[1fr_1fr_auto] lg:gap-20 mid:text-center mid:lg:grid-cols-2">
            <div>
              <h3 className="display display-3">{SITE.name} Display</h3>
              <p className="mt-3 max-w-[44ch] text-muted-foreground mid:mx-auto">Drawn from zero for headlines. Its curves run from square to circular on the same scale as the icons.</p>
            </div>
            <div>
              <h3 className="text-[clamp(24px,2.6vw,36px)] leading-tight font-medium tracking-[-0.02em]">{SITE.name} Text</h3>
              <p className="mt-3 max-w-[44ch] text-muted-foreground mid:mx-auto">For paragraphs, like this one. Adapted from Allo with squarer bowls and a tailed l, so Il1 never gets confusing.</p>
            </div>
            <div className="self-end mid:justify-self-center mid:lg:col-span-2"><ButtonLink href="/type" kind="quiet">See both typefaces</ButtonLink></div>
          </div>
        </div>
      </section>

      <section aria-labelledby="motion" className="border-b">
        <div className="wrap grid gap-6 pt-[clamp(56px,7vw,112px)] pb-10 lg:grid-cols-[1fr_auto] lg:items-end mid:justify-items-center mid:text-center mid:lg:grid-cols-1">
          <h2 id="motion" className="display display-2">Try the motion,<br />then take the code</h2>
          <ButtonLink href="/motion" kind="quiet">See all {COMPONENTS.length} components</ButtonLink>
        </div>
        <div className="overflow-hidden border-t">
          <ul className="-mr-px -mb-px grid md:grid-cols-2 xl:grid-cols-3">
            {SHOWN.map((slug) => <DemoCell key={slug} item={COMPONENTS.find((c) => c.slug === slug)!} />)}
          </ul>
        </div>
      </section>

      <section aria-labelledby="skills" className="border-b">
        <div className={`wrap ${space}`}>
          <h2 id="skills" className="display display-2 max-w-[16ch] mid:mx-auto mid:text-center">Teach your coding agent to do this</h2>
          <ul className="mt-12 border-t mid:lg:grid mid:lg:grid-cols-3 mid:lg:border-b">
            {SKILLS.map((skill) => (
              <li key={skill.slug} className="border-b mid:text-center mid:lg:border-b-0 mid:lg:not-first:border-l">
                <Link href={`/skills#${skill.slug}`} className="group grid gap-x-8 gap-y-1 py-6 md:grid-cols-[1fr_1.4fr_1.4fr] md:items-baseline mid:justify-items-center mid:gap-y-3 mid:px-6 mid:py-10 mid:md:grid-cols-1">
                  <span className="display text-[clamp(30px,3.4vw,52px)] transition-[translate] duration-300 ease-out group-hover:translate-x-2 mid:group-hover:translate-x-0 mid:group-hover:-translate-y-1">{skill.name}</span>
                  <span className="text-[17px]">{skill.job}</span>
                  <span className="text-muted-foreground">“{skill.ask}”</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="start">
        <div className={`wrap grid gap-16 lg:grid-cols-2 lg:gap-20 mid:lg:grid-cols-1 mid:lg:gap-28 ${space}`}>
          <div className="min-w-0 mid:mx-auto mid:w-full mid:max-w-[760px] mid:text-center">
            <h2 id="start" className="display display-2">Start with one icon</h2>
            <p className="lead mt-5 max-w-[46ch] mid:mx-auto">Install the package, or copy a single icon into your project and own the file.</p>
            <div className="mt-8 grid gap-3 text-left">
              <Code title="Package" code={`npm install ${SITE.package}`} />
              <Code title="app.tsx" code={`import { BellIcon } from "${SITE.package}"\n\nexport function Alerts() {\n  return (\n    <button>\n      <BellIcon size={20} />\n      Alerts\n    </button>\n  )\n}`} />
            </div>
            <ButtonLink href="/docs" kind="quiet" className="mt-6">Read the docs</ButtonLink>
          </div>
          <div className="mid:mx-auto mid:w-full mid:max-w-[760px]">
            <h2 className="display display-2 mid:text-center">Questions</h2>
            <div className="mt-8"><Faq items={FAQ} /></div>
          </div>
        </div>
      </section>
    </>
  )
}
