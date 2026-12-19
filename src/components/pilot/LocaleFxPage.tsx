"use client"

import { useEffect, useId, useState } from "react"
import { ArrowLeftRight, ChevronDown } from "lucide-react"
import { useConversion } from "@/hooks/useConversion"
import { usePairView } from "@/hooks/usePairView"
import { formatMoney } from "@/lib/format"
import { CURRENCY_MAP } from "@/lib/currencies"
import { readShareState, shareQuery, shareFieldCount, SHARE_DEFAULT_AMOUNT } from "@/lib/share-state"
import type { LinkDates } from "@/lib/share-state"
import { groupedEnglish } from "@/lib/amount-input"
import { DEFAULT_CHART_PERIOD } from "@/lib/history"
import type { PairPageData } from "@/lib/pair-view"
import type { ExchangeRate } from "@/lib/types"
import type { FxPageText } from "@/lib/ui-text"
import { PairChart } from "./PairChart"
import { TwoDatesTool } from "./TwoDatesTool"
import { PilotHistoryTable } from "./PilotHistoryTable"
import { AmountReadout, useAmountChoice } from "./AmountRead"
import { PV, MONO } from "./palette"

export interface LocaleFxPageProps {
  path: string // "/tr/dolar-tl/"
  title: string // the page's H1, first in its left column (task D2-4)
  intro?: React.ReactNode // the sentence under the H1
  base: string
  target: string
  data: PairPageData // build-time series view, rate and first day (build-data.ts getBuildTimePairData)
  builtAt: string
}

