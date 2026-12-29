/** Order and height of every cell on the library page. The height fits the object, so no two rows line up. Heights go in steps of 4. */
export const WALL: [slug: string, height: number][] = [
  ["billfold", 540], ["send-money", 540], ["cassette", 440],
  ["zipper", 400], ["folding-map", 460], ["party-popper", 540],
  ["dock", 340], ["prism-sign", 420], ["combo-lock", 460],
  ["daylight-clock", 560], ["foil-cards", 400], ["air-tube", 500],
  ["wind-timer", 500], ["photo-month", 500], ["shredder", 460],
  ["storage-tank", 460], ["peel-note", 340], ["envelope", 460],
  ["command-menu", 540], ["patch-cable", 400], ["price-tag", 540],
  ["star-sticker", 400], ["window-weather", 560], ["morph-tabs", 340],
  ["fountain-pen", 400], ["toast-stack", 452], ["folding-form", 540],
  ["punch-card", 420], ["ferro-button", 340], ["window-seat", 620],
  ["icon-morph", 440], ["bellows", 480], ["cookie-jar", 580],
  ["tear-ticket", 340], ["thumbwheel", 400], ["swatch-fan", 520],
  ["slab-stack", 600], ["number-roll", 320], ["sheet", 260],
  ["copy-button", 260], ["skeleton-swap", 320],
]

export type Spot = { col: number; top: number; height: number }

/** Puts each cell in the shortest column, then stretches the last ones so every column ends on the same line. */
export function pack(heights: number[], columns: number, gap: number): Spot[] {
  const ends = Array<number>(columns).fill(0)
  const spots = heights.map((height) => {
    const col = ends.indexOf(Math.min(...ends))
    const spot = { col, top: ends[col]!, height }
    ends[col]! += height + gap
    return spot
  })
  const bottom = Math.max(...ends)
  ends.forEach((end, col) => {
    const mine = spots.filter((s) => s.col === col)
    // Long columns share the difference between their last three cells. A filtered wall with a big gap keeps it.
    const share = mine.slice(-3)
    const extra = bottom - end
    if (!extra || !share.length || extra > share.length * 110) return
    const each = Math.floor(extra / share.length / 4) * 4
    share.forEach((s, i) => {
      s.top += each * i
      s.height += i === share.length - 1 ? extra - each * (share.length - 1) : each
    })
  })
  return spots
}
