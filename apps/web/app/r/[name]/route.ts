import registry from "@/lib/generated/registry.json"
import { SITE } from "@/lib/site"

type Item = { name: string; title: string; description: string; type: string }
const items = registry as unknown as Record<string, Item>

export const generateStaticParams = () => [...Object.keys(items), "registry"].map((name) => ({ name: `${name}.json` }))

/** Items for the shadcn command. `registry.json` lists them all. */
export async function GET(_: Request, { params }: RouteContext<"/r/[name]">) {
  const name = (await params).name.replace(/\.json$/, "")
  if (name === "registry") {
    return Response.json({
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name: SITE.slug,
      homepage: SITE.url,
      items: Object.values(items).map(({ name, type, title, description }) => ({ name, type, title, description })),
    })
  }
  const item = Object.hasOwn(items, name) ? items[name] : undefined
  if (!item) return Response.json({ error: `There is no item called ${name}. See ${SITE.url}/r/registry.json for the list.` }, { status: 404 })
  const body = JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry-item.json", ...item }).replaceAll("{URL}", SITE.url)
  return new Response(body, { headers: { "content-type": "application/json; charset=utf-8" } })
}
