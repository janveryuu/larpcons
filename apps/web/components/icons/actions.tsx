"use client"

import type { IconPath, IconVariant } from "@larpcons/react"
import { Button } from "@/components/button"
import { CopyButton } from "@/components/copy"
import { Icon } from "@/components/glyph"
import { toSvg, type IconMeta } from "@/lib/icons"
import { agentPrompt, command, reactSnippet } from "@/lib/snippets"
import { saveFile } from "@/lib/zip"

export function IconActions({ icon, paths, variant, size }: { icon: IconMeta; paths: IconPath[]; variant: IconVariant; size: number }) {
  const svg = toSvg(paths, variant, size)
  return (
    <div className="grid grid-cols-2 gap-2">
      <CopyButton key={`${icon.name}-svg`} text={svg} kind="solid" className="col-span-2">Copy SVG</CopyButton>
      <CopyButton key={`${icon.name}-react`} text={reactSnippet([icon], variant, size)}>React</CopyButton>
      <CopyButton key={`${icon.name}-cli`} text={command([icon.name])}>Command</CopyButton>
      <CopyButton key={`${icon.name}-ai`} text={agentPrompt(icon, variant, size)}>For AI</CopyButton>
      <Button kind="quiet" onClick={() => saveFile(new Blob([svg], { type: "image/svg+xml" }), `${icon.name}.svg`)}><Icon name="download" size={18} />Download</Button>
    </div>
  )
}
