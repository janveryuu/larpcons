/** Uses the site like a visitor and reports what breaks. node scripts/check.mjs [part] ; env BASE, and ENGINE=firefox or webkit for the other two browsers */
import { inflateRawSync } from "node:zlib"
import { readFileSync } from "node:fs"
import { chromium, firefox, webkit } from "playwright-core"

const base = process.env.BASE ?? "http://localhost:3000"
const wanted = process.argv[2]
const engine = process.env.ENGINE
const browser = engine ? await { firefox, webkit }[engine].launch() : await chromium.launch({ channel: "msedge" })
let failed = 0
const is = (name, ok, got = "") => {
  if (!ok) failed++
  console.log(`${ok ? " ok  " : "FAIL "} ${name}${ok || got === "" ? "" : `: ${JSON.stringify(got)}`}`)
}
/** A page answers the keyboard once React has taken over all its buttons. Demos arrive in their own files, so the last one counts, and one still streaming in has no buttons to count yet. */
const live = (page) => page.waitForFunction(() => { if (document.querySelector("main template[id^='B:'], [hidden][id^='S:']")) return false; const all = [...document.querySelectorAll("main button")]; if (!all.length) all.push(document.querySelector("header button")); return all.every((el) => el && Object.keys(el).some((k) => k.startsWith("__reactProps"))) })
async function part(name, options, run) {
  if (wanted && wanted !== name) return
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: engine ? [] : ["clipboard-read", "clipboard-write"], acceptDownloads: true, ...options })
  // The opening screen has its own part. Everywhere else it has been seen.
  if (!name.startsWith("splash")) await context.addInitScript(() => sessionStorage.setItem("splash", "seen"))
  // WebKit lets no test read the clipboard, so the page remembers what it wrote.
  if (engine === "webkit") await context.addInitScript(() => { let text = ""; Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { text = t }, readText: async () => text } }) })
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  const problems = []
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && !/Reduced Motion|willReadFrequently|juggler|woff2” preloaded/.test(m.text()) && problems.push(m.text().slice(0, 300)))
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
  is("the last of many keys wins", (await shown("Overlays")) && (await page.getByRole("link", { name: /^Open .* components?$/ }).count()) === 1)
  is("the page takes the colour", (await page.evaluate(() => document.documentElement.style.getPropertyValue("--loaded"))) === "#ff86b8")
  await page.waitForTimeout(400) // the console bounces when a cartridge lands
  await page.getByRole("button", { name: "Pause the screen" }).click(); await page.waitForTimeout(150)
  is("the screen can be paused", (await moving(page, "main a[href='/motion?group=overlays']")) === 0)
  await page.getByRole("button", { name: "Play the screen" }).click(); await page.waitForTimeout(150)
  is("and played", (await moving(page, "main a[href='/motion?group=overlays']")) > 0)
  const sound = page.getByRole("button", { name: "Sound" })
  is("sound starts off", (await sound.getAttribute("aria-pressed")) === "false")
  if (await page.evaluate(() => "AudioContext" in window)) { await sound.click(); is("sound turns on", (await sound.getAttribute("aria-pressed")) === "true"); await sound.click() } // WebKit on Windows has no audio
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
  for (const path of ["/", "/icons", "/fonts", "/motion", "/skills", "/docs", "/license"]) {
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
  const grid = page.locator("main [data-tile]")
  const n = await grid.count()
  is("search finds by meaning", n > 0 && n < 12, n)
  is("search is in the address", page.url().includes("q=money"), page.url())
  await page.keyboard.press("Escape")
  is("Escape clears search", await soon(page, async () => (await grid.count()) === 125), await grid.count())
  await page.getByRole("radio", { name: "Line" }).first().click(); await page.waitForTimeout(400)
  await page.getByRole("button", { name: "rocket", exact: true }).click(); await page.waitForTimeout(200)
  const side = page.getByRole("dialog")
  await page.waitForTimeout(500)
  is("picking an icon shows it", (await side.getByRole("heading").first().innerText()).toLowerCase() === "rocket")
  await side.getByRole("radio", { name: "SVG" }).click(); await side.getByRole("button", { name: "Copy SVG" }).click(); await page.waitForTimeout(150)
  const svg = await clip(page)
  is("copies a valid SVG", svg.startsWith("<svg") && svg.includes("currentColor") && !svg.includes("opacity"), svg.slice(0, 120))
  is("copy button confirms", /Copied/.test(await side.innerText()))
  await side.getByRole("radio", { name: "React" }).click(); await side.getByRole("button", { name: "Copy React" }).click(); await page.waitForTimeout(100)
  is("copies React", (await clip(page)).includes("RocketIcon") && (await clip(page)).includes('variant="line"'), await clip(page))
  await side.getByRole("button", { name: "Next icon" }).click(); is("the arrow goes to the next icon", (await side.getByRole("heading").first().innerText()).toLowerCase() === "cursor" && page.url().includes("icon=cursor"), page.url())
  await side.getByRole("radio", { name: "Blue" }).click(); await page.waitForTimeout(120)
  is("a colour goes into the code", (await side.locator("pre").innerText()).includes("#2f62ff"), await side.locator("pre").innerText())
  await side.getByRole("radio", { name: "Glass" }).click(); await page.waitForTimeout(500); await side.getByRole("radio", { name: "SVG" }).click()
  is("Glass copies as a finished picture", /clipPath/.test(await side.locator("pre").innerText()) && !/currentColor/.test(await side.locator("pre").innerText()))
  await page.keyboard.press("Escape")
  is("Escape closes the card and returns to the tile", await soon(page, async () => (await side.count()) === 0 && !page.url().includes("icon=") && (await page.evaluate(() => document.activeElement?.textContent)) === "cursor"), await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 90)))
  is("no tile stays hidden", (await page.evaluate(() => [...document.querySelectorAll("[data-tile]")].filter((t) => t.style.visibility).length)) === 0)
  await page.getByRole("button", { name: /^Files/ }).click(); await page.waitForTimeout(200)
  is("a group shows only its icons", (await grid.count()) === 14 && page.url().includes("group=files"), await grid.count())
  await page.getByRole("button", { name: /^All/ }).click(); await page.waitForTimeout(200)
  const cell = page.getByRole("button", { name: "bell", exact: true })
  await cell.hover(); await page.waitForTimeout(120)
  is("hover plays the icon", (await moving(page, "main ul svg")) > 0)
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

