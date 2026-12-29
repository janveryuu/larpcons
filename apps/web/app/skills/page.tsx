import type { Metadata } from "next"
import { Command } from "@/components/copy"
import { PageHead } from "@/components/page-head"
import { Shelf } from "@/components/skills/shelf"
import { SITE } from "@/lib/site"
import { SKILLS } from "@/lib/skills"

export const metadata: Metadata = {
  title: "Skills",
  description: "Three skills for coding agents, as books you can open and read: draw a matching icon, choose the right motion, and review an interface before it ships.",
}

export default function SkillsPage() {
  return (
    <>
      <PageHead short title="Three books for your agent">
        Each book is a skill: instructions your coding agent reads when it needs them. Open one to read all of it. They work in Claude Code, Codex, Cursor and other agents that support skills.
      </PageHead>
      <div className="wrap overflow-x-clip pt-[clamp(20px,3vw,44px)] pb-[clamp(56px,7vw,112px)]">
        <div className="mx-auto max-w-[1180px]">
          <Shelf />
          <ul className="grid gap-10 pt-10 md:grid-cols-3 md:gap-8">
            {SKILLS.map((skill) => (
              <li key={skill.slug} className="grid content-start gap-3 text-center">
                <h2 className="display display-3">{skill.name}</h2>
                <p>{skill.job}</p>
                <p className="pb-2 text-muted-foreground">“{skill.ask}”</p>
                <Command text={`npx skills add ${SITE.repo} --skill ${skill.slug}`} />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <section aria-labelledby="all" className="border-t">
        <div className="wrap grid justify-items-center gap-6 py-[clamp(48px,6vw,96px)] text-center">
          <h2 id="all" className="display display-2">Take all three</h2>
          <Command text={`npx skills add ${SITE.repo}`} className="max-w-[420px]" />
        </div>
      </section>
    </>
  )
}
