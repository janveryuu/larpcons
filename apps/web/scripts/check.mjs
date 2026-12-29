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
/** A page answers the keyboard once React has taken over all its buttons. Demos arrive in their own files, so the last one counts, and one still streaming in has no buttons to count yet. */
const live = (page) => page.waitForFunction(() => { if (document.querySelector("main template[id^='B:'], [hidden][id^='S:']")) return false; const all = [...document.querySelectorAll("main button")]; if (!all.length) all.push(document.querySelector("header button")); return all.every((el) => el && Object.keys(el).some((k) => k.startsWith("__reactProps"))) })
async function part(name, options, run) {
  if (wanted && wanted !== name) return
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["clipboard-read", "clipboard-write"], acceptDownloads: true, ...options })
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  const problems = []
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && !/Reduced Motion/.test(m.text()) && problems.push(m.text().slice(0, 300)))
  page.on("pageerror", (e) => problems.push(String(e).slice(0, 300)))
  const open = async (path) => { await page.goto(base + path, { waitUntil: "load", timeout: 30000 }); await live(page); await page.waitForTimeout(300) }
  try { await run(page, open) } catch (e) { is(`${name} finished`, false, String(e).split("\n").slice(0, 12).join(" ")) }
  is(`${name}: no console errors`, problems.length === 0, problems)
  await context.close()
}
const rond = (page) => page.evaluate(() => Number(getComputedStyle(document.documentElement).getPropertyValue("--rond")))
const theme = (page) => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)
const clip = (page) => page.evaluate(() => navigator.clipboard.readText())
const moving = (page, selector) => page.evaluate((s) => [...document.querySelectorAll(s)].reduce((n, el) => n + el.getAnimations({ subtree: true }).filter((a) => a.playState === "running" && !/color|fill|stroke/.test(a.transitionProperty ?? "")).length, 0), selector)

/** Scrolls like a wheel does, so scroll animations see every step. */
const glide = async (page, to, steps = 12) => { const from = await page.evaluate(() => scrollY); for (let i = 1; i <= steps; i++) { await page.evaluate((y) => scrollTo(0, y), from + ((to - from) * i) / steps); await page.waitForTimeout(30) } await page.waitForTimeout(200) }

/** Waits until something is true, so slow machines do not fail. */
const soon = async (page, test, ms = 5000) => {
  for (const end = Date.now() + ms; Date.now() < end; ) { if (await test().catch(() => false)) return true; await page.waitForTimeout(60) }
  return false
}
await part("machine", {}, async (page, open) => {
  await open("/")
  const screen = (name) => page.getByRole("link", { name: new RegExp(`^Open ${name}`) })
  const shown = async (name) => { try { await screen(name).waitFor({ timeout: 5000 }); return true } catch { return false } }
  is("the console loads a cartridge by itself", await shown("Cards"))
  await page.getByRole("button", { name: /^Lists,/ }).click()
  is("a key loads its collection", await shown("Lists"))
  await page.keyboard.press("p")
  is("so does the real keyboard", await shown("Pickers"))
  for (const k of "laro") await page.keyboard.press(k)
  is("the last of many keys wins", (await shown("Overlays")) && (await page.getByRole("link", { name: /^Open / }).count()) === 1)
  is("the page takes the colour", (await page.evaluate(() => document.documentElement.style.getPropertyValue("--loaded"))) === "#ff86b8")
  await page.waitForTimeout(400) // the console bounces when a cartridge lands
  await page.getByRole("button", { name: "Pause the screen" }).click(); await page.waitForTimeout(150)
  is("the screen can be paused", (await moving(page, "main a[href='/motion?group=overlays']")) === 0)
  await page.getByRole("button", { name: "Play the screen" }).click(); await page.waitForTimeout(150)
  is("and played", (await moving(page, "main a[href='/motion?group=overlays']")) > 0)
  const sound = page.getByRole("button", { name: "Sound" })
  is("sound starts off", (await sound.getAttribute("aria-pressed")) === "false")
  await sound.click(); is("sound turns on", (await sound.getAttribute("aria-pressed")) === "true"); await sound.click()
  for (const k of "larpcons") { await page.keyboard.press(k); await page.waitForTimeout(40) }
  is("spelling the name starts the party", await page.getByText("You know how to spell it").isVisible())
  is("the party ends", await shown("Status"))
  await screen("Status").click(); await page.waitForURL("**/motion?group=status")
  is("the screen opens the collection", true)
})

