import { CopyButton } from "@/components/copy"

/** Plain code with quiet colouring. Runs on the server, so no highlighter reaches the browser. */
const TOKEN = /(\/\*[\s\S]*?\*\/|(?<!:)\/\/[^\n]*|<!--[\s\S]*?-->)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(import|export|from|const|let|function|return|if|else|type|default|async|await|new|for|of|as|true|false|null|undefined)\b/g

function paint(code: string) {
  const out = []
  let last = 0
  for (const m of code.matchAll(TOKEN)) {
    if (m.index > last) out.push(code.slice(last, m.index))
    const tone = m[1] ? "text-muted-foreground italic" : m[2] ? "text-muted-foreground" : "font-semibold"
    out.push(<span key={m.index} className={tone}>{m[0]}</span>)
    last = m.index + m[0].length
  }
  out.push(code.slice(last))
  return out
}

export function Code({ code, title, tall }: { code: string; title?: string; tall?: boolean }) {
  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <div className="flex items-center justify-between gap-4 border-b py-1.5 pr-1.5 pl-4">
        <span className="truncate font-mono text-[13px] text-muted-foreground">{title ?? "Code"}</span>
        <CopyButton text={code} kind="bare" className="px-3" />
      </div>
      <pre tabIndex={0} className={`overflow-auto p-4 font-mono text-[13px] leading-[1.65] ${tall ? "max-h-[560px]" : ""}`}>
        <code>{paint(code)}</code>
      </pre>
    </div>
  )
}
