import type { Metadata } from "next"
import { Code } from "@/components/code"
import { Command } from "@/components/copy"
import { PageHead } from "@/components/page-head"
import invoice from "@/lib/generated/invoice.json"
import { SITE } from "@/lib/site"
import { SKILLS } from "@/lib/skills"

export const metadata: Metadata = {
  title: "Skills",
  description: "Three skills for coding agents: draw a matching icon, choose the right motion, and review an interface before it ships.",
}

// What the checker really prints for the example that ships with the skill. scripts/prepare.mjs runs it.
const CHECK = invoice.lines.map((line, i, all) => (i === all.length - 1 ? `\nPASS  ${line}` : ` ok   ${line}`)).join("\n")

export default function SkillsPage() {
  return (
    <>
      <PageHead title="Skills for your agent" action={<Command text={`npx skills add ${SITE.repo}`} className="lg:w-[400px]" />}>
        A skill is a folder of instructions your coding agent reads when it needs them. These three work in Claude Code, Codex, Cursor and other agents that support skills.
      </PageHead>
      {SKILLS.map((skill) => (
        <section key={skill.slug} id={skill.slug} aria-labelledby={`${skill.slug}-name`} className="border-t">
          <div className="wrap grid gap-8 py-[clamp(40px,5vw,80px)] mx-auto max-w-[calc(760px+2*clamp(16px,3.4vw,48px))]">
            <div className="text-center">
              <h2 id={`${skill.slug}-name`} className="display display-2">{skill.name}</h2>
              <p className="mt-4 text-[clamp(18px,1.5vw,22px)] leading-snug">{skill.job}</p>
            </div>
            <div className="grid min-w-0 gap-6">
              <p className="max-w-[60ch] text-muted-foreground mx-auto text-center">{skill.detail}</p>
              <p className="display display-3 border-y py-6 text-center">“{skill.ask}”</p>
              {skill.slug === "larpcons-draw" ? <Code title="What the checker prints" code={CHECK} /> : null}
              <Command text={`npx skills add ${SITE.repo} --skill ${skill.slug}`} />
            </div>
          </div>
        </section>
      ))}
    </>
  )
}
