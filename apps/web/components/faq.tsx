import { Icon } from "@/components/glyph"

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="border-t">
      {items.map(([question, answer]) => (
        <details key={question} className="faq group border-b">
          <summary className="flex min-h-16 list-none items-center justify-between gap-6 py-4 text-[17px] font-medium transition-colors hover:text-muted-foreground [&::-webkit-details-marker]:hidden">
            {question}
            <span className="shrink-0 transition-transform duration-300 ease-out group-open:rotate-45"><Icon name="plus" live={false} /></span>
          </summary>
          <p className="max-w-[62ch] pb-6 text-muted-foreground">{answer}</p>
        </details>
      ))}
    </div>
  )
}
