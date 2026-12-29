/** Draws the picture shown when a page is shared: app/opengraph-image.png. Needs Microsoft Edge. */
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { chromium } from "playwright-core"
import { SITE } from "../lib/site.ts"

const web = join(import.meta.dirname, "..")
const font = readFileSync(join(web, "fonts/LarpconsDisplay-Variable.woff2")).toString("base64")
const icons = JSON.parse(readFileSync(join(web, "lib/generated/soft-solid.json"), "utf8"))
const row = ["bell", "folder", "camera", "calendar", "chat", "lock", "music", "gift"]
  .map((n) => `<div><svg viewBox="0 0 24 24" width="76" height="76">${icons[n].map((p) => `<path fill="#f5f5f5" opacity="${[1, 0.5, 0.28][p[1] ?? 0]}" d="${p[0]}"/>`).join("")}</svg></div>`).join("")
const html = `<!doctype html><style>
@font-face{font-family:D;src:url(data:font/woff2;base64,${font});font-weight:300 800}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;background:#0b0b0b;color:#f5f5f5;font-family:D;font-variation-settings:"ROND" 60;display:flex;flex-direction:column}
h1{font-size:104px;font-weight:550;letter-spacing:-.032em;line-height:1;padding:64px 60px 0}
p{font-size:36px;padding:0 60px;margin-top:auto;margin-bottom:40px}
section{display:grid;grid-template-columns:repeat(8,1fr);border-top:1px solid #2b2b2b}div{height:150px;display:grid;place-items:center;border-right:1px solid #2b2b2b}
</style><h1>Icons, fonts and motion<br>that share one shape</h1><p>${SITE.name.toLowerCase()}</p><section>${row}</section>`
const browser = await chromium.launch({ channel: "msedge" })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(html)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: join(web, "app/opengraph-image.png") })
writeFileSync(join(web, "app/opengraph-image.alt.txt"), `${SITE.name}: icons, fonts and motion that share one shape`)
await browser.close()
