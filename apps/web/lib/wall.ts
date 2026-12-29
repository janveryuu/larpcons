/** Order and height of every cell on the library page. The height fits the object, so no two rows line up. */
export const WALL: [slug: string, height: number][] = [
  ["send-money", 540], ["daylight-clock", 560], ["storage-tank", 460],
  ["foil-cards", 400], ["billfold", 540], ["window-weather", 560],
  ["ferro-button", 340], ["cookie-jar", 580], ["tear-ticket", 340],
  ["swatch-fan", 520], ["window-seat", 620], ["thumbwheel", 400],
  ["patch-cable", 420], ["shredder", 500], ["cassette", 420],
  ["rolodex", 480], ["wind-timer", 460], ["zipper", 380],
  ["matchbox", 440], ["peel-note", 380], ["hourglass", 460],
  ["envelope", 520], ["combo-lock", 460], ["slinky-pager", 340],
  ["toast-stack", 260], ["door-sign", 420], ["punch-card", 420],
  ["slab-stack", 600], ["blinds", 400], ["pull-cord", 480],
  ["hold-button", 280], ["abacus", 460], ["loupe", 380],
  ["rubber-stamp", 480], ["dock", 280], ["typewriter", 420],
  ["day-pad", 480], ["domino-steps", 380], ["metronome", 460],
  ["number-roll", 320], ["pop-up-card", 440], ["morph-tabs", 280],
  ["balance-scale", 440], ["expanding-cards", 440], ["detent-range", 280],
  ["slide-reel", 460], ["sheet", 260], ["line-reveal", 360],
  ["copy-button", 260], ["command-menu", 280], ["skeleton-swap", 320],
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
