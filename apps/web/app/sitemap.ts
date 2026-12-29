import type { MetadataRoute } from "next"
import { COMPONENTS } from "@/lib/components"
import { ICONS } from "@/lib/icons"
import { SITE } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/icons", "/fonts", "/motion", "/skills", "/docs", "/changelog", "/license"]
  return [...pages, ...COMPONENTS.map((c) => `/motion/${c.slug}`), ...ICONS.map((i) => `/icons/${i.name}`)].map((path) => ({ url: SITE.url + path }))
}
