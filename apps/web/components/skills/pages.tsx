"use client"

import { Fragment, type ReactNode } from "react"
import { Command } from "@/components/copy"
import { LiveIcon } from "@/components/live-icon"
import invoice from "@/lib/generated/invoice.json"
import { useRound } from "@/lib/look"
import { SITE } from "@/lib/site"
import { BOOKS, type Block, type Skill } from "@/lib/skills"

/** `code` and **bold** inside a line */
function Line({ text }: { text: string }) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((bit, i) => (
    <Fragment key={i}>
      {bit.startsWith("`") ? <code className="rounded-[3px] bg-black/7 px-[0.28em] py-[0.08em] font-mono text-[0.86em] [overflow-wrap:anywhere]">{bit.slice(1, -1)}</code>
        : bit.startsWith("**") ? <strong className="font-semibold">{bit.slice(2, -2)}</strong> : bit}
    </Fragment>
  ))
}

export type Piece = Block | { kind: "title"; number: number; text: string } | { kind: "plate" }

/** One piece of a page. Space is padding, never margin, so its measured height is all of it. */
export function PieceView({ piece, first }: { piece: Piece; first?: boolean }) {
  switch (piece.kind) {
    case "title":
      return (
        <div className={first ? "pb-[1.1em]" : "pt-[1.9em] pb-[0.9em]"}>
          <h3 className="display grid grid-cols-[auto_1fr] items-baseline gap-[0.42em] text-[1.85em] leading-[1.06] tracking-[-0.02em]"><span style={{ color: "var(--cloth)" }}>{piece.number}</span>{piece.text}</h3>
        </div>
      )
    case "sub": return <p className={`pb-[0.3em] font-semibold ${first ? "" : "pt-[0.55em]"}`}><Line text={piece.text} /></p>
    case "text": return <p className="pb-[0.8em]"><Line text={piece.text} /></p>
    case "item": return <p className="grid grid-cols-[1.25em_1fr] pb-[0.5em]"><span aria-hidden className="tabular-nums" style={{ color: "var(--cloth)" }}>{piece.mark || "–"}</span><span className="min-w-0"><Line text={piece.text} /></span></p>
    case "code": return <div className="pb-[0.9em]"><pre className="overflow-x-auto rounded-[4px] bg-black/6 px-[1em] py-[0.8em] font-mono text-[0.76em] leading-[1.6] whitespace-pre-wrap [overflow-wrap:anywhere]"><code>{piece.text}</code></pre></div>
    case "table":
      return (
        <div className="pb-[0.9em]">
          <table className="w-full border-collapse text-[0.88em] leading-[1.4]">
            <thead><tr>{piece.head.map((h, i) => <th key={i} className="border-b border-black/60 pr-[0.8em] pb-[0.35em] text-left align-bottom font-semibold last:pr-0">{h}</th>)}</tr></thead>
            <tbody>{piece.rows.map((row, i) => <tr key={i}>{row.map((cell, k) => <td key={k} className="border-b border-black/14 py-[0.5em] pr-[0.8em] align-top last:pr-0"><Line text={cell} /></td>)}</tr>)}</tbody>
          </table>
        </div>
      )
    case "plate": return <Plate />
  }
}

function Plate() {
  const parts = invoice.drawings[Math.round(useRound() / 10)]!
  return (
    <div className="grid justify-items-center gap-[1.4em] pt-[0.4em]">
      <div className="w-[46%]" style={{ color: "var(--cloth)" }}><LiveIcon parts={parts} /></div>
      <ul className="w-full font-mono text-[0.78em] leading-[1.9]">
        {invoice.lines.map((line, i) => <li key={line} className={i === invoice.lines.length - 1 ? "pt-[0.6em] font-semibold" : ""}><span style={{ color: "var(--cloth)" }}>{i === invoice.lines.length - 1 ? "PASS" : " ok "}</span> {line}</li>)}
      </ul>
    </div>
  )
}

/** Everything after the title and contents pages, in order */
export function piecesOf(skill: Skill): Piece[] {
  const [, ...rest] = BOOKS[skill.slug]
  const all: Piece[] = rest.flatMap((c, i) => [{ kind: "title" as const, number: i + 1, text: c.title }, ...c.blocks])
  if (skill.slug === "larpcons-draw") all.push({ kind: "title", number: rest.length + 1, text: "What the checker prints" }, { kind: "plate" })
  return all
}

/** Fills pages from top to bottom. A chapter only shares a page when all of it fits, and a heading never ends one. */
export function paginate(pieces: Piece[], heights: number[], room: number): number[][] {
  const pages: number[][] = []
  let used = Infinity
  const until = (from: number): number => { let to = from + 1; while (to < pieces.length && pieces[to]!.kind !== "title") to++; return to }
  pieces.forEach((piece, i) => {
    const sum = (a: number, b: number): number => heights.slice(a, b).reduce((x, y) => x + y, 0)
    const need = piece.kind === "title" ? sum(i, until(i)) : piece.kind === "sub" ? sum(i, i + 2) : heights[i]!
    if (used + need > room) { pages.push([]); used = 0 }
    pages.at(-1)!.push(i)
    used += heights[i]!
  })
  return pages
}

export function TitlePage({ skill }: { skill: Skill }) {
  return (
    <div className="flex h-full flex-col">
      <p className="display text-[4.4em] leading-[0.95] tracking-[-0.03em]" style={{ color: "var(--cloth)" }}>{skill.name}</p>
      <p className="pt-[0.9em] text-[1.2em] leading-[1.4]">{skill.job}</p>
      <div className="pt-[1.2em]">{BOOKS[skill.slug][0]!.blocks.map((b, i) => <PieceView key={i} piece={b} first />)}</div>
      <div className="mt-auto grid grid-cols-[minmax(0,1fr)] gap-[0.7em]">
        <p>Install it, then ask: “{skill.ask}”</p>
        <div data-theme="light" className="text-foreground"><Command text={`npx skills add ${SITE.repo} --skill ${skill.slug}`} /></div>
      </div>
    </div>
  )
}

export function Contents({ skill, chapters, onPick, small }: { small: boolean; skill: Skill; chapters: { number: number; text: string; page: number }[]; onPick: (page: number) => void }): ReactNode {
  return (
    <div className="flex h-full flex-col overflow-y-auto [scrollbar-width:none]">
      <p className="display pb-[0.9em] text-[1.85em] leading-none tracking-[-0.02em]">Contents</p>
      <ol className="border-t border-black/14">
        {chapters.map((c) => (
          <li key={c.number} className="border-b border-black/14">
            <button type="button" onClick={() => onPick(c.page)} className="grid min-h-11 w-full grid-cols-[1.6em_1fr_auto] items-center text-left transition-colors hover:text-[var(--cloth)]">
              <span style={{ color: "var(--cloth)" }}>{c.number}</span><span>{c.text}</span><span className="tabular-nums">{c.page + 1}</span>
            </button>
          </li>
        ))}
      </ol>
      {small ? null : <a href={`https://github.com/${SITE.repo}/blob/main/skills/${skill.slug}/SKILL.md`} className="mt-auto inline-flex min-h-11 items-end self-start underline decoration-black/35 underline-offset-[0.22em] hover:decoration-black">The same text as a file</a>}
    </div>
  )
}
