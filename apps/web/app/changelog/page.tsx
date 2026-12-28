import type { Metadata } from "next"
import { PageHead } from "@/components/page-head"
import { COMPONENTS } from "@/lib/components"
import { ICONS } from "@/lib/icons"

export const metadata: Metadata = { title: "Changelog", description: "What changed in each version." }

const ENTRIES = [
  {
    version: "0.1.0", date: "28 December 2026", title: "First version",
    points: [
      `${ICONS.length} icons in Duo, Cut and Line, each drawn sharp, soft and round`,
      "A headline typeface drawn from zero, with weight and roundness axes",
      "A text typeface adapted from Allo, with weight, roundness and optical size axes",
      `${COMPONENTS.length} motion components for React`,
      "Three agent skills: Draw, Motion and Review",
    ],
  },
]

export default function ChangelogPage() {
  return (
    <>
      <PageHead title="Changelog">What changed, newest first.</PageHead>
      {ENTRIES.map((entry) => (
        <article key={entry.version} className="border-t">
          <div className="wrap grid gap-6 py-14 md:grid-cols-[1fr_1.6fr] md:gap-20 mid:max-w-[calc(760px+2*clamp(16px,3.4vw,48px))] mid:text-center mid:md:grid-cols-1 mid:md:gap-10">
            <div><h2 className="display display-2">{entry.version}</h2><p className="mt-2 text-muted-foreground">{entry.date}</p></div>
            <div><h3 className="display display-3">{entry.title}</h3><ul className="mt-5 border-t">{entry.points.map((p) => <li key={p} className="border-b py-3">{p}</li>)}</ul></div>
          </div>
        </article>
      ))}
    </>
  )
}
