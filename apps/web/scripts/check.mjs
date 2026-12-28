/** Uses the site like a visitor and reports what breaks. node scripts/check.mjs [part] ; env BASE */
import { inflateRawSync } from "node:zlib"
import { readFileSync } from "node:fs"
import { chromium } from "playwright-core"

const base = process.env.BASE ?? "http://localhost:3000"
const wanted = process.argv[2]
const browser = await chromium.launch({ channel: "msedge" })
let failed = 0
const is = (name, ok, got = "") => {
  if (!ok) failed++
  console.log(`${ok ? " ok  " : "FAIL "} ${name}${ok || got === "" ? "" : `: ${JSON.stringify(got)}`}`)
}
/** A page answers the keyboard once React has taken over its buttons. */
const live = (page) => page.waitForFunction(() => { const el = document.querySelector("main button") ?? document.querySelector("header button"); return el && Object.keys(el).some((k) => k.startsWith("__reactProps")) })
async function part(name, options, run) {
  if (wanted && wanted !== name) return
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["clipboard-read", "clipboard-write"], acceptDownloads: true, ...options })
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  const problems = []
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && !/Reduced Motion/.test(m.text()) && problems.push(m.text().slice(0, 300)))
  page.on("pageerror", (e) => problems.push(String(e).slice(0, 300)))
  const open = async (path) => { await page.goto(base + path, { waitUntil: "load", timeout: 30000 }); await live(page); await page.waitForTimeout(300) }
  try { await run(page, open) } catch (e) { is(`${name} finished`, false, String(e).split("\n").slice(0, 3).join(" ")) }
  is(`${name}: no console errors`, problems.length === 0, problems)
  await context.close()
}
const rond = (page) => page.evaluate(() => Number(getComputedStyle(document.documentElement).getPropertyValue("--rond")))
const theme = (page) => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)
const clip = (page) => page.evaluate(() => navigator.clipboard.readText())
const moving = (page, selector) => page.evaluate((s) => [...document.querySelectorAll(s)].reduce((n, el) => n + el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length, 0), selector)

await part("home", {}, async (page, open) => {
  await open("/")
  const out = page.locator("output[for=roundness]")
  await page.waitForTimeout(700)
  const seen = new Set()
  for (let i = 0; i < 14; i++) { seen.add(await out.innerText()); await page.waitForTimeout(170) }
  is("hero demonstrates the slider", seen.size > 5, [...seen])
  await page.waitForTimeout(900)
  is("hero returns to 60", (await out.innerText()) === "60", await out.innerText())
  await page.locator("#roundness").focus()
  await page.keyboard.press("End")
  is("End key sets roundness to 100", (await rond(page)) === 100, await rond(page))
  await page.waitForTimeout(350)
  await page.reload(); await page.waitForTimeout(400)
  is("roundness survives a reload", (await rond(page)) === 100, await rond(page))
  const cell = page.locator("section[aria-labelledby=wall] li").nth(30)
  await cell.scrollIntoViewIfNeeded(); await page.mouse.move(0, 0); await cell.hover()
  let most = 0
  for (let i = 0; i < 20; i++) { most = Math.max(most, await moving(page, "section[aria-labelledby=wall] ul")); await page.waitForTimeout(20) }
  is("pointing at a wall icon sends a wave", most > 1, most)
  await page.getByPlaceholder(/Try/).fill("trash"); await page.waitForTimeout(300)
  is("wall search narrows the set", (await page.locator("section[aria-labelledby=wall] li").count()) < 6)
  await page.getByPlaceholder(/Try/).fill("zzzz"); await page.waitForTimeout(200)
  is("wall search explains no results", await page.getByText("No icon for “zzzz” yet").isVisible())
})

await part("theme", { colorScheme: "dark" }, async (page, open) => {
  await open("/docs")
  const dark = await theme(page)
  is("follows a dark system", dark !== "rgb(250, 250, 250)", dark)
  const button = page.getByRole("button", { name: /Change theme/ })
  await button.click()
  is("one click gives light", (await theme(page)) === "rgb(250, 250, 250)", await theme(page))
  await page.waitForTimeout(300); await page.reload(); await page.waitForTimeout(300)
  is("theme survives a reload", (await theme(page)) === "rgb(250, 250, 250)", await theme(page))
  await button.click(); is("second click gives dark", (await theme(page)) === dark)
  await page.waitForTimeout(900)
  await button.click(); await page.waitForTimeout(150)
  await button.click(); await page.waitForTimeout(1000)
  is("two fast presses leave nothing behind", (await page.evaluate(() => document.documentElement.dataset.shift ?? "")) === "")
  await page.locator("summary").first().click()
  is("questions open", await page.locator("details").first().evaluate((d) => d.open))
  await page.keyboard.press("Home"); await page.reload(); await page.keyboard.press("Tab")
  is("first Tab reaches the skip link", (await page.evaluate(() => document.activeElement?.textContent)) === "Skip to content")
})

