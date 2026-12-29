import { readFile } from "node:fs/promises"
import { join } from "node:path"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { Code } from "@/components/code"
import { Command } from "@/components/copy"
import { Demo } from "@/components/demos"
import { tint } from "@/lib/collections"
import { COMPONENTS } from "@/lib/components"
import { SITE } from "@/lib/site"
import { Bone } from "@/registry/motion/skeleton-swap"

export const generateStaticParams = () => COMPONENTS.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: PageProps<"/motion/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const item = COMPONENTS.find((c) => c.slug === slug)
  return item ? { title: item.name, description: item.summary } : {}
}

async function source(slug: string): Promise<string> {
  "use cache"
  return readFile(join(process.cwd(), "registry/motion", `${slug}.tsx`), "utf8")
}

export default function MotionItemPage({ params }: PageProps<"/motion/[slug]">) {
  return (
    <div className="wrap pt-6 pb-24">
      <nav aria-label="Breadcrumb" className="text-center"><Link href="/motion" className="inline-flex min-h-11 items-center text-[15px] text-muted-foreground transition-colors hover:text-foreground">All components</Link></nav>
      <Suspense fallback={<div aria-hidden><Bone className="mt-4 h-28 w-2/3" /><Bone className="mt-10 h-[520px] rounded-lg" /></div>}>
        <Content slug={params.then((p) => p.slug)} />
      </Suspense>
    </div>
  )
}

async function Content({ slug: wanted }: { slug: Promise<string> }) {
  const slug = await wanted
  const at = COMPONENTS.findIndex((c) => c.slug === slug)
  const item = COMPONENTS[at]
  if (!item) notFound()
  const next = COMPONENTS[(at + 1) % COMPONENTS.length]!
  const code = await source(slug)
  const names = [...code.matchAll(/^export (?:function|const) (\w+)/gm)].map((m) => m[1])
  return (
    <>
      <h1 className="display display-2 mt-2 text-center">{item.name}</h1>
      <p className="lead mt-4 max-w-[52ch] mx-auto text-center">{item.summary}</p>
      <div style={tint(item.group)} className="mt-10 grid min-h-[520px] place-items-center overflow-clip rounded-[calc(var(--rond)*0.48px)] bg-(--cell) px-2 py-6 sm:px-6 max-[400px]:[zoom:0.94] max-[375px]:[zoom:0.86] max-[340px]:[zoom:0.76] [&>*]:max-w-full"><Demo slug={slug} /></div>

      <div className="mx-auto grid gap-14 max-w-[760px] pt-20">
        <div className="grid content-start gap-12">
          <section aria-labelledby="why">
            <h2 id="why" className="display display-3 text-center">Why it moves this way</h2>
            <p className="mt-4 max-w-[54ch] text-muted-foreground mx-auto text-center">{item.why}</p>
          </section>
          <section aria-labelledby="props">
            <h2 id="props" className="display display-3 text-center">Props</h2>
            <dl className="mt-4 border-t">
              {item.props.map(([name, type, note]) => (
                <div key={name} className="border-b py-3">
                  <dt className="flex flex-wrap items-baseline gap-x-3 font-mono text-[13.5px]"><span className="font-semibold">{name}</span><span className="text-muted-foreground">{type}</span></dt>
                  <dd className="mt-0.5 text-[15px] text-muted-foreground">{note}</dd>
                </div>
              ))}
            </dl>
          </section>
          {item.keys.length ? (
            <section aria-labelledby="keys">
              <h2 id="keys" className="display display-3 text-center">Keyboard</h2>
              <dl className="mt-4 border-t text-[15px]">
                {item.keys.map(([keys, action]) => <div key={keys} className="grid grid-cols-2 gap-4 border-b py-3"><dt className="font-semibold">{keys}</dt><dd className="text-muted-foreground">{action}</dd></div>)}
              </dl>
            </section>
          ) : null}
        </div>
        <div className="grid min-w-0 content-start gap-4">
          <h2 className="display display-3 text-center">Code</h2>
          <Command text={`npx shadcn@latest add ${SITE.url}/r/${slug}.json`} />
          <Code title="Use it" code={`import { ${names.join(", ")} } from "@/components/motion/${slug}"\n\n${item.use}`} />
          <Code title={`${slug}.tsx`} code={code} tall />
          {item.needs.length ? <p className="text-[15px] text-muted-foreground">Needs {item.needs.join(" and ")}. The command installs {item.needs.length > 1 ? "them" : "it"} for you.</p> : <p className="text-[15px] text-muted-foreground">Needs nothing besides React.</p>}
        </div>
      </div>

      <Link href={`/motion/${next.slug}`} className="group mt-20 flex flex-col border-t items-center gap-2 pt-10">
        <span className="text-[15px] text-muted-foreground">Next</span>
        <span className="display display-2 transition-[translate] duration-300 ease-out group-hover:-translate-y-1">{next.name}</span>
      </Link>
    </>
  )
}
