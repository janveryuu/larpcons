/** Screenshots and console errors. node scripts/shoot.mjs <out> <path> [width] [light|dark] [full] [round] */
import { chromium } from "playwright-core"
const [out, path = "/", width = "1440", theme = "light", full = "", round = ""] = process.argv.slice(2)
const base = process.env.BASE ?? "http://localhost:3000"
const browser = await chromium.launch({ channel: "msedge" })
const page = await browser.newPage({ viewport: { width: +width, height: +width < 600 ? 844 : 900 }, colorScheme: theme, reducedMotion: process.env.MOTION ? "no-preference" : "reduce" })
const problems = []
page.on("console", (m) => ["error", "warning"].includes(m.type()) && problems.push(m.text().slice(0, 400)))
page.on("pageerror", (e) => problems.push(String(e).slice(0, 400)))
page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`))
await page.addInitScript(([r, align]) => localStorage.setItem("look", JSON.stringify({ ...(r ? { round: +r } : {}), align })), [round, process.env.ALIGN ?? "center"])
await page.goto(base + path, { waitUntil: "load" })
await page.waitForTimeout(1200)
const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
if (wide > 0) problems.push(`Page is ${wide}px too wide`)
await page.screenshot({ path: out, fullPage: full === "full" })
console.log(path, width, theme, problems.length ? problems : "no problems")
await browser.close()
