import books from "@/lib/generated/books.json"

/** `cloth`, `foil` and `edge` are the book: its cover, what is stamped on it, and the colour of its page edges. */
export const SKILLS = [
  {
    slug: "larpcons-draw",
    name: "Draw",
    job: "Draws a new icon that matches the set.",
    ask: "Draw an icon for an invoice.",
    icon: "edit", cloth: "#e2491d", foil: "#fff1dd", edge: "#ffc23d",
  },
  {
    slug: "larpcons-motion",
    name: "Motion",
    job: "Picks motion that suits the moment, or none at all.",
    ask: "Animate this menu opening.",
    icon: "bolt", cloth: "#1f49c9", foil: "#e6f0ff", edge: "#ff86b8",
  },
  {
    slug: "larpcons-review",
    name: "Review",
    job: "Finds what makes an interface look unfinished.",
    ask: "Review the settings page before I ship it.",
    icon: "eye", cloth: "#0f7a52", foil: "#f2f7dc", edge: "#ff7a45",
  },
] as const
export type Skill = (typeof SKILLS)[number]

export type Block =
  | { kind: "text" | "sub" | "code"; text: string }
  | { kind: "item"; mark: string; text: string }
  | { kind: "table"; head: string[]; rows: string[][] }
export type Chapter = { title: string; blocks: Block[] }
/** The first chapter has no title: it is what the skill says before its first heading. */
export const BOOKS = books as Record<Skill["slug"], Chapter[]>
