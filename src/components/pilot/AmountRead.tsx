"use client"

import { useState } from "react"
import { applyAmountChoice } from "@/lib/amount-input"
import type { AmountChoice } from "@/lib/amount-input"
import type { AmountReadText, ParsedAmount } from "@/lib/ui-text"
import { PV, MONO } from "./palette"

// The typed amount as the page uses it (task D1-2). "1,000" and "1.000" are
// read the page's way; until the reader picks one of the two readings, the
// question stays next to the field. A choice holds for exactly that text:
// typing again asks again.
// `settle(raw, canonical)`: a reading already known, e.g. a shared link's
// amount shown in the page's format ("12.345" → "12,345" on a comma page).
export function useAmountChoice(raw: string, parsed: ParsedAmount): { parsed: ParsedAmount; ask: boolean; choose: (canonical: string) => void; settle: (raw: string, canonical: string) => void } {
  const [choice, setChoice] = useState<AmountChoice | null>(null)
  const settle = (r: string, canonical: string) => setChoice({ raw: r, canonical })
  const choose = (canonical: string) => setChoice({ raw, canonical })
  return { ...applyAmountChoice(raw, parsed, choice), choose, settle }
}

interface AmountReadoutProps {
  id: string // the field's aria-describedby target
  raw: string
  parsed: ParsedAmount
  ask: boolean
  onChoose: (canonical: string) => void
  code: string
  text: AmountReadText
}

// Under the amount field: "= 1.000 USD", and for "1,000" / "1.000" the two
// readings to pick from. Nothing while the field is empty or invalid (the
// field's own message says why).
export function AmountReadout({ id, raw, parsed, ask, onChoose, code, text: t }: AmountReadoutProps) {
  if (!parsed.ok || raw.trim() === "") return null
  const options = parsed.alternative ? [parsed.canonical, parsed.alternative.canonical] : []
  return (
    <div id={id} className="flex flex-col gap-1.5">
      <p className="text-xs" style={{ ...MONO, color: PV.dim }}>{t.read(parsed.canonical, code)}</p>
      {ask && (
        <div role="group" aria-label={t.which} className="flex flex-wrap items-center gap-2">
          <span className="text-xs" style={{ color: PV.text }}>{t.which}</span>
          {options.sort((a, b) => Number(a) - Number(b)).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === parsed.canonical}
              onClick={() => onChoose(c)}
              className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 rounded-xl text-sm"
              style={{
                ...MONO,
                background: c === parsed.canonical ? PV.selectedFill : PV.raised,
                color: c === parsed.canonical ? "#FFFFFF" : PV.text,
                border: `1px solid ${c === parsed.canonical ? PV.selectedFill : PV.border}`,
              }}
            >
              {t.option(c, code)}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
