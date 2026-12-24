// Running text whose dates (YYYY-MM-DD) stay on one line: a browser may break a
// line after a hyphen ("2026-11-/23"). Same words, each date in a nowrap span.
// Used on the home page (task E1, Görev 2); the pair pages keep their markup
// while the title test runs (task C1).
export function KeepDates({ text }: { text: string }) {
  return text.split(/(\d{4}-\d{2}-\d{2})/).map((part, i) => (i % 2 === 1 ? <span key={i} className="whitespace-nowrap">{part}</span> : part))
}