await part("fonts", {}, async (page, open) => {
  await page.goto(base + "/type"); is("the old address leads to Fonts", page.url().endsWith("/fonts"), page.url())
  await open("/fonts")
  const chosen = page.getByRole("radiogroup", { name: "Font" }).first().getByRole("radio", { checked: true })
  is("it starts with Display", /^Display/.test(await chosen.getAttribute("aria-label")))
  await page.locator("#characters").scrollIntoViewIfNeeded(); await page.evaluate(() => document.querySelector("#characters").scrollIntoView()); await page.waitForTimeout(300)
  await page.getByRole("radiogroup", { name: "Font" }).last().getByRole("radio", { name: "Text" }).click(); await page.waitForTimeout(500)
  is("the bar switches the font", /^Text/.test(await chosen.getAttribute("aria-label")) && page.url().includes("font=text"))
  const top = await page.locator("#characters").evaluate((el) => el.getBoundingClientRect().top)
  is("and stays at the same part", top > -60 && top < 220, top)
  await page.getByRole("radio", { name: "Signs" }).click(); await page.getByRole("button", { name: "Copy €" }).click(); await page.waitForTimeout(120)
  is("a character copies", (await clip(page)) === "€", await clip(page))
  const lines = await page.evaluate(() => { const box = document.querySelector("#characters [style*='--f'], #characters .relative"); const g = box.lastElementChild; return [box.getBoundingClientRect().height, g.getBoundingClientRect().height].map(Math.round) })
  is("the letter sits on its lines", Math.abs(lines[0] - lines[1]) <= 1, lines)
  const box = page.getByRole("textbox"); await box.click(); await page.keyboard.press("Control+a"); await page.keyboard.type("Kumusta"); is("the tester takes typing", (await box.innerText()) === "Kumusta")
  for (const a of await page.locator("#download a[download]").all()) { const r = await page.request.get(base + (await a.getAttribute("href"))); is(`${await a.getAttribute("href")} downloads`, r.ok()) }
})

