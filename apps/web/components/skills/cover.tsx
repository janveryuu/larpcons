import { Icon } from "@/components/glyph"
import type { Skill } from "@/lib/skills"
import css from "./book.module.css"

const ease = (t: number): number => 1 - (1 - t) ** 3.2
const SIZE: Record<Skill["slug"], number> = { "larpcons-draw": 34, "larpcons-motion": 24, "larpcons-review": 20 }
/** What is stamped on each cover: the drawing grid, an ease-out measured in equal steps of time, and rings around an eye. */
const ART: Record<Skill["slug"], React.ReactNode> = {
  "larpcons-draw": (
    <>
      <path d={Array.from({ length: 13 }, (_, i) => `M${9 + i * 4.5} 34v54M9 ${34 + i * 4.5}h54`).join("")} strokeWidth="0.18" opacity="0.5" />
      <path d="M9 34L63 88M63 34L9 88" strokeWidth="0.18" opacity="0.5" />
      <circle cx="36" cy="61" r="24" strokeWidth="0.3" /><rect x="15.5" y="40.5" width="41" height="41" rx="6" strokeWidth="0.3" />
    </>
  ),
  "larpcons-motion": (
    <>
      <path d="M9 34V88H63" strokeWidth="0.3" />
      {Array.from({ length: 15 }, (_, i) => i / 14).map((t) => <circle key={t} cx={9 + t * 54} cy={88 - ease(t) * 50} r="1.5" strokeWidth="0.3" fill={t === 1 ? "currentColor" : "none"} />)}
      {Array.from({ length: 15 }, (_, i) => i / 14).map((t) => <path key={t} d={`M9 ${88 - ease(t) * 50}h${t * 54 - 1.5}`} strokeWidth="0.18" opacity="0.5" />)}
    </>
  ),
  "larpcons-review": <>{Array.from({ length: 10 }, (_, i) => <circle key={i} cx="36" cy="61" r={9 + i * 5.6} strokeWidth={0.42 - i * 0.03} opacity={1 - i * 0.075} />)}</>,
}

export function Cover({ skill }: { skill: Skill }) {
  return (
    <div className={`${css.face} ${css.cloth} ${css.cover}`}>
      <svg viewBox="0 0 72 100" className="absolute inset-0 size-full" fill="none" stroke="currentColor">{ART[skill.slug]}</svg>
      <span className="display absolute leading-none" style={{ left: "calc(var(--u) * 9)", top: "calc(var(--u) * 8)", fontSize: "calc(var(--u) * 14)" }}>{skill.name}</span>
      <span className="absolute" style={skill.slug === "larpcons-motion" ? { right: "calc(var(--u) * 9)", bottom: "calc(var(--u) * 15)" } : { left: "calc(var(--u) * 36)", top: "calc(var(--u) * 61)", translate: "-50% -50%" }}>
        <span className="block" style={{ width: `calc(var(--u) * ${SIZE[skill.slug]})` }}><Icon name={skill.icon} size="100%" live={false} /></span>
      </span>
    </div>
  )
}

export function Spine({ skill }: { skill: Skill }) {
  return <div className={`${css.spine} ${css.cloth}`}><span className={`display ${css.spineText}`}>{skill.name}</span></div>
}

export const dress = (skill: Skill, u: string): React.CSSProperties => ({ "--u": u, "--cloth": skill.cloth, "--foil": skill.foil, "--edge": skill.edge }) as React.CSSProperties
