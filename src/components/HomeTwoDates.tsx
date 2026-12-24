"use client"

import { useState } from "react"
import { TwoDatesTool } from "@/components/pilot/TwoDatesTool"
import { PV } from "@/components/pilot/palette"
import { useAmountChoice } from "@/components/pilot/AmountRead"
import { enParseAmount } from "@/lib/amount-en"
import { pairPath } from "@/lib/routes"
import { shareQuery, SHARE_DEFAULT_AMOUNT, EN_LIRA_DATA } from "@/lib/share-state"
import { DEFAULT_CHART_PERIOD } from "@/lib/history"
import type { ChartPeriod } from "@/lib/history"
import type { HistoricalPoint } from "@/lib/types"

interface HomeTwoDatesProps {
  base: string
  target: string
  chart: ChartPeriod[] | null // the page's one view (usePairView): its ten-year start is the first date; null until the pair's series is there
  unavailable: boolean // the series could not be loaded
  current: HistoricalPoint | null // the view's current rate: the tool's "today", the converter's day
  period: string // the chart period selected on the page; travels in the shared link
  firstDay: string // the pair's first ECB publication day (TRY: 2005-01-03)
  builtAt: string
}

// The pair pages' two-dates tool on the home page (task E1, Görev 2), wired as
// PilotPairPageClient wires it: the same defaults, the same first day rule and a
// link to the pair's own page. The dates and the amount stay when the pair
// changes (this component stays while the new pair loads); the tool itself starts afresh for each pair (key), because a rate it
// has loaded for a date belongs to the pair it was loaded for.
export function HomeTwoDates({ base, target, chart, unavailable, current, period, firstDay, builtAt }: HomeTwoDatesProps) {
  const tenYear = chart?.find((p) => p.key === "10y") ?? null
  const defaultDate = tenYear?.requestedStart ?? builtAt.slice(0, 10)
  const [dateChoice, setDate] = useState<string | null>(null)
  const date = dateChoice ?? defaultDate
  const [secondDate, setSecondDate] = useState<string | null>(null)
  const [amount, setAmount] = useState(SHARE_DEFAULT_AMOUNT)
  const field = useAmountChoice(amount, enParseAmount(amount))
  const shareLink = (withAmount: boolean) =>
    pairPath(base, target) +
    shareQuery(
      { amount: withAmount && field.parsed.ok ? field.parsed.canonical : SHARE_DEFAULT_AMOUNT, period, from: date, to: secondDate },
      { period: DEFAULT_CHART_PERIOD, from: defaultDate, latest: current?.date ?? builtAt.slice(0, 10) },
    )
  if (!chart) {
    return (
      <section aria-labelledby="two-dates-heading" className="flex flex-col gap-4 min-h-[26rem]">
        <h2 id="two-dates-heading" className="text-lg font-semibold">Same amount, two dates</h2>
        <p className="text-sm" style={{ color: PV.dim }}>{unavailable ? "Earlier rates are unavailable right now." : "Loading earlier rates…"}</p>
      </section>
    )
  }
  return (
    <TwoDatesTool
      key={`${base}-${target}`}
      base={base}
      target={target}
      defaultRequested={defaultDate}
      defaultUsed={tenYear?.start ?? null}
      date={date}
      onDateChange={setDate}
      secondDate={secondDate}
      onSecondDateChange={setSecondDate}
      amount={amount}
      onAmountChange={setAmount}
      amountField={field}
      shareLink={shareLink}
      sharedNote={null}
      linkDates={null}
      earliest={firstDay}
      earliestNote={base === "TRY" || target === "TRY" ? EN_LIRA_DATA : null}
      currentRate={current?.rate ?? null}
      currentDate={current?.date ?? null}
      builtAt={builtAt}
      onOtherPage
    />
  )
}