const readBook = async (page, name) => { await page.getByRole("button", { name: `Open the ${name} book` }).click(); await page.getByRole("dialog").waitFor(); await page.waitForTimeout(1400) }
await part("books", {}, async (page, open) => {
  await open("/skills")
  for (const [name, slug] of [["Draw", "larpcons-draw"], ["Motion", "larpcons-motion"], ["Review", "larpcons-review"]]) {
    await readBook(page, name)
    const book = page.getByRole("dialog"), where = book.locator("[aria-live]").last()
    is(`${name} opens`, page.url().endsWith(`#${slug}`) && (await book.getByRole("heading", { name, exact: true }).count()) === 1, page.url())
    const count = Number((await where.innerText()).match(/of (\d+)/)?.[1])
    // Every line of the skill has to be on some page, and no page may run over.
    let text = "", over = []
    for (let i = 0; i < count; i++) {
      const page_ = await book.evaluate((el) => [...el.querySelectorAll("[class*=paper]")].map((p) => [p.innerText, [...p.querySelectorAll(".overflow-y-auto")].some((b) => b.scrollHeight > b.clientHeight + 2)]))
      page_.forEach(([t, o]) => { text += t; if (o) over.push(t.slice(0, 40)) })
      if (await book.getByRole("button", { name: "Next page" }).isDisabled()) break
      const was = await where.innerText(); await page.keyboard.press("ArrowRight"); await soon(page, async () => (await where.innerText()) !== was); await soon(page, async () => (await book.locator("[class*=strip]").count()) === 0)
    }
    const plain = (s) => s.replace(/[`*|\s]|^- |^\d+\. /gm, "")
    const source = readFileSync(new URL(`../../../skills/${slug}/SKILL.md`, import.meta.url), "utf8").replace(/\r/g, "").split(/^---$/m).slice(2).join("---").split("\n").filter((l) => l.trim() && !/^(# |```|\|[-| ]+\|$)/.test(l))
    const all = plain(text), lost = source.map((l) => plain(l.replace(/^## (\d+\. )?/, "").replace(/^(- |\d+\. )/, ""))).filter((l) => !all.includes(l))
    is(`${name} holds every line of the skill`, lost.length === 0, lost.slice(0, 3)); is(`${name} fits its pages`, over.length === 0, over)
    await page.keyboard.press("Home"); await page.waitForTimeout(1100)
    await page.keyboard.press("Escape"); is(`${name} goes back to the shelf`, await soon(page, async () => (await book.count()) === 0 && !page.url().includes("#") && (await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))) === `Open the ${name} book`))
  }
  await readBook(page, "Draw")
  const book = page.getByRole("dialog"), where = book.locator("[aria-live]").last()
  const { width, height } = page.viewportSize()
  await page.mouse.move(width / 2 + 500, height / 2); await page.mouse.down(); await page.mouse.move(width / 2 + 200, height / 2, { steps: 8 })
  is("a page follows the mouse", await soon(page, async () => (await book.locator("[class*=strip]").count()) > 0))
  await page.mouse.move(width / 2 - 300, height / 2, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(1100)
  is("and lies down on the other side", /2 and 3/.test(await where.innerText()), await where.innerText())
  await page.mouse.move(width / 2 + 500, height / 2); await page.mouse.down(); await page.mouse.move(width / 2 + 440, height / 2, { steps: 6 }); await page.waitForTimeout(200); await page.mouse.up(); await page.waitForTimeout(1100)
  is("a page let go early falls back", /2 and 3/.test(await where.innerText()), await where.innerText())
  await book.getByRole("button", { name: /^Chapter 6/ }).click(); await page.waitForTimeout(1200)
  is("a tab goes to its chapter", /Add motion/.test(await book.locator("[class*=paper]").allInnerTexts().then((t) => t.join())))
  for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowLeft")
  await page.waitForTimeout(1300); is("fast keys end at the first page", /^Page 1 of/.test(await where.innerText()), await where.innerText())
  await book.getByRole("button", { name: /^Copy command/ }).click(); is("the command inside copies", await soon(page, async () => (await clip(page)).endsWith("--skill larpcons-draw")), await clip(page))
  await open("/skills#larpcons-review"); is("a link can open a book", await soon(page, async () => (await page.getByRole("dialog").getByRole("heading", { name: "Review", exact: true }).count()) === 1))
})
await part("bookcalm", { reducedMotion: "reduce", viewport: { width: 390, height: 844 } }, async (page, open) => {
  await open("/skills"); await readBook(page, "Motion"); const where = page.getByRole("dialog").locator("[aria-live]").last()
  await page.getByRole("button", { name: "Next page" }).click(); is("pages change without turning", /^Page 2/.test(await where.innerText()) && (await page.locator("[class*=strip]").count()) === 0)
  const paper = await page.getByRole("dialog").locator("[class*=paper]").first().boundingBox(); is("one page fits a phone", paper.x >= 0 && paper.x + paper.width <= 391, paper)
})

await part("splash", {}, async (page) => {
  const state = () => page.evaluate(() => document.documentElement.dataset.splash)
  await page.goto(base + "/", { waitUntil: "commit" })
  is("the opening screen shows first", await soon(page, async () => (await state()) === "" && (await page.locator("#splash").isVisible()), 1500))
  is("it lifts by itself", await soon(page, async () => (await state()) === undefined, 5000)); is("and is gone", !(await page.locator("#splash").isVisible()))
  await page.reload(); is("once per visit", (await state()) === undefined)
  await page.goto(base + "/icons?splash", { waitUntil: "commit" }); await page.waitForTimeout(500); await page.keyboard.press("Shift"); await page.waitForTimeout(60)
  is("any key skips it", (await state()) === "open", await state())
})
await part("splashcalm", { reducedMotion: "reduce" }, async (page) => {
  await page.goto(base + "/?splash", { waitUntil: "commit" }); is("no opening screen with less motion", (await page.evaluate(() => document.documentElement.dataset.splash)) === undefined)
})

await part("phone", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, async (page, open) => {
  await open("/icons")
  await page.getByRole("button", { name: "bell", exact: true }).tap(); await page.waitForTimeout(700)
  const sheet = page.getByRole("dialog")
  is("tapping an icon opens its card", await sheet.isVisible())
  const box = await sheet.boundingBox()
  is("the card fits the screen", box && box.y >= 0 && box.x >= 0 && box.width <= 391, box)
  await page.keyboard.press("Escape"); await page.waitForTimeout(600)
  is("Escape closes the card", (await sheet.count()) === 0)
  await page.getByRole("button", { name: "Open menu" }).tap(); await page.waitForTimeout(350)
  await page.getByRole("dialog").getByRole("link", { name: "Motion" }).tap()
  await page.waitForURL("**/motion")
  is("menu goes to the page and closes", await soon(page, async () => (await page.getByRole("dialog").count()) === 0))
})

await part("motion", {}, async (page, open) => {
  await open("/motion/number-roll")
  await page.getByRole("button", { name: "Add 1,275" }).click(); await page.waitForTimeout(900)
  is("number is readable to screen readers", /2,273/.test(await page.locator("main").first().evaluate((m) => m.innerHTML)))
  await open("/motion/sheet")
  const button = page.getByRole("button", { name: "Open the sheet" }).first()
  await button.click(); await page.waitForTimeout(700)
  const box = await page.getByRole("dialog").boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + 14); await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2, box.y + 120, { steps: 5 }); await page.mouse.move(box.x + box.width / 2, box.y + 320, { steps: 5 }); await page.mouse.up()
  await page.waitForTimeout(800)
  is("dragging down closes the sheet", (await page.getByRole("dialog").count()) === 0)
  is("focus returns to the button", (await page.evaluate(() => document.activeElement?.textContent)) === "Open the sheet", await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 120)))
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
  "command-menu": async (page, is, main) => {
    await page.keyboard.press("Control+k"); const menu = page.getByRole("dialog"); is("ctrl k opens it", await menu.isVisible()); const field = menu.getByRole("combobox")
    is("the field has focus", await field.evaluate((el) => el === document.activeElement)); await page.keyboard.type("remove"); is("other words find it too", await menu.getByRole("option", { name: "Move to trash" }).isVisible()); await page.keyboard.press("Enter")
    is("enter runs it", await soon(page, () => main.getByText("You chose “Move to trash”").isVisible())); await main.getByRole("combobox").fill("zzz"); is("nothing found says so", await main.getByText("Nothing for “zzz”").isVisible())
  },
  "toast-stack": async (page, is, main) => {
    const more = main.getByRole("button", { name: "Show a message" }); for (let i = 0; i < 3; i++) await more.click()
    is("messages arrive", await soon(page, () => main.getByText("Draft deleted").first().isVisible())); const undo = main.getByRole("button", { name: "Undo" }); await undo.focus(); await page.keyboard.press("Enter")
    is("undo answers with a new message", await soon(page, () => main.getByText("Draft is back").first().isVisible())); is("and the old one leaves", await soon(page, async () => (await main.getByRole("button", { name: "Dismiss: Draft deleted" }).count()) === 0))
  },
  dock: async (page, is, main) => {
    const app = (name) => main.getByRole("button", { name })
    is("unread is part of the name", await app("Mail, 3 new").isVisible()); await app("Settings").click(); is("opening one lights it", (await app("Settings").getAttribute("aria-pressed")) === "true")
    await page.mouse.move(2, 2); is("and it goes back to size", await soon(page, async () => (await app("Settings").boundingBox()).width < 48, 3000))
  },
  "morph-tabs": async (page, is, main) => {
    const tab = (name) => main.getByRole("tab", { name })
    await tab("Day").focus(); await page.keyboard.press("ArrowRight"); await page.keyboard.press("Enter"); is("keys change tabs", await soon(page, async () => (await tab("Week").getAttribute("aria-selected")) === "true"))
    is("and the panel follows", await main.getByText("38,940").first().isVisible())
    await page.waitForTimeout(900); if (page.viewportSize().width > 400) is("the metal stretches on its way", await soon(page, () => page.evaluate(async () => { const rect = document.querySelector("main svg g rect"), w = () => rect.getBoundingClientRect().width, rest = w(); let most = rest; [...document.querySelectorAll("main [role=tab]")].at(-1).click(); for (let i = 0; i < 40; i++) { await new Promise(requestAnimationFrame); most = Math.max(most, w()) } document.querySelectorAll("main [role=tab]")[1].click(); await new Promise((done) => setTimeout(done, 900)); return most > rest * 1.1 }), 9000))
    is("the metal lands under the word", await soon(page, async () => { const [a, b] = [await main.locator("svg g rect").first().boundingBox(), await tab("Week").boundingBox()]; return Math.abs(a.x + a.width / 2 - b.x - b.width / 2) < 2 }, 3000))
  },
  "icon-morph": async (page, is, main) => {
    const big = main.getByRole("button", { name: /Show the next icon/ }), shape = () => big.locator("path").last().getAttribute("d"), first = await shape()
    await big.press("Enter"); is("it changes shape", await soon(page, async () => (await shape()) !== first)); await page.waitForTimeout(1600); const star = await shape(); is("and ends on the exact icon", /C/.test(star))
    for (const n of ["bell", "lock", "pause"]) await main.getByRole("button", { name: n, exact: true }).click(); await page.waitForTimeout(1600); is("quick changes end well", /C/.test(await shape()) && !(await shape()).includes("NaN"))
  },
  bellows: async (page, is, main) => {
    const bar = (n) => main.getByRole("button", { name: n }), tall = (n) => main.getByRole("region", { name: n, includeHidden: true }).evaluate((el) => el.getBoundingClientRect().height)
    await bar("Can I send it back?").press("Enter"); is("one opens", await soon(page, async () => (await tall("Can I send it back?")) > 100)); is("the other closes", await soon(page, async () => (await tall("When will it arrive?")) < 3))
    await page.waitForTimeout(1200); is("only real text is left", (await main.locator("[role=region] [aria-hidden=true]").filter({ hasText: "30 days" }).count()) === 0)
    await bar("Can I send it back?").click(); is("and closes", await soon(page, async () => (await tall("Can I send it back?")) < 3))
  },
  "folding-form": async (page, is, main) => {
    const field = (n) => main.getByLabel(n, { exact: true })
    await main.getByRole("button", { name: "Next" }).first().click(); is("an empty field is explained", await soon(page, () => main.getByText("Add your name").isVisible()))
    await field("Name").fill("Sean O'Brien"); await field("Name").press("Enter"); is("it folds and keeps the answer", await soon(page, () => main.getByRole("button", { name: /You.*Sean O'Brien/ }).isVisible()))
    is("the next field is ready", await soon(page, () => field("Email").evaluate((el) => el === document.activeElement))); await page.keyboard.type("sean@"); await page.keyboard.press("Enter"); is("a half email is caught", await soon(page, () => main.getByRole("alert").filter({ hasText: "looks unfinished" }).isVisible()))
    await field("Email").fill(" Sean@Mail.example "); await page.keyboard.press("Enter"); is("emails are tidied", await soon(page, () => main.getByRole("button", { name: /Reply to.*sean@mail.example/ }).isVisible()))
    await field("Message").fill("Hello"); await page.keyboard.press("Enter"); is("it is sent", await soon(page, () => main.getByText("Sent. Thank you.").first().isVisible()))
  },
  "price-tag": async (page, is, main) => {
    const radio = (name) => main.getByRole("radio", { name })
    await radio("Monthly").focus(); await page.keyboard.press("ArrowRight"); is("an arrow key turns it over", await soon(page, async () => (await radio("Yearly").getAttribute("aria-checked")) === "true"))
    is("and says the saving", await main.getByText(/Save 25%/).first().isVisible()); await radio("Monthly").click(); is("and back", (await radio("Monthly").getAttribute("aria-checked")) === "true")
  },
  "star-sticker": async (page, is, main) => {
    const bar = main.getByRole("button", { name: /Star on GitHub/ }), box = await main.locator("canvas").boundingBox(), k = box.width / 320
    await sweep(page, box.x + 130 * k, box.y + 120 * k, box.x + 150 * k, box.y + 108 * k); await page.waitForTimeout(400); is("a small pull lies down again", (await bar.getAttribute("aria-pressed")) === "false")
    await sweep(page, box.x + 130 * k, box.y + 120 * k, box.x + 220 * k, box.y + 20 * k); is("a long pull sticks it on", await soon(page, async () => (await bar.getAttribute("aria-pressed")) === "true")); is("and counts it", (await bar.getAttribute("aria-label")).includes("2,490"))
    await bar.press("Enter"); is("and off again", (await bar.getAttribute("aria-pressed")) === "false")
  },
  "photo-month": async (page, is, main) => {
    const photo = (d) => main.getByRole("button", { name: new RegExp(`, ${d} Sep`) }), wide = (d) => photo(d).evaluate((el) => el.getBoundingClientRect().width)
    await photo(16).press("Enter"); is("a photo lifts", await soon(page, async () => (await wide(16)) > 190)); await page.keyboard.press("ArrowRight"); is("the arrow keys go on", await soon(page, async () => (await wide(27)) > 190 && (await wide(16)) < 70))
    await page.keyboard.press("Escape"); is("Escape puts it back", await soon(page, async () => (await wide(27)) < 70))
  },
  "party-popper": async (page, is, main) => {
    const ring = main.getByRole("button", { name: /^Celebrate/ }), paper = () => main.locator("canvas").evaluate((c) => { if (!c.width) return 0; const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 30) n++; return n })
    const calm = await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)
    await ring.press("Enter"); await page.waitForTimeout(700); is(calm ? "no paper when motion is reduced" : "paper flies", calm ? !(await page.locator("main canvas").evaluate((c) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; return d.some((v) => v) })) : (await paper()) > 300)
    if (!calm) is("and is cleared away", await soon(page, async () => (await paper()) < 5, 9000))
  },
  "fountain-pen": async (page, is, main) => {
    const pad = main.getByRole("img", { name: /signature field|Signed/ }), box = await pad.boundingBox(), dark = () => main.locator("canvas").first().evaluate((c) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++; return n })
    await sweep(page, box.x + 60, box.y + 60, box.x + 200, box.y + 100); is("drawing leaves ink", await soon(page, async () => (await dark()) > 200)); is("it counts as signed", await main.getByRole("img", { name: "Signed" }).isVisible())
    await main.getByRole("button", { name: "Clear" }).click(); is("clear empties it", (await dark()) === 0)
    await main.getByRole("button", { name: "Type instead" }).click(); await main.getByLabel("Your name").fill("Lola O'Brien"); is("or type your name", await main.getByText("Lola O'Brien").isVisible()); await main.getByRole("button", { name: "Draw" }).click()
  },
  "folding-map": async (page, is, main) => {
    await main.getByRole("button", { name: "Next stop" }).press("Enter"); is("next stop moves on", await soon(page, () => main.getByRole("button", { name: /^Fern Park/, pressed: true }).isVisible()))
    await page.waitForTimeout(900); await main.getByRole("button", { name: /^Hill view/ }).click(); is("a pin can be pressed", await soon(page, () => main.getByRole("button", { name: /^Hill view/, pressed: true }).isVisible()))
    await main.getByRole("button", { name: "Fold", exact: true }).click(); is("it folds", await soon(page, () => main.getByText("4 stops").isVisible())); is("folded pins are out of reach", (await main.getByRole("button", { name: /^Hill view/ }).count()) === 0)
    await main.getByRole("button", { name: "Unfold" }).click(); is("and opens where you were", await soon(page, () => main.getByRole("button", { name: /^Hill view/, pressed: true }).isVisible()))
  },
  "air-tube": async (page, is, main) => {
    const pick = main.getByLabel("Choose a file", { exact: true })
    await pick.setInputFiles({ name: "Report.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(240000) })
    is("a chosen file sets off", await soon(page, () => main.getByRole("button", { name: "Cancel" }).isVisible())); await main.getByRole("button", { name: "Cancel" }).click()
    is("cancel brings it back", await soon(page, () => main.getByText("Drop a file here").first().isVisible()))
    await pick.setInputFiles({ name: "Report.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(240000) }); is("it arrives", await soon(page, () => main.getByText("240 KB, sent").isVisible(), 9000))
    is("the capsule is in the box", await soon(page, async () => Number(await main.locator("svg g[data-at]").getAttribute("data-at")) > 0.97))
  },
  "prism-sign": async (page, is, main) => {
    const sign = main.getByRole("button", { name: /Show the next message/ }), front = () => sign.getAttribute("aria-label")
    is("starts on the first message", (await front()).startsWith("Half price"))
    await sign.press("Enter"); is("a press turns it", await soon(page, async () => (await front()).startsWith("Open late"))); await page.waitForTimeout(1700)
    // Every slat must face you squarely, or the poster has gaps.
    is("every slat lands flat", await sign.evaluate((el) => [...el.querySelectorAll("span")].filter((n) => /rotateY/.test(n.style.transform) && !/translateZ/.test(n.style.transform)).every((n) => Math.abs((parseFloat(n.style.transform.match(/rotateY\((-?[\d.]+)/)[1]) / 120) % 1) < 0.01)))
    await sign.click(); await sign.click(); await sign.click(); is("quick presses still add up", await soon(page, async () => (await front()).startsWith("Open late")))
  },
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
    await link.focus()
    is("focus lifts the slabs above", await soon(page, async () => (await top.evaluate((el) => el.style.transform)) !== before))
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
    await drag(page, corner, -24, -18); await page.waitForTimeout(700)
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
  cassette: async (page, is, main) => {
    await main.getByRole("button", { name: /Play/ }).click()
    is("plays", await soon(page, () => main.getByRole("button", { name: "Pause" }).isVisible()))
    is("time moves", await soon(page, () => main.getByText("0:01").isVisible()))
    await main.getByRole("slider").focus(); await page.keyboard.press("End")
    is("stops at the end", await soon(page, () => main.getByRole("button", { name: /Play/ }).isVisible()))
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
  "wind-timer": async (page, is, main) => {
    const dial = main.getByRole("slider")
    await dial.focus(); await page.keyboard.press("Home"); for (let i = 0; i < 2; i++) await page.keyboard.press("ArrowUp")
    is("arrow keys wind it", (await dial.getAttribute("aria-valuenow")) === "2")
    await main.getByRole("button", { name: "Start" }).click(); is("ends on time", await soon(page, () => main.getByText("Done", { exact: true }).isVisible(), 4000))
    const b = await dial.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + 20); await page.mouse.down(); await page.mouse.move(b.x + b.width - 20, b.y + b.height / 2, { steps: 12 }); await page.mouse.up()
    is("a quarter turn is 15", ["14", "15"].includes(await dial.getAttribute("aria-valuenow")), await dial.getAttribute("aria-valuenow"))
    is("letting go starts it", await main.getByRole("button", { name: "Pause" }).isVisible())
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
    for (const slug of mine.filter((s) => !["wind-timer", "slab-stack"].includes(s))) { await open(`/motion/${slug}`); await OBJECTS[slug](page, (name, ...rest) => is(`calm ${slug}: ${name}`, ...rest), page.locator("main")) }
  })
}
await part("wall", {}, async (page, open) => {
  await open("/motion?group=pickers")
  const cells = page.locator("main ul > li:has(a[href^='/motion/'])")
  is("a group can be linked to", (await soon(page, async () => (await cells.count()) < 15)), await cells.count())
  await page.getByRole("button", { name: "All", exact: true }).click(); is("All shows 41", (await cells.count()) === 41, await cells.count())
  for (const width of [1440, 1024, 768]) {
    await page.setViewportSize({ width, height: 900 }); await page.waitForTimeout(250)
    const faults = await cells.evaluateAll((all) => { const r = all.map((c) => c.getBoundingClientRect()), hit = r.filter((a, i) => r.some((b, k) => k > i && a.x < b.right - 1 && b.x < a.right - 1 && a.y < b.bottom - 1 && b.y < a.bottom - 1)).length; const ends = [...new Set(r.map((a) => Math.round(a.x)))].map((x) => Math.round(Math.max(...r.filter((a) => Math.round(a.x) === x).map((a) => a.bottom)))); return { hit, ends } })
    is(`${width}: no cell covers another`, faults.hit === 0, faults); is(`${width}: columns end on one line`, Math.max(...faults.ends) - Math.min(...faults.ends) < 2, faults.ends)
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.getByRole("searchbox").fill("coffee"); await page.waitForTimeout(200); is("search finds the coffee card", await page.getByRole("link", { name: /Punch card/ }).first().isVisible())
  await page.getByRole("searchbox").fill("zzz"); await page.getByRole("button", { name: "Show all 41" }).click(); is("empty search offers a way back", (await cells.count()) === 41)
  for (let y = 0; y < 14; y++) { await page.mouse.wheel(0, 500); await page.waitForTimeout(120) }
})

// The library page plays by itself, and stops for the person using it.
const front = (page) => page.locator("[aria-label=Today] [aria-current=true]").innerText()
await part("play", { viewport: { width: 1440, height: 1500 } }, async (page, open) => {
  await open("/motion"); await page.mouse.move(700, 120); await page.locator("[aria-label=Today]").scrollIntoViewIfNeeded()
  const first = await front(page); is("cells play by themselves", await soon(page, async () => (await front(page)) !== first, 8000))
  await page.getByRole("button", { name: "Pause", exact: true }).first().click(); const held = await front(page); await page.waitForTimeout(3500); is("Pause stops them", (await front(page)) === held)
  await page.getByRole("button", { name: "Play", exact: true }).first().click(); await page.mouse.move(700, 120); await page.locator("[aria-label=Today]").scrollIntoViewIfNeeded(); is("Play starts them again", await soon(page, async () => (await front(page)) !== held, 8000))
  await page.locator("[aria-label=Today]").hover(); const mine = await front(page); await page.waitForTimeout(3500); is("a cell waits while you point at it", (await front(page)) === mine)
})
await part("playcalm", { reducedMotion: "reduce", viewport: { width: 1440, height: 1500 } }, async (page, open) => {
  await open("/motion"); await page.locator("[aria-label=Today]").scrollIntoViewIfNeeded(); const first = await front(page); await page.waitForTimeout(4500); is("nothing plays with less motion", (await front(page)) === first)
})

await browser.close()
console.log(failed ? `\n${failed} failed` : "\nAll passed")
process.exit(failed ? 1 : 0)
