import type { ReactNode } from "react"
import { Icon, type UiName } from "@/components/glyph"
import { COMPONENTS } from "@/lib/components"
import { SKILLS } from "@/lib/skills"
import type { Slab } from "@/registry/motion/slab-stack"

const NINE: UiName[] = ["bell", "folder", "camera", "music", "heart", "lock", "globe", "calendar", "home"]

/** The top of each slab. `icons` lets the hero pass icons that follow the slider exactly. */
export function faces(icons?: ReactNode): Slab[] {
  return [
    {
      id: "icons", label: "Icons", note: "125", href: "/icons", tone: "light",
      face: icons ?? <div className="grid size-full grid-cols-3 place-items-center p-7">{NINE.map((name) => <Icon key={name} name={name} size={52} live={false} />)}</div>,
    },
    {
      id: "fonts", label: "Fonts", note: "2", href: "/fonts", tone: "dark",
      face: <div className="display grid size-full place-items-center pb-5 text-[190px]">Rg</div>,
    },
    {
      id: "motion", label: "Motion", note: String(COMPONENTS.length), href: "/motion", tone: "mid",
      face: (active) => (
        <div className="relative size-full p-9">
          <svg viewBox="0 0 208 208" className="size-full overflow-visible" fill="none" stroke="currentColor">
            <path d="M0 0V208H208" strokeWidth="2" opacity="0.4" />
            <path d="M0 208C30 208 44 14 78 14S112 66 134 66 158 42 208 46" strokeWidth="7" strokeLinecap="round" pathLength="1" strokeDasharray="1" className={active ? "face-draw" : ""} />
          </svg>
        </div>
      ),
    },
    {
      id: "skills", label: "Skills", note: String(SKILLS.length), href: "/skills", tone: "dark",
      face: (
        <div className="grid size-full content-center gap-5 px-9 font-mono text-[19px] leading-6">
          {SKILLS.map((skill) => <p key={skill.slug}><span className="opacity-50">/</span>{skill.slug}</p>)}
        </div>
      ),
    },
  ]
}
