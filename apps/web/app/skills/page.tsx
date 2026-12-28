import type { Metadata } from "next"
import { Code } from "@/components/code"
import { Command } from "@/components/copy"
import { PageHead } from "@/components/page-head"
import { repoSlug } from "@/lib/site"
import { SKILLS } from "@/lib/skills"

export const metadata: Metadata = {
  title: "Skills",
  description: "Three skills for coding agents: draw a matching icon, choose the right motion, and review an interface before it ships.",
}

const CHECK = ` ok   3 parts
 ok   has a front part and a back part
 ok   round 0.6: closest edge is 1.60 away (at least 0.4)
 ok   round 0.6: longest side 20.8 (17 to 23)
 ok   round 0.6: gap sheet to total is 1.35 (1.35)
 ok   round 0.6: gap stub to total is 1.35 (1.35)
 ok   round 0.6: stub is 3.11 at its thinnest (at least 1.2)

PASS  invoice follows the rules at every roundness.`


export default function SkillsPage() {
  return (
    <>
      <PageHead title="Skills for your agent" action={<Command text={`npx skills add ${repoSlug}`} className="lg:w-[400px]" />}>
        A skill is a folder of instructions your coding agent reads when it needs them. These three work in Claude Code, Codex, Cursor and other agents that support skills.
      </PageHead>
      {SKILLS.map((skill) => (
        <section key={skill.slug} id={skill.slug} aria-labelledby={`${skill.slug}-name`} className="border-t">
          <div className="wrap grid gap-8 py-[clamp(40px,5vw,80px)] lg:grid-cols-[1fr_1.25fr] lg:gap-20 mid:mx-auto mid:max-w-[calc(760px+2*clamp(16px,3.4vw,48px))] mid:lg:grid-cols-1 mid:lg:gap-8">
            <div className="mid:text-center">
              <h2 id={`${skill.slug}-name`} className="display display-2">{skill.name}</h2>
              <p className="mt-4 text-[clamp(18px,1.5vw,22px)] leading-snug">{skill.job}</p>
            </div>
            <div className="grid min-w-0 gap-6">
              <p className="max-w-[60ch] text-muted-foreground mid:mx-auto mid:text-center">{skill.detail}</p>
              <p className="display display-3 border-y py-6 mid:text-center">“{skill.ask}”</p>
              {skill.slug === "shipcons-draw" ? <Code title="What the checker prints" code={CHECK} /> : null}
              <Command text={`npx skills add ${repoSlug} --skill ${skill.slug}`} />
            </div>
          </div>
        </section>
      ))}
    </>
  )
}
