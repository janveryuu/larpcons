import type { Metadata } from "next"
import { Explorer } from "@/components/icons/explorer"
import { ICONS } from "@/lib/icons"

export const metadata: Metadata = {
  title: "Icons",
  description: `${ICONS.length} animated icons in three styles. Search, preview and copy as SVG or React.`,
}

export default function IconsPage() {
  return (
    <>
      <h1 className="sr-only">Icons</h1>
      <Explorer />
    </>
  )
}