await part("scroll", {}, async (page, open) => {
  await open("/"); await page.getByRole("link", { name: /^Open Cards/ }).waitFor()
  const head = page.getByRole("slider", { name: "Roundness" }).first()
  is("the tour starts sharp", (await head.inputValue()) === "0", await head.inputValue())
  const wide = () => page.locator("main a[href='/motion?group=cards']").evaluate((el) => el.getBoundingClientRect().width)
  const before = await wide(); await glide(page, 480)
  is("the screen grows as you scroll", (await wide()) > before * 1.6, [before, await wide()])
  is("the hero holds still meanwhile", (await page.locator(".hero-stage").evaluate((el) => Math.round(el.getBoundingClientRect().top))) === 64)
  const y = await page.locator(".library ul li").first().evaluate((el) => el.getBoundingClientRect().top + scrollY)
  await glide(page, y - 760)
  const tile = page.locator(".library ul li > div").first()
  const flying = await tile.evaluate((el) => el.style.transform); await glide(page, y - 200)
  is("tiles fly in and land flat", flying.includes("rotate") && (await tile.evaluate((el) => el.style.transform)) === "none", [flying, await tile.evaluate((el) => el.style.transform)])
  await page.locator(".library").getByRole("button", { name: "Start" }).first().scrollIntoViewIfNeeded()
  const morph = await page.locator(".morph-track").evaluate((el) => el.getBoundingClientRect().top + scrollY - 64)
  const word = () => page.evaluate(() => { const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2 + 32)?.closest("div.absolute")?.querySelector("p"); return el ? `${el.textContent} ${el.style.fontVariationSettings}` : "" })
  const words = []; for (const at of [0, 800, 1500]) { await glide(page, morph + at); words.push(await word()) }
  is("letters go from sharp to round", /^sharp "ROND" 0/.test(words[0]) && /^soft/.test(words[1]) && /^round "ROND" (9|100)/.test(words[2]), words)
  const ask = await page.locator("#skills").evaluate((el) => el.getBoundingClientRect().top + scrollY); await glide(page, ask - 80); await page.waitForTimeout(500)
  is("the request is typed and answered", await page.getByText("invoice follows the rules at every roundness.", { exact: true }).isVisible())
  await glide(page, 1e6); await page.waitForTimeout(1200)
  is("the tour ends round", (await head.inputValue()) === "100", await head.inputValue())
  is("the name lands", (await page.locator(".footer-letter").evaluateAll((all) => all.every((el) => Math.abs(new DOMMatrix(getComputedStyle(el).transform).m42) < 2))))
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300)
  await head.focus(); await page.keyboard.press("End"); await glide(page, 900)
  is("a choice ends the tour", (await head.inputValue()) === "100" && (await page.locator(".stop").first().evaluate((el) => getComputedStyle(el).getPropertyValue("--rond").trim())) === "100")
})

await part("home", {}, async (page, open) => {
  await open("/")
  await page.locator("#dial").focus()
  await page.keyboard.press("End")
  is("the dial sets roundness to 100", (await rond(page)) === 100, await rond(page))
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
  await page.waitForURL("**/motion")
  is("menu goes to the page and closes", await soon(page, async () => (await page.getByRole("dialog").count()) === 0))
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
  await page.getByRole("button", { name: /Open the menu/ }).waitFor(); await live(page)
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
  await page.getByRole("link", { name: /^Open Cards/ }).waitFor()
  is("the screen stays still with less motion", (await moving(page, "section[aria-label=Larpcons]")) === 0)
  const size = () => page.locator("main a[href='/motion?group=cards']").evaluate((el) => el.getBoundingClientRect().width)
  const wide = await size(); await glide(page, 300); is("nothing zooms with less motion", (await size()) === wide)
  is("all three shapes show side by side", await page.evaluate(() => ["sharp", "soft", "round"].every((w) => [...document.querySelectorAll("main p")].some((p) => p.textContent === w))))
  await page.locator("section[aria-labelledby=wall] li").nth(20).hover(); await page.waitForTimeout(150)
  is("icons stay still with less motion", (await moving(page, "section[aria-labelledby=wall] ul")) === 0)
  await open("/motion/line-reveal")
  is("text shows at once", await page.getByText("Good motion explains", { exact: false }).first().isVisible())
})

