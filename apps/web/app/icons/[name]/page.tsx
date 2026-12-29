import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import type { IconPath, IconVariant } from "@larpcons/react"
import { Code } from "@/components/code"
import { Glyph } from "@/components/glyph"
import { IconDetail } from "@/components/icons/detail"
import round from "@/lib/generated/round.json"
import sharp from "@/lib/generated/sharp.json"
import soft from "@/lib/generated/soft.json"
import { ICONS, STYLES } from "@/lib/icons"
import type { Step } from "@/lib/look"
import { Bone } from "@/registry/motion/skeleton-swap"
import { command, reactSnippet } from "@/lib/snippets"

type Drawings = Record<string, Record<IconVariant, IconPath[]>>
const SETS = { sharp, soft, round } as unknown as Record<Step, Drawings>
const STEPS: { value: Step; label: string }[] = [{ value: "sharp", label: "Sharp" }, { value: "soft", label: "Soft" }, { value: "round", label: "Round" }]

export const generateStaticParams = () => ICONS.map(({ name }) => ({ name }))

export async function generateMetadata({ params }: PageProps<"/icons/[name]">): Promise<Metadata> {
  const { name } = await params
  const icon = ICONS.find((i) => i.name === name)
  if (!icon) return {}
  return { title: `${name.replace(/-/g, " ")} icon`, description: `Animated ${name.replace(/-/g, " ")} icon in four styles. Also found as ${icon.tags.join(", ")}. Copy it as SVG or React.` }
}

export default function IconPage({ params }: PageProps<"/icons/[name]">) {
  return (
    <div className="wrap pt-6 pb-24">
      <nav aria-label="Breadcrumb"><Link href="/icons" className="inline-flex min-h-11 items-center text-[15px] text-muted-foreground transition-colors hover:text-foreground">All icons</Link></nav>
      <Suspense fallback={<Waiting />}>
        <Content name={params.then((p) => p.name)} />
      </Suspense>
    </div>
  )
}

function Waiting() {
  return (
    <div aria-hidden className="mt-2 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10">
      <Bone className="aspect-[1.3] rounded-xl lg:aspect-auto lg:min-h-[640px]" />
      <div className="flex flex-col gap-7"><Bone className="h-24 w-3/5" /><Bone className="h-24" /><Bone className="h-28" /><Bone className="h-36" /></div>
    </div>
  )
}

async function Content({ name: slug }: { name: Promise<string> }) {
  const name = await slug
  const at = ICONS.findIndex((i) => i.name === name)
  const icon = ICONS[at]
  if (!icon) notFound()
  const near = ICONS.filter((i) => i.group === icon.group && i.name !== name).slice(0, 12)
  const drawings = Object.fromEntries(STEPS.map((s) => [s.value, SETS[s.value][name]!])) as Record<Step, Record<IconVariant, IconPath[]>>

  return (
    <>
      <IconDetail icon={icon} drawings={drawings} />

      <section aria-labelledby="versions" className="pt-[clamp(56px,7vw,104px)]">
        <h2 id="versions" className="display display-3 text-center">Every version</h2>
        <table className="mt-6 w-full table-fixed border-collapse mx-auto max-w-[1000px]">
          <thead>
            <tr><th className="w-[18%] sm:w-[12%]"><span className="sr-only">Style</span></th>{STEPS.map((s) => <th key={s.value} scope="col" className="pb-3 text-[15px] font-normal text-muted-foreground text-center">{s.label}</th>)}<td className="w-[18%] sm:w-[12%]" /></tr>
          </thead>
          <tbody>
            {STYLES.map((style) => (
              <tr key={style.value} className="border-t">
                <th scope="row" className="py-3 text-left align-middle text-[15px] font-normal text-muted-foreground">{style.label}</th>
                {STEPS.map((s) => <td key={s.value} data-icon-trigger className="py-[clamp(20px,3vw,44px)]"><Glyph paths={SETS[s.value][name]![style.value]} variant={style.value} size="clamp(44px,7vw,96px)" live className="mx-auto" /></td>)}
                <td />
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="add" className="grid gap-6 pt-[clamp(56px,7vw,104px)] lg:grid-cols-[1fr_1fr]">
        <h2 id="add" className="display display-3 lg:col-span-2 text-center">Add it to your project</h2>
        <Code title="Package" code={reactSnippet([icon], "solid", 24)} />
        <Code title="Copy the file into your project" code={`${command([name])}\n\nimport { ${icon.component} } from "@/components/icons/${name}"`} />
      </section>

      <section aria-labelledby="near" className="pt-[clamp(56px,7vw,104px)]">
        <h2 id="near" className="display display-3 text-center">More from {icon.group}</h2>
        <ul className="mt-6 flex gap-1 flex-wrap justify-center">
          {near.map((i) => (
            <li key={i.name}>
              <Link href={`/icons/${i.name}`} prefetch={false} className="flex h-[116px] flex-col items-center justify-center gap-3.5 rounded-lg transition-colors hover:bg-accent w-[104px]">
                <Glyph paths={SETS.soft[i.name]!.solid} size={32} live />
                <span className="text-[13px] text-muted-foreground">{i.name.replace(/-/g, " ")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
