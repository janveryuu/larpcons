import { COMPONENTS } from "@/lib/components"
import { ICONS } from "@/lib/icons"
import { SITE } from "@/lib/site"
import { SKILLS } from "@/lib/skills"

/** Everything a coding agent needs, in one plain file. */
export function GET() {
  const text = `# ${SITE.name}

> ${SITE.description}

## Icons

Package: npm install ${SITE.package}
Use: import { BellIcon } from "${SITE.package}"; <BellIcon size={20} />
One icon as a file you own: npx shadcn@latest add ${SITE.url}/r/<name>.json
No motion, works in server components: import { BellIcon } from "${SITE.package}/static"

Props: size (default 24), variant ("solid" default, "glass", "cut", "line"), motion ("hover" default, "mount", "none"), title, and any svg attribute.
Colour comes from the text colour. Icons play once when they, or the button or link around them, are hovered or focused.

${ICONS.map((i) => `- ${i.name} (${i.component}): ${i.tags.join(", ")}`).join("\n")}

## Motion components

Install: npx shadcn@latest add ${SITE.url}/r/<slug>.json

${COMPONENTS.map((c) => `- ${c.slug}: ${c.summary} Needs: ${c.needs.join(", ") || "nothing else"}. ${SITE.url}/motion/${c.slug}`).join("\n")}

## Skills

Install: npx skills add ${SITE.repo} --skill <slug>

${SKILLS.map((s) => `- ${s.slug}: ${s.job}`).join("\n")}

## Fonts

${SITE.name} Display (weight 300 to 800) and ${SITE.name} Text (weight 100 to 900). Both have a ROND axis from 0 to 100. Files and CSS: ${SITE.url}/fonts
`
  return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } })
}