await part("reveal", { colorScheme: "light" }, async (page, open) => {
  await open("/changelog")
  const cut = () => page.evaluate(() => { const a = document.getAnimations().find((x) => x.effect?.pseudoElement === "::view-transition-new(root)" && x.playState === "running"); return a ? getComputedStyle(document.documentElement, "::view-transition-new(root)").clipPath : "" })
  await page.getByRole("button", { name: /Change theme/ }).click()
  let edge = ""
  for (let i = 0; i < 25 && !edge; i++) { edge = await cut(); await page.waitForTimeout(20) }
  is("dark theme opens from the button", edge.startsWith("inset("), edge)
  await page.waitForTimeout(900)
  is("page ends dark", (await theme(page)) === "rgb(11, 11, 11)", await theme(page))
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.getByRole("button", { name: /Change theme/ }).click(); await page.waitForTimeout(80)
  is("no reveal with less motion", (await cut()) === "" && (await theme(page)) === "rgb(250, 250, 250)")
  for (const path of ["/", "/icons", "/type", "/motion", "/skills", "/docs", "/license"]) {
    await open(path)
    const off = await page.evaluate(() => {
      const middle = document.body.getBoundingClientRect().width / 2 // the page without its scrollbar
      return [...document.querySelectorAll("main .display-1, main .display-2, main .display-1 + p, header nav")].filter((el) => el.offsetParent).map((el) => {
        const r = document.createRange(); r.selectNodeContents(el); const b = r.getBoundingClientRect()
        return [el.textContent.slice(0, 24), Math.round(b.left + b.width / 2 - middle)]
      }).filter(([, d]) => Math.abs(d) > 3)
    })
    is(`${path} is centred`, off.length === 0, off)
  }
})

await part("icons", {}, async (page, open) => {
  await open("/icons")
  await page.keyboard.press("/")
  is("slash focuses search", (await page.evaluate(() => document.activeElement?.type)) === "search")
  await page.keyboard.type("money"); await page.waitForTimeout(400)
  const grid = page.locator("main ul button[aria-pressed]")
  const n = await grid.count()
  is("search finds by meaning", n > 0 && n < 12, n)
  is("search is in the address", page.url().includes("q=money"), page.url())
  await page.keyboard.press("Escape"); await page.waitForTimeout(300)
  is("Escape clears search", (await grid.count()) === 125, await grid.count())
  await page.getByRole("radio", { name: "Line" }).first().click(); await page.waitForTimeout(400)
  await page.getByRole("button", { name: "rocket", exact: true }).click(); await page.waitForTimeout(200)
  const side = page.getByRole("dialog")
  await page.waitForTimeout(500)
  is("picking an icon shows it", (await side.getByRole("heading").first().innerText()).toLowerCase() === "rocket")
  await side.getByRole("button", { name: "Copy SVG" }).click(); await page.waitForTimeout(150)
  const svg = await clip(page)
  is("copies a valid SVG", svg.startsWith("<svg") && svg.includes("currentColor") && !svg.includes("opacity"), svg.slice(0, 120))
  is("copy button confirms", /Copied/.test(await side.innerText()))
  await side.getByRole("button", { name: "React" }).click(); await page.waitForTimeout(100)
  is("copies React", (await clip(page)).includes("RocketIcon") && (await clip(page)).includes('variant="line"'), await clip(page))
  await page.keyboard.press("Escape"); await page.waitForTimeout(600)
  const cell = page.getByRole("button", { name: "bell", exact: true })
  await cell.hover(); await page.waitForTimeout(120)
  is("hover plays the icon", (await moving(page, "main ul")) > 0)
  await page.getByRole("button", { name: "Select several" }).click()
  for (const name of ["bell", "folder", "heart"]) await page.getByRole("button", { name, exact: true }).click()
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download ZIP" }).click()])
  const zip = readFileSync(await file.path())
  const names = []
  for (let at = 0; zip.readUInt32LE(at) === 0x04034b50; ) {
    const size = zip.readUInt32LE(at + 18), nl = zip.readUInt16LE(at + 26), el = zip.readUInt16LE(at + 28)
    const body = zip.subarray(at + 30 + nl + el, at + 30 + nl + el + size)
    const text = (zip.readUInt16LE(at + 8) ? inflateRawSync(body) : body).toString()
    names.push(`${zip.subarray(at + 30, at + 30 + nl)}:${text.startsWith("<svg")}`)
    at += 30 + nl + el + size
  }
  is("ZIP holds the three icons", names.sort().join() === "bell.svg:true,folder.svg:true,heart.svg:true", names)
})

