"use client"

import { useState } from "react"
import type { IconPath, IconVariant } from "@larpcons/react"
import { Button } from "@/components/button"
import { CopyButton } from "@/components/copy"
import { Icon } from "@/components/glyph"
import { Segmented } from "@/components/segmented"
import { toSvg, type IconMeta } from "@/lib/icons"
import { agentPrompt, command, reactSnippet } from "@/lib/snippets"
import { saveFile } from "@/lib/zip"

const KINDS = [
  { value: "svg", label: "SVG" },
  { value: "react", label: "React" },
  { value: "command", label: "Command" },
  { value: "prompt", label: "For AI" },
] as const
type Kind = (typeof KINDS)[number]["value"]
let last: Kind = "react"

/** What you are about to copy, then one button to copy it */
export function IconActions({ icon, paths, variant, size, color }: { icon: IconMeta; paths: IconPath[]; variant: IconVariant; size: number; color: string }) {
  const [kind, setKind] = useState<Kind>(last)
  const svg = toSvg(icon.name, paths, variant, size, color)
  const text = { svg, react: reactSnippet([icon], variant, size, color), command: command([icon.name]), prompt: agentPrompt(icon, variant, size, color) }[kind]
  const name = { svg: "SVG", react: "React", command: "command", prompt: "prompt" }[kind]
  return (
    <div className="grid min-w-0 gap-2">
      <Segmented label="What to copy" value={kind} options={KINDS as unknown as { value: Kind; label: string }[]} onChange={(next) => { last = next; setKind(next) }} className="[&>button]:px-1" />
      <pre key={kind} tabIndex={0} aria-label={`${name} to copy`} className="h-[132px] overflow-auto rounded-md border bg-background p-3.5 font-mono text-[12.5px] leading-[1.65] whitespace-pre-wrap [overflow-wrap:anywhere] text-muted-foreground"><code>{text}</code></pre>
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <CopyButton key={`${icon.name}-${kind}`} text={text} kind="solid">Copy {name}</CopyButton>
        <Button kind="quiet" aria-label={`Download ${icon.name}.svg`} title="Download the SVG file" className="px-3" onClick={() => saveFile(new Blob([svg], { type: "image/svg+xml" }), `${icon.name}.svg`)}><Icon name="download" /></Button>
      </div>
    </div>
  )
}