// One-pair currency page in a language other than English (tasks C3-3, C7-1):
// Dolar/TL, Euro/TL, Euro/dólar, Dólar/peso mexicano. The same data and
// components as the English pair page (build-time rate, 7-period chart and
// history table in the static HTML; the browser checks for a newer ECB rate),
// in the language's text and formats, handed in by that language's own
// component (TrFxPage, EsFxPage), so a language's words reach only its pages.
// No currency selectors: the page is about one pair; the converter works in
// both directions in place.
// `warning`: what the rate is not, short (not a bank's rate; the country's
// own official rate: FIX, PTAX, Switzerland), always shown; `about`: the
// longer explanation, folded under "Bu kur nedir?" with the rate date;
// `after`: what follows the two-dates tool (the pair's by-year page).
//
// First screen (task D2-4): H1, intro, converter and result, then one line of
// source and date, the warning, the folded explanation and a link down to the
// two-dates tool; on a 390 x 844 phone all of it fits without scrolling. From
// 1024 px that is the left column and the chart the right one; the two-dates
// tool, the by-year link and the history table follow, full width. The HTML
// keeps the reading order: H1 and result first, the chart after them.
export function LocaleFxPage({
  path, title, intro, base, target, data, builtAt, text: t, warning, about, after,
}: LocaleFxPageProps & { text: FxPageText; warning: React.ReactNode; about: React.ReactNode; after?: React.ReactNode }) {
  const id = useId()
  const serverRate: ExchangeRate | null = data.rate ? { base, date: data.rate.date, rates: { [target]: data.rate.rate } } : null

  // Converter: "1 dolar = … TL", or the other way round after the swap.
  const [amount, setAmount] = useState("1")
  const [reversed, setReversed] = useState(false)
  // read in the page's number format, with the reader's pick for "1,000" (task D1-2)
  const field = useAmountChoice(amount, t.parseAmount(amount))
  const parsed = field.parsed
  const value = parsed.ok ? parsed.value : null
  const amountError = parsed.ok ? null : parsed.error
  const conv = useConversion(base, target, { initialFx: serverRate, amount: 1 })
  const forThisPair = conv.base === base && conv.quote === target
  // One day for every part of the page (task D1-1): the converter, the chart,
  // the table and the two-dates tool's "today" all come from this view.
  const latest = forThisPair && conv.rate !== null && conv.fxDate ? { date: conv.fxDate, rate: conv.rate } : null
  const view = usePairView(base, target, data, latest)
  const rate = view.current?.rate ?? null
  const fxDate = view.current?.date ?? null
  const stale = forThisPair && conv.status === "stale"
  const from = reversed ? target : base
  const to = reversed ? base : target
  const result = value !== null && rate !== null ? (reversed ? value / rate : value * rate) : null
  const resultText = result !== null ? t.money(formatMoney(result, CURRENCY_MAP[to]?.decimals ?? 2), to) : "—"

  // Chart and two-dates tool, with the English page's share link rules
  // (share-state.ts); the amount travels in English form ("1000.5").
  const chart = view.chart
  const tenYear = chart?.find((p) => p.key === "10y") ?? null
  const defaultThenDate = tenYear?.requestedStart ?? builtAt.slice(0, 10)
  const [period, setPeriod] = useState(DEFAULT_CHART_PERIOD)
  // null: the default (ten years before the page's day), which moves with it
  const [thenChoice, setThenDate] = useState<string | null>(null)
  const thenDate = thenChoice ?? defaultThenDate
  const [secondDate, setSecondDate] = useState<string | null>(null)
  const [twoDatesAmount, setTwoDatesAmount] = useState(SHARE_DEFAULT_AMOUNT)
  const shareDefaults = { period: DEFAULT_CHART_PERIOD, from: defaultThenDate, periods: (chart ?? []).map((p) => p.key), earliest: data.firstDay }
  // a TRY pair has no date before the new lira (task D1-4)
  const lira = base === "TRY" || target === "TRY"
  const [sharedNote, setSharedNote] = useState<string | null>(null)
  const [linkDates, setLinkDates] = useState<LinkDates | null>(null)
  useEffect(() => {
    const shared = readShareState(window.location.search, { ...shareDefaults, today: new Date().toISOString().slice(0, 10) })
    if (shared.found) {
      const shown = t.amountInput(shared.state.amount)
      setTwoDatesAmount(shown)
      twoField.settle(shown, shared.state.amount) // the link says which reading
      setPeriod(shared.state.period)
      // only what the link fixed; an end it lacks stays the page's default
      if (shared.dates.from) setThenDate(shared.state.from)
      if (shared.dates.to) setSecondDate(shared.state.to)
      setLinkDates(shared.dates)
      setSharedNote(t.sharedLinkNote(shared.dates, shared.ignored, shareFieldCount(window.location.search), shared.early.length ? { fields: shared.early, firstDay: data.firstDay, lira } : null))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- read the address once per page
  }, [data])
  const twoField = useAmountChoice(twoDatesAmount, t.twoDates.parseAmount(twoDatesAmount))
  const twoParsed = twoField.parsed
  // The link to this view, built only when asked for (task D1-5): the view
  // stays in memory while it is edited, the address bar is written only when
  // "Share" is pressed (TwoDatesTool), and the amount goes in only when the
  // person ticks the amount box and it is a valid amount — never the raw
  // text. "Today" travels as the publication day of the rate shown (task D1-3).
  const shareLink = (withAmount: boolean) =>
    path +
    shareQuery(
      { amount: withAmount && twoParsed.ok ? twoParsed.canonical : SHARE_DEFAULT_AMOUNT, period, from: thenDate, to: secondDate },
      { ...shareDefaults, latest: fxDate ?? builtAt.slice(0, 10) },
    )

  return (
    <>
      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-x-10 lg:items-start">
        <div className="flex flex-col gap-6 min-w-0">
          <div className="flex flex-col gap-2">
            <h1 className="text-[28px] sm:text-4xl font-bold leading-tight">{title}</h1>
            {intro && <p className="text-[15px] leading-relaxed" style={{ color: PV.dim }}>{intro}</p>}
          </div>
          <section aria-label={t.converter} className="flex flex-col gap-4">
            <div className="rounded-2xl p-4 sm:p-5 flex flex-col gap-3" style={{ background: PV.surface, border: `1px solid ${PV.border}` }}>
              <label htmlFor={`${id}-amount`} className="text-xs uppercase tracking-widest" style={{ color: PV.faint }}>
                {t.amountLabel(from)}
              </label>
              <div className="flex gap-2">
                <input
                  id={`${id}-amount`}
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  aria-invalid={amountError !== null}
                  aria-describedby={amountError !== null ? `${id}-amount-error` : `${id}-amount-read`}
                  className="w-full min-w-0 rounded-xl px-4 py-3 text-lg focus:outline-none"
                  style={{ ...MONO, background: PV.raised, border: `1px solid ${PV.border}`, color: PV.text }}
                />
                <button
                  type="button"
                  onClick={() => setReversed((r) => !r)}
                  aria-label={t.swap(to, from)}
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-3 rounded-xl"
                  style={{ background: PV.raised, border: `1px solid ${PV.border}`, color: PV.accentText }}
                >
                  <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              {amountError && (
                <p id={`${id}-amount-error`} role="alert" className="text-xs" style={{ color: PV.up }}>{amountError}</p>
              )}
              <AmountReadout id={`${id}-amount-read`} raw={amount} parsed={parsed} ask={field.ask} onChoose={field.choose} code={from} text={t.amountRead} />
            </div>
            <div className="flex flex-col gap-1 min-w-0" aria-live="polite">
              <p className="text-sm" style={{ ...MONO, color: PV.dim }}>
                {/* what the page read, in its format, not the raw text (task D1-2) */}
                {parsed.ok ? t.chart.number(groupedEnglish(parsed.canonical)) : "—"} {t.name(from)} =
              </p>
              <p className="text-[38px] sm:text-[52px] leading-tight font-semibold break-words" style={{ ...MONO, color: PV.text }}>
                {resultText}
              </p>
              {rate !== null && (
                <p className="text-sm" style={{ ...MONO, color: PV.dim }}>
                  {t.rateLabel(base, target, rate)} · {t.rateLabel(target, base, 1 / rate)}
                </p>
              )}
            </div>
            {stale && (
              <p role="status" className="text-sm" style={{ color: PV.up }}>
                {t.saved}
              </p>
            )}
          </section>

          {/* Where the figure comes from, in one line; what it is not, always shown (the reader will
              compare it with the bank's rate); the way down to the two-dates tool (in the first
              screen at 390 x 844); the longer explanation folded */}
          <div className="flex flex-col gap-3 text-sm leading-relaxed" style={{ color: PV.dim }}>
            <p data-source-line="">{t.sourceLine(fxDate)}</p>
            <div data-warning="" className="flex flex-col gap-2">{warning}</div>
            <p>
              <a href="#two-dates" className="inline-flex items-center min-h-[44px] underline underline-offset-4" style={{ color: PV.accentText }}>
                {t.compareLink}
              </a>
            </p>
            <details className="group rounded-xl" style={{ background: PV.surface, border: `1px solid ${PV.border}` }}>
              <summary className="flex items-center justify-between gap-3 min-h-[44px] px-4 py-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <h2 className="text-sm font-semibold" style={{ color: PV.text }}>{t.aboutHeading}</h2>
                <ChevronDown className="w-4 h-4 shrink-0 transition-transform group-open:rotate-180" style={{ color: PV.dim }} aria-hidden="true" />
              </summary>
              <div className="flex flex-col gap-2 px-4 pb-4">
                {about}
                <p style={MONO}>{t.rateDate(t.day(fxDate) ?? "—")}</p>
              </div>
            </details>
          </div>
        </div>

        <div className="min-w-0">
          {chart && <PairChart base={base} target={target} periods={chart} selected={period} onSelect={setPeriod} lag={view.lag} text={t.chart} />}
        </div>
      </div>

      <div id="two-dates" className="scroll-mt-4">
        <TwoDatesTool
          base={base}
          target={target}
          defaultRequested={defaultThenDate}
          defaultUsed={tenYear?.start ?? null}
          date={thenDate}
          onDateChange={setThenDate}
          secondDate={secondDate}
          onSecondDateChange={setSecondDate}
          amount={twoDatesAmount}
          onAmountChange={setTwoDatesAmount}
          amountField={twoField}
          shareLink={shareLink}
          sharedNote={sharedNote}
          linkDates={linkDates}
          earliest={data.firstDay}
          earliestNote={lira ? t.twoDates.liraData : null}
          currentRate={rate}
          currentDate={fxDate}
          builtAt={builtAt}
          text={t.twoDates}
        />
      </div>
      {after}

      <PilotHistoryTable
        base={base}
        target={target}
        rows={view.rows}
        now={view.now}
        currentLabel={view.now ? t.rateLabel(base, target, view.now.rate) : null}
        stale={view.stale}
        staleAgeMs={view.staleAgeMs}
        text={t.history(base, target)}
      />
    </>
  )
}