await part("phone", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, async (page, open) => {
  await open("/icons")
  await page.getByRole("button", { name: "bell", exact: true }).tap(); await page.waitForTimeout(700)
  const sheet = page.getByRole("dialog")
  is("tapping an icon opens the sheet", await sheet.isVisible())
  const box = await sheet.boundingBox()
  is("sheet fits the screen", box && box.y >= 0 && box.x >= 0 && box.width <= 391, box)
  await page.keyboard.press("Escape"); await page.waitForTimeout(600)
  is("Escape closes the sheet", (await sheet.count()) === 0)
  await page.getByRole("button", { name: "Open menu" }).tap(); await page.waitForTimeout(350)
  await page.getByRole("dialog").getByRole("link", { name: "Motion" }).tap()
  await page.waitForURL("**/motion"); await page.waitForTimeout(500)
  is("menu goes to the page and closes", (await page.getByRole("dialog").count()) === 0)
})

await part("motion", {}, async (page, open) => {
  await open("/motion/hold-button")
  const hold = page.getByRole("button", { name: /Hold to delete/ }).first()
  const at = await hold.boundingBox()
  await page.mouse.move(at.x + 40, at.y + 20)
  await page.mouse.down(); await page.waitForTimeout(250); await page.mouse.up(); await page.waitForTimeout(300)
  is("a short press does nothing", await page.getByText("3 files left").isVisible())
  await page.mouse.down(); await page.waitForTimeout(1900); await page.mouse.up()
  is("holding confirms", await page.getByText("2 files left").isVisible())
  await open("/motion/morph-tabs")
  await page.getByRole("tab", { name: "Preview" }).focus()
  await page.keyboard.press("ArrowRight"); await page.keyboard.press("Enter"); await page.waitForTimeout(400)
  is("arrow keys move between tabs", (await page.getByRole("tab", { name: "Code" }).getAttribute("aria-selected")) === "true")
  await open("/motion/number-roll")
  await page.getByRole("button", { name: "Add 1,275" }).click(); await page.waitForTimeout(900)
  is("number is readable to screen readers", /2,273/.test(await page.locator("main").first().evaluate((m) => m.innerHTML)))
  await open("/motion/toast-stack")
  for (let i = 0; i < 3; i++) { await page.getByRole("button", { name: "Show a message" }).click(); await page.waitForTimeout(150) }
  await page.waitForTimeout(400)
  is("messages stack", await page.getByText("Invite sent").first().isVisible())
})

await part("motion2", {}, async (page, open) => {
  await open("/motion/command-menu")
  await page.keyboard.press("Control+k"); await page.waitForTimeout(400)
  is("Ctrl K opens the menu", await page.getByRole("dialog").isVisible())
  await page.keyboard.type("remove"); await page.waitForTimeout(200); await page.keyboard.press("Enter"); await page.waitForTimeout(400)
  is("typing and Enter picks an action", await page.getByText("You chose “Move to trash”").isVisible())
  await open("/motion/expanding-cards")
  await page.getByRole("button", { name: /Soft/ }).first().click(); await page.waitForTimeout(700)
  is("card expands", await page.getByText("Corners are clearly rounded").isVisible())
  await page.keyboard.press("Escape"); await page.waitForTimeout(700)
  is("Escape closes the card", !(await page.getByText("Corners are clearly rounded").isVisible()))
  await open("/motion/sheet")
  const button = page.getByRole("button", { name: "Open the sheet" }).first()
  await button.click(); await page.waitForTimeout(700)
  const box = await page.getByRole("dialog").boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + 14); await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2, box.y + 120, { steps: 5 }); await page.mouse.move(box.x + box.width / 2, box.y + 320, { steps: 5 }); await page.mouse.up()
  await page.waitForTimeout(800)
  is("dragging down closes the sheet", (await page.getByRole("dialog").count()) === 0)
  is("focus returns to the button", (await page.evaluate(() => document.activeElement?.textContent)) === "Open the sheet", await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 120)))
  await open("/motion/detent-range")
  await page.getByRole("slider", { name: "Zoom" }).focus(); await page.keyboard.press("End"); await page.waitForTimeout(200)
  is("range works from the keyboard", await page.locator("main").getByText("200%").first().isVisible())
})

await part("still", { reducedMotion: "reduce" }, async (page, open) => {
  await open("/")
  await page.waitForTimeout(1200)
  is("hero stays still with less motion", (await page.locator("output[for=roundness]").innerText()) === "60")
  await page.locator("section[aria-labelledby=wall] li").nth(20).hover(); await page.waitForTimeout(150)
  is("icons stay still with less motion", (await moving(page, "section[aria-labelledby=wall] ul")) === 0)
  await open("/motion/line-reveal")
  is("text shows at once", await page.getByText("Good motion explains", { exact: false }).first().isVisible())
})

await browser.close()
console.log(failed ? `\n${failed} failed` : "\nAll passed")
process.exit(failed ? 1 : 0)