/** Pulls the middle of an element and lets go. */
const drag = async (page, target, dx, dy, steps = 10) => {
  await target.scrollIntoViewIfNeeded()
  const b = await target.boundingBox()
  const [x, y] = [b.x + b.width / 2, b.y + b.height / 2]
  await page.mouse.move(x, y); await page.mouse.down()
  await page.mouse.move(x + dx, y + dy, { steps }); await page.waitForTimeout(60); await page.mouse.up()
  await page.waitForTimeout(120) // the release is handled on the next frame
}
/** Drags between two places on the screen. */
const sweep = async (page, x, y, toX, toY, steps = 10) => {
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(toX, toY, { steps }); await page.waitForTimeout(60); await page.mouse.up(); await page.waitForTimeout(120)
}
const OBJECTS = {
  "send-money": async (page, is, main) => {
    const send = main.getByRole("button", { name: /Hold to send|Keep holding/ }), again = main.getByRole("button", { name: "Send again" })
    const box = await send.boundingBox(), press = async (ms) => { await page.mouse.move(box.x + 60, box.y + 24); await page.mouse.down(); await page.waitForTimeout(ms); await page.mouse.up() }
    await press(350); await page.waitForTimeout(1500); is("letting go early sends nothing", (await again.count()) === 0)
    await press(1900); is("a full hold sends", await soon(page, () => again.isVisible())); is("and leaves a receipt", await soon(page, () => main.getByText("LP 7731 04", { exact: true }).first().isVisible()))
    await again.click(); is("it can start over", await soon(page, () => main.getByRole("button", { name: "Hold to send" }).isVisible())); await page.waitForTimeout(400)
    await send.focus(); await page.keyboard.down("Enter"); await page.waitForTimeout(1900); await page.keyboard.up("Enter"); is("holding Enter sends too", await soon(page, () => again.isVisible()))
    await again.click(); await page.waitForTimeout(500); await main.getByRole("button", { name: "Hold to send" }).evaluate((el) => el.click()); is("a screen reader press runs the whole hold", await soon(page, () => again.isVisible()))
  },
  "daylight-clock": async (page, is, main) => {
    const dial = main.getByRole("slider", { name: "Time" }), says = () => dial.getAttribute("aria-valuetext"), at = async () => Number(await dial.getAttribute("aria-valuenow"))
    is("starts in Manila", await soon(page, async () => (await says()).endsWith("in Manila")), await says())
    const right = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit" }).format(new Date()).replace(/\s/g, " "); is("shows the real time", await soon(page, async () => { const [, h, m] = right.match(/(\d+):(\d+)/), [, a, b] = (await says()).match(/(\d+):(\d+)/); return a === h && Math.abs(b - m) <= 1 }), [right, await says()])
    await main.getByRole("button", { name: /New York/ }).click(); is("a city turns the dial", await soon(page, async () => (await says()).endsWith("in New York")))
    await dial.focus(); const was = await at(); await page.keyboard.press("PageUp"); is("Page Up is one hour", [60, 61].includes(((await at()) - was + 1440) % 1440), (await at()) - was)
    await page.keyboard.press("Home"); is("Home is now", (await main.getByRole("button", { name: "Back to now" }).count()) === 0)
    await page.waitForTimeout(1200); const b = await dial.boundingBox(), r = b.width * 0.3, x = b.x + b.width / 2, y = b.y + b.height / 2, from = await at()
    await page.mouse.move(x, y - r); await page.mouse.down(); for (let i = 1; i <= 12; i++) await page.mouse.move(x + Math.sin((i / 12) * Math.PI / 2) * r, y - Math.cos((i / 12) * Math.PI / 2) * r); await page.mouse.up()
    const moved = ((await at()) - from + 1440) % 1440; is("a quarter turn is three hours", Math.abs(moved - 180) <= 9, moved)
  },
  "storage-tank": async (page, is, main) => {
    const glass = main.locator("canvas"), look = () => glass.evaluate((c) => c.toDataURL()), calm = await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)
    const rest = await look(), box = await glass.boundingBox(); is("rests when nobody touches it", await soon(page, async () => { const a = await look(); await page.waitForTimeout(150); return a === (await look()) }, 8000))
    for (let i = 0; i < 12; i++) await page.mouse.move(box.x + 20 + (i % 6) * 14, box.y + 90 + (i % 3) * 30)
    if (!calm) is("stirring moves the liquid", await soon(page, async () => (await look()) !== rest))
    await main.getByRole("button", { name: "Empty Bin" }).click(); is("emptying gives space back", await soon(page, () => main.getByText("70.8", { exact: true }).isVisible()))
    await main.getByRole("button", { name: "Put it back" }).click(); is("and it can be undone", await soon(page, () => main.getByText("88.0", { exact: true }).isVisible()))
    await main.getByRole("button", { name: /^System/ }).click(); is("what is needed cannot be emptied", await main.getByRole("button", { name: "Needed to run" }).isDisabled())
  },
  "foil-cards": async (page, is, main) => {
    const front = () => main.locator("[aria-current=true]").innerText()
    is("starts on the middle card", (await front()).includes("Page speed"))
    await main.locator("[aria-current=true]").focus(); await page.keyboard.press("ArrowRight"); is("an arrow key deals the next card", await soon(page, async () => (await front()).includes("Left in stock")))
    await page.keyboard.press("ArrowLeft"); await page.keyboard.press("ArrowLeft"); is("and goes back", await soon(page, async () => (await front()).includes("Orders")))
    await page.waitForTimeout(700); const box = await main.locator("[aria-current=true]").boundingBox()
    await sweep(page, box.x + box.width * 0.7, box.y + 90, box.x + box.width * 0.7 - 90, box.y + 92); is("a swipe deals too", await soon(page, async () => (await front()).includes("Page speed")))
  },
  "ferro-button": async (page, is, main) => {
    const button = main.getByRole("button", { name: "Get started" }), skin = main.locator("svg path").first(), shape = () => skin.getAttribute("d")
    const rest = await shape(), box = await button.boundingBox()
    await page.mouse.move(box.x + 30, box.y - 6); await page.waitForTimeout(500); is("spikes follow the pointer", (await shape()) !== rest)
    await page.mouse.move(box.x + 30, box.y + 420); is("and settle back exactly", await soon(page, async () => { const a = await shape(); await page.waitForTimeout(200); return a === (await shape()) }))
    await button.focus(); await page.keyboard.press("Enter"); is("Enter presses it", await soon(page, () => main.getByText("You are in").isVisible()))
    is("the words come back", await soon(page, () => button.isVisible()))
  },
  "window-weather": async (page, is, main) => {
    const pane = main.locator("canvas"), look = () => pane.evaluate((c) => c.toDataURL())
    is("says the weather in words", (await pane.getAttribute("aria-label")) === "Today: Rain, 9 degrees", await pane.getAttribute("aria-label"))
    const latch = main.getByRole("button", { name: "Hold the weather still" })
    if (await latch.count()) { const a = await look(); await page.waitForTimeout(300); is("it rains", (await look()) !== a); await latch.click(); await page.waitForTimeout(150) }
    const held = await look(); await page.waitForTimeout(400); is("holds still when asked", (await look()) === held)
    const box = await pane.boundingBox(); await page.mouse.move(box.x + 30, box.y + 210); await page.mouse.move(box.x + 220, box.y + 220, { steps: 8 }); is("wiping clears the fog", (await look()) !== held)
    await main.getByRole("button", { name: /Wed/ }).click(); is("a day changes the view", (await pane.getAttribute("aria-label")) === "Wed: Sunny, 24 degrees")
  },
  "window-seat": async (page, is, main) => {
    const range = main.getByRole("slider", { name: "Flight progress" })
    await range.focus(); await page.keyboard.press("End"); is("End lands", await soon(page, () => main.getByText("Landed").first().isVisible())); is("and says where", (await range.getAttribute("aria-valuetext")) === "Landed in Tokyo")
    await page.keyboard.press("Home"); is("Home is the gate", await soon(page, () => main.getByText("4 h 10 min left").isVisible())); await page.waitForTimeout(900)
    const box = await range.boundingBox(); await sweep(page, box.x + 22, box.y + 46, box.x + box.width / 2, box.y + 20); const v = Number(await range.inputValue()); is("dragging the plane flies", v > 0.4 && v < 0.6, v)
  },
  billfold: async (page, is, main) => {
    const card = (name) => main.getByRole("button", { name })
    await card(/Take out Travel/).press("Enter"); is("a card comes out", await soon(page, () => card(/Turn over Travel/).isVisible())); await page.waitForTimeout(700)
    await card(/Turn over Travel/).press("Enter"); is("turns over", await soon(page, () => card(/Put back Travel/).isVisible())); await page.waitForTimeout(500)
    await card(/Put back Travel/).press("Enter"); is("and goes back", await soon(page, () => card(/Take out Travel/).isVisible())); await page.waitForTimeout(800)
    const wallet = main.locator("[role=group][aria-label=Wallet]"), rect = (el) => el.evaluate((n) => { const r = n.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right } })
    const inside = async () => { const cover = await rect(card(/^(Open|Close) wallet/)); return (await wallet.locator("button[aria-hidden=true]").evaluateAll((all) => all.map((n) => { const r = n.getBoundingClientRect(); return [r.top, r.bottom] }))).every(([top, bottom]) => top >= cover.top - 1 && bottom <= cover.bottom + 1) }
    await card(/Take out Everyday/).press("Enter"); await page.waitForTimeout(1000); await card(/Turn over Everyday/).press("Enter"); await page.waitForTimeout(1300)
    // The held card must be the thing you see on both halves, or it is cutting through the leather.
    is("nothing cuts through a turned card", await card(/Put back Everyday/).evaluate((n) => { const r = n.getBoundingClientRect(); return [0.2, 0.8].every((x) => n.contains(document.elementFromPoint(r.left + r.width * x, r.top + r.height / 2))) }))
    await card(/^Close/).press("Enter"); is("the wallet closes", await soon(page, () => card(/^Open/).isVisible()))
    is("with every card inside it", await soon(page, async () => (await wallet.locator("button[aria-hidden=true]").count()) === 3 && (await inside())))
  },
  "cookie-jar": async (page, is, main) => {
    await main.getByRole("button", { name: "Ads", exact: true }).click(); is("a bite is one permission", await main.getByRole("button", { name: "Allow 1" }).isVisible())
    await main.getByRole("button", { name: "No thanks" }).click(); is("no is one press", await main.getByText("Nothing is stored").first().isVisible())
    await page.waitForTimeout(1000); const ends = await main.evaluate((el) => { const svg = el.querySelector("svg[viewBox='0 0 324 176']"), s = svg.getBoundingClientRect(), c = svg.querySelector("g[mask]").getBoundingClientRect(); return ((c.x + c.width / 2 - s.x) / s.width) * 324 })
    is("the cookie lands in the jar", ends > 50 && ends < 134, ends)
    await main.getByRole("button", { name: "Change my mind" }).click(); await main.getByRole("button", { name: "Allow all" }).click(); is("yes is one press", await soon(page, () => main.getByText("All gone").first().isVisible()))
  },
  "tear-ticket": async (page, is, main) => {
    const stub = main.getByRole("button", { name: /Tear off the stub/ }), box = await stub.boundingBox()
    await sweep(page, box.x + 60, box.y + 80, box.x + 90, box.y + 84); await page.waitForTimeout(500); is("a small pull does not tear it", await stub.isVisible())
    await stub.focus(); await page.keyboard.press("Enter"); is("Enter tears it off", await soon(page, () => main.getByRole("button", { name: "New ticket" }).isVisible()))
    await main.getByRole("button", { name: "New ticket" }).click(); is("a new ticket is whole", await soon(page, () => stub.isVisible())); await page.waitForTimeout(700)
    const again = await stub.boundingBox(); await sweep(page, again.x + 50, again.y + 80, again.x + 250, again.y + 110, 16); is("a long pull tears it", await soon(page, () => main.getByRole("button", { name: "New ticket" }).isVisible()))
  },
  "swatch-fan": async (page, is, main) => {
    await main.getByRole("radio", { checked: true }).focus(); await page.keyboard.press("ArrowRight"); is("an arrow key turns to the next strip", await soon(page, () => main.getByText("Marigold 3").isVisible()))
    await page.keyboard.press("ArrowDown"); is("and goes down its shades", await soon(page, () => main.getByText("#B07F05").first().isVisible()))
    await main.getByRole("button", { name: "Close the fan" }).click(); is("the fan closes", await soon(page, () => main.getByRole("button", { name: "Open the fan" }).isVisible()))
  },
  thumbwheel: async (page, is, main) => {
    const wheel = main.getByRole("slider", { name: "Focal length" }), now = async () => Number(await wheel.getAttribute("aria-valuenow"))
    await wheel.focus(); await page.keyboard.press("ArrowRight"); is("an arrow key is one step", await soon(page, async () => (await now()) === 25), await now())
    await page.keyboard.press("End"); is("End is the end", await soon(page, async () => (await now()) === 80)); await page.waitForTimeout(500)
    const box = await wheel.boundingBox(); await sweep(page, box.x + box.width / 2, box.y + box.height / 2, box.x + box.width / 2 + 90, box.y + box.height / 2); await page.waitForTimeout(1200)
    const v = await now(); is("a roll stops on a whole mark", v < 80 && Number.isInteger(v), v)
  },
  "slab-stack": async (page, is, main) => {
    await page.waitForTimeout(1500)
    const link = main.getByRole("link", { name: /Skills/ }).first()
    const top = main.locator(".transform-3d .transform-3d").nth(1)
    const before = await top.evaluate((el) => el.style.transform)
    await link.focus(); await page.waitForTimeout(900)
    is("focus lifts the slabs above", (await top.evaluate((el) => el.style.transform)) !== before)
    await page.keyboard.press("Enter")
    is("Enter follows the link", await soon(page, async () => page.url().endsWith("/skills")), page.url())
  },
  envelope: async (page, is, main) => {
    const field = main.getByRole("textbox", { name: "Message" })
    await main.getByRole("button", { name: "Send" }).click()
    is("an empty letter is not sent", await field.evaluate((el) => el === document.activeElement))
    await field.fill("fail"); await main.getByRole("button", { name: "Send" }).click()
    is("a failed letter comes back", await soon(page, () => main.getByText("It did not send").isVisible(), 7000))
    is("with its words", (await field.inputValue()) === "fail")
    await field.fill("Hello"); await main.getByRole("button", { name: "Send" }).click()
    is("a letter goes out", await soon(page, () => main.getByText("On its way").isVisible(), 7000))
    await main.getByRole("button", { name: "Write another" }).click()
    is("and leaves a clean page", (await field.inputValue()) === "")
  },
  zipper: async (page, is, main) => {
    const zip = main.getByRole("slider"), side = main.locator("[data-p=top]")
    await zip.focus(); await page.keyboard.press("End"); await page.waitForTimeout(700)
    const open = await side.getAttribute("d")
    await page.keyboard.press("Home"); await page.waitForTimeout(700)
    is("the sides move", open !== (await side.getAttribute("d")))
    is("closed is a straight line", !/L\d+ [0-8]\d\.\d/.test((await side.getAttribute("d")).slice(20)))
  },
  "peel-note": async (page, is, main) => {
    const corner = main.getByRole("button", { name: "Peel off this note" })
    await drag(page, corner, -40, -30); await page.waitForTimeout(700)
    is("a small pull sticks back", (await main.locator("li").count()) === 3)
    await drag(page, corner, -230, -150)
    is("a long pull takes it off", await soon(page, async () => (await main.locator("li").count()) === 2))
    await page.waitForTimeout(300); await corner.focus(); await page.keyboard.press("Enter")
    is("Enter takes it off", await soon(page, async () => (await main.locator("li").count()) === 1))
    await page.waitForTimeout(300); await corner.click()
    is("the last one shows the empty state", await soon(page, () => main.getByText("All clear", { exact: true }).first().isVisible()))
  },
  shredder: async (page, is, main) => {
    await main.getByRole("button", { name: "Shred Demo tape" }).click()
    const undo = main.getByRole("button", { name: "Undo" })
    is("offers undo", await soon(page, () => undo.isVisible()))
    await undo.click()
    is("undo rebuilds the page", await soon(page, () => main.getByRole("button", { name: "Shred Demo tape" }).isVisible()))
    await main.getByRole("button", { name: "Shred Demo tape" }).click()
    is("deletes when time is up", await soon(page, () => main.getByRole("button", { name: "Deleted" }).isVisible(), 9000))
  },
  "patch-cable": async (page, is, main) => {
    const mail = main.getByRole("button", { name: "Mail" }), chat = main.getByRole("button", { name: "Chat" })
    await mail.click(); is("pressing connects", (await mail.getAttribute("aria-pressed")) === "true")
    await page.waitForTimeout(900)
    await drag(page, main.locator(".cursor-grab").first(), 0, 168)
    is("dragging moves the plug", (await chat.getAttribute("aria-pressed")) === "true")
    await page.waitForTimeout(900)
    await drag(page, main.locator(".cursor-grab").first(), -110, -30)
    is("dropping it elsewhere disconnects", (await main.locator("[aria-pressed=true]").count()) === 0)
  },
  "slinky-pager": async (page, is, main) => {
    await main.getByRole("button", { name: "Page 6" }).click(); await main.getByRole("button", { name: "Page 1" }).click(); await main.getByRole("button", { name: "Page 4" }).click()
    await page.waitForTimeout(1100)
    const at = await main.locator("nav svg rect").evaluateAll((all) => all.map((r) => { const b = r.getBoundingClientRect(); return Math.round(b.x + b.width / 2) }))
    const goal = await main.getByRole("button", { name: "Page 4" }).boundingBox()
    is("fast presses end on the right page", at.every((x) => Math.abs(x - goal.x - goal.width / 2) < 3), at)
  },
  cassette: async (page, is, main) => {
    await main.getByRole("button", { name: /Play/ }).click()
    is("plays", await soon(page, () => main.getByRole("button", { name: "Pause" }).isVisible()))
    is("time moves", await soon(page, () => main.getByText("0:01").isVisible()))
    await main.getByRole("slider").focus(); await page.keyboard.press("End")
    is("stops at the end", await soon(page, () => main.getByRole("button", { name: /Play/ }).isVisible()))
  },
  typewriter: async (page, is, main) => {
    const field = main.getByRole("textbox")
    await field.fill("Good night"); await page.keyboard.press("Enter")
    is("Enter keeps the line", (await field.inputValue()) === "" && (await main.locator("p", { hasText: /^Good night$/ }).count()) > 0)
  },
  rolodex: async (page, is, main) => {
    await main.getByRole("button", { name: "Next card" }).click()
    is("next flips one card", await soon(page, () => main.getByText("2 of 7").isVisible()))
    await page.keyboard.press("End"); is("End goes to the last", await soon(page, () => main.getByText("7 of 7").isVisible()))
    await page.waitForTimeout(500); await drag(page, main.locator(".cursor-grab").first(), 0, -140)
    is("dragging up goes back", await soon(page, async () => !(await main.getByText("7 of 7").isVisible())))
  },
  "combo-lock": async (page, is, main) => {
    await main.getByRole("button", { name: "Open" }).click()
    is("a wrong code says so", await soon(page, () => main.getByText("Not quite").isVisible()))
    await main.getByRole("spinbutton").first().focus(); await page.keyboard.type("1235"); await page.keyboard.press("ArrowDown")
    await main.getByRole("button", { name: "Open" }).click()
    is("the right code opens it", await soon(page, () => main.getByRole("button", { name: "Lock", exact: true }).isVisible()))
    await main.getByRole("button", { name: "Lock", exact: true }).click(); await page.waitForTimeout(500)
    const one = main.getByRole("spinbutton").first(), was = await one.getAttribute("aria-valuenow")
    await drag(page, one, 0, -38)
    is("a wheel can be dragged", (await one.getAttribute("aria-valuenow")) !== was)
  },
  abacus: async (page, is, main) => {
    const out = main.getByRole("status").first()
    await main.getByRole("button", { name: "Add 1" }).click(); await main.getByRole("button", { name: "Add 1" }).click()
    is("carries over", (await out.innerText()) === "370", await out.innerText())
    await main.getByRole("spinbutton", { name: "Hundreds" }).focus(); await page.keyboard.press("9")
    is("digits set a rod", (await out.innerText()) === "970", await out.innerText())
    await page.waitForTimeout(500); await main.getByRole("spinbutton", { name: "Ones" }).locator("> span").nth(1).click()
    is("the upper bead is worth five", (await out.innerText()) === "975", await out.innerText())
  },
  blinds: async (page, is, main) => {
    const slat = main.locator(".perspective-distant > div").nth(5), was = await slat.evaluate((el) => el.style.transform)
    await main.getByRole("slider").focus(); await page.keyboard.press("End"); await page.waitForTimeout(900)
    is("slats tilt", (await slat.evaluate((el) => el.style.transform)) !== was)
  },
  "door-sign": async (page, is, main) => {
    const sign = main.getByRole("switch")
    await drag(page, sign, 90, 0); is("a push does not switch it", (await sign.getAttribute("aria-checked")) === "true")
    await sign.focus(); await page.keyboard.press("Space"); is("Space turns it over", (await sign.getAttribute("aria-checked")) === "false")
  },
  "pull-cord": async (page, is, main) => {
    const cord = main.getByRole("switch")
    await drag(page, cord, 0, 12); is("a small tug does nothing", (await cord.getAttribute("aria-checked")) === "true")
    await page.waitForTimeout(900); await drag(page, cord, 8, 90); is("a real pull switches", (await cord.getAttribute("aria-checked")) === "false")
    await page.waitForTimeout(900); await cord.click({ force: true }); is("so does a press", await soon(page, async () => (await cord.getAttribute("aria-checked")) === "true"))
  },
  matchbox: async (page, is, main) => {
    const box = main.getByRole("button", { name: /^Tools/ })
    await box.click(); await page.waitForTimeout(700)
    await main.getByRole("button", { name: "Camera", exact: true }).click(); is("the drawer can be used", await main.getByText("Camera picked").isVisible())
    await drag(page, box, 0, -140); is("pushing closes it", (await box.getAttribute("aria-expanded")) === "false")
  },
  "pop-up-card": async (page, is, main) => {
    const card = main.getByRole("button", { name: "Greeting card" })
    await card.click(); await page.waitForTimeout(1500); is("closes", (await card.getAttribute("aria-expanded")) === "false")
    await card.focus(); await page.keyboard.press("Enter"); is("Enter opens it", (await card.getAttribute("aria-expanded")) === "true")
  },
  "domino-steps": async (page, is, main) => {
    for (let i = 0; i < 3; i++) await main.getByRole("button", { name: "Finish step" }).click()
    is("reaches the end", (await main.getByRole("progressbar").getAttribute("aria-valuenow")) === "5" && (await main.getByText("All done", { exact: true }).isVisible()))
    await main.getByRole("button", { name: "Start over" }).click(); is("stands up again", (await main.getByRole("progressbar").getAttribute("aria-valuenow")) === "0")
  },
  "rubber-stamp": async (page, is, main) => {
    await main.getByRole("button", { name: "Approve" }).click()
    const undo = main.getByRole("button", { name: "Take it back" })
    is("stamps", await soon(page, async () => (await undo.isVisible()) && (await undo.isEnabled())))
    await undo.click(); is("can be taken back", await soon(page, () => main.getByRole("button", { name: "Approve" }).isVisible()))
  },
  "wind-timer": async (page, is, main) => {
    const dial = main.getByRole("slider")
    await dial.focus(); await page.keyboard.press("Home"); for (let i = 0; i < 2; i++) await page.keyboard.press("ArrowUp")
    is("arrow keys wind it", (await dial.getAttribute("aria-valuenow")) === "2")
    await main.getByRole("button", { name: "Start" }).click(); is("ends on time", await soon(page, () => main.getByText("Done", { exact: true }).isVisible(), 4000))
    const b = await dial.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + 20); await page.mouse.down(); await page.mouse.move(b.x + b.width - 20, b.y + b.height / 2, { steps: 12 }); await page.mouse.up()
    is("a quarter turn is 15", ["14", "15"].includes(await dial.getAttribute("aria-valuenow")), await dial.getAttribute("aria-valuenow"))
    is("letting go starts it", await main.getByRole("button", { name: "Pause" }).isVisible())
  },
  "slide-reel": async (page, is, main) => {
    await main.getByRole("button", { name: "Previous" }).click(); is("going back from the first shows the last", await main.getByText("7 of 7").isVisible())
    await page.keyboard.press("ArrowRight"); is("arrow keys turn it", await main.getByText("1 of 7").isVisible())
    await page.waitForTimeout(800); await drag(page, main.locator(".cursor-grab").first(), -120, 0); is("dragging turns it", !(await main.getByText("1 of 7").isVisible()))
  },
  "balance-scale": async (page, is, main) => {
    const tabs = main.getByRole("button", { name: /Tabs/ }), beam = main.locator(".rounded-full.h-2\\.5")
    const was = await beam.evaluate((el) => el.style.transform)
    for (let i = 0; i < 4; i++) await tabs.click()
    await page.waitForTimeout(1500); is("counts", /6/.test(await tabs.innerText())); is("tips the other way", was.includes("-") !== (await beam.evaluate((el) => el.style.transform)).includes("-"))
  },
  loupe: async (page, is, main) => {
    const area = main.getByRole("group", { name: /Magnifier/ }), glass = area.locator("> div").last()
    await page.waitForTimeout(500); await area.focus(); const was = await glass.boundingBox()
    for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowLeft"); await page.waitForTimeout(500)
    const now = await glass.boundingBox(); is("arrow keys move the glass", Math.abs(was.x - now.x - 56) < 4, was.x - now.x)
  },
  hourglass: async (page, is, main) => {
    is("counts down", await soon(page, () => main.getByText("New code in 9 s").isVisible(), 6000))
    const again = main.getByRole("button", { name: "Send a new code" })
    is("the button comes back", await soon(page, () => again.isEnabled(), 13000))
    await again.click(); is("pressing starts the wait again", await soon(page, () => main.getByText(/New code in/).first().isVisible()))
  },
  "day-pad": async (page, is, main) => {
    const next = main.getByRole("button", { name: "Next day" })
    for (let i = 0; i < 3; i++) await next.click()
    is("three fast presses are three days", await main.getByText("Monday, January 4, 2027").count() > 0)
    await page.keyboard.press("ArrowUp"); is("Up goes back a week", await main.getByText("Monday, December 28, 2026").count() > 0)
    await page.waitForTimeout(900); is("only one page is left", (await main.getByText("28", { exact: true }).count()) === 1)
  },
  metronome: async (page, is, main) => {
    const arm = main.locator("svg").nth(1)
    await main.getByRole("slider").focus(); await page.keyboard.press("ArrowDown"); is("the weight sets the tempo", await main.getByText("97").isVisible())
    await main.getByRole("button", { name: "Start" }).click(); const seen = new Set()
    for (let i = 0; i < 10; i++) { seen.add(await arm.evaluate((el) => el.style.transform)); await page.waitForTimeout(80) }
    is("the arm swings", seen.size > 4); await main.getByRole("button", { name: "Stop" }).click(); await page.waitForTimeout(900)
    is("and rests", /none|^$|rotate\(0deg\)/.test(await arm.evaluate((el) => el.style.transform)), await arm.evaluate((el) => el.style.transform))
  },
  "punch-card": async (page, is, main) => {
    for (let i = 0; i < 4; i++) await main.getByRole("button", { name: "Add a coffee" }).click()
    await main.getByRole("button", { name: "Use my free coffee" }).click(); is("a full card gives a new one", await soon(page, () => main.getByText("0 of 10").first().isVisible()))
  },
}
const names = Object.keys(OBJECTS)
for (let n = 0; n < 4; n++) {
  const mine = names.filter((_, i) => i % 4 === n)
  await part(`objects${n + 1}`, {}, async (page, open) => {
    for (const slug of mine) { await open(`/motion/${slug}`); await page.waitForTimeout(250); await OBJECTS[slug](page, (name, ...rest) => is(`${slug}: ${name}`, ...rest), page.locator("main")) }
  })
  // The same results with less motion, by touch-sized screen.
  await part(`calm${n + 1}`, { reducedMotion: "reduce", viewport: { width: 390, height: 844 } }, async (page, open) => {
    for (const slug of mine.filter((s) => !["wind-timer", "hourglass", "metronome", "blinds", "slab-stack"].includes(s))) { await open(`/motion/${slug}`); await OBJECTS[slug](page, (name, ...rest) => is(`calm ${slug}: ${name}`, ...rest), page.locator("main")) }
  })
}
await part("wall", {}, async (page, open) => {
  await open("/motion?group=pickers")
  const cells = page.locator("main ul > li:has(a[href^='/motion/'])")
  is("a group can be linked to", (await soon(page, async () => (await cells.count()) < 15)), await cells.count())
  await page.getByRole("button", { name: "All", exact: true }).click(); is("All shows 51", (await cells.count()) === 51, await cells.count())
  for (const width of [1440, 1024, 768]) {
    await page.setViewportSize({ width, height: 900 }); await page.waitForTimeout(250)
    const faults = await cells.evaluateAll((all) => { const r = all.map((c) => c.getBoundingClientRect()), hit = r.filter((a, i) => r.some((b, k) => k > i && a.x < b.right - 1 && b.x < a.right - 1 && a.y < b.bottom - 1 && b.y < a.bottom - 1)).length; const ends = [...new Set(r.map((a) => Math.round(a.x)))].map((x) => Math.round(Math.max(...r.filter((a) => Math.round(a.x) === x).map((a) => a.bottom)))); return { hit, ends } })
    is(`${width}: no cell covers another`, faults.hit === 0, faults); is(`${width}: columns end on one line`, Math.max(...faults.ends) - Math.min(...faults.ends) < 2, faults.ends)
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.getByRole("searchbox").fill("wait"); await page.waitForTimeout(200); is("search finds the hourglass", await page.getByRole("link", { name: /Hourglass/ }).isVisible())
  await page.getByRole("searchbox").fill("zzz"); await page.getByRole("button", { name: "Show all 51" }).click(); is("empty search offers a way back", (await cells.count()) === 51)
  for (let y = 0; y < 14; y++) { await page.mouse.wheel(0, 500); await page.waitForTimeout(120) }
})

// The library page plays by itself, and stops for the person using it.
const front = (page) => page.locator("[aria-label=Today] [aria-current=true]").innerText()
await part("play", { viewport: { width: 1440, height: 1500 } }, async (page, open) => {
  await open("/motion"); await page.mouse.move(700, 120)
  const first = await front(page); is("cells play by themselves", await soon(page, async () => (await front(page)) !== first, 8000))
  await page.getByRole("button", { name: "Pause" }).click(); const held = await front(page); await page.waitForTimeout(3500); is("Pause stops them", (await front(page)) === held)
  await page.getByRole("button", { name: "Play", exact: true }).click(); is("Play starts them again", await soon(page, async () => (await front(page)) !== held, 8000))
  await page.locator("[aria-label=Today]").hover(); const mine = await front(page); await page.waitForTimeout(3500); is("a cell waits while you point at it", (await front(page)) === mine)
})
await part("playcalm", { reducedMotion: "reduce", viewport: { width: 1440, height: 1500 } }, async (page, open) => {
  await open("/motion"); const first = await front(page); await page.waitForTimeout(4500); is("nothing plays with less motion", (await front(page)) === first)
})

await browser.close()
console.log(failed ? `\n${failed} failed` : "\nAll passed")
process.exit(failed ? 1 : 0)
