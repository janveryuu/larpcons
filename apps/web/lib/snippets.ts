import type { IconVariant } from "@larpcons/react"
import type { IconMeta } from "@/lib/icons"
import { SITE } from "@/lib/site"

const props = (variant: IconVariant, size: number, color = ""): string =>
  `${size === 24 ? "" : ` size={${size}}`}${variant === "solid" ? "" : ` variant="${variant}"`}${color ? ` color="${color}"` : ""}`

export const reactSnippet = (icons: IconMeta[], variant: IconVariant, size = 24, color = ""): string =>
  `import { ${icons.map((i) => i.component).join(", ")} } from "${SITE.package}"\n\n${icons.map((i) => `<${i.component}${props(variant, size, color)} />`).join("\n")}`

export const command = (names: string[]): string => `npx shadcn@latest add ${names.map((n) => `${SITE.url}/r/${n}.json`).join(" ")}`

export const agentPrompt = (icon: IconMeta, variant: IconVariant, size = 24, color = ""): string =>
  `Add the "${icon.name}" icon from ${SITE.name} to this project.

1. Run: ${command([icon.name])}
2. Import it: import { ${icon.component} } from "@/components/icons/${icon.name}"
3. Use it: <${icon.component}${props(variant, size, color)} />

It takes the text colour around it, so set colour with a text class, not a fill. It plays once when the icon, or the button or link around it, is hovered or focused. Pass motion="none" to keep it still. If the icon has no text next to it, give the button an aria-label.`
