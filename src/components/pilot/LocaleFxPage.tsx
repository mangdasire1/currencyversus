"use client"

import { useEffect, useId, useState } from "react"
import { ArrowLeftRight } from "lucide-react"
import { useConversion } from "@/hooks/useConversion"
import { formatMoney } from "@/lib/format"
import { CURRENCY_MAP } from "@/lib/currencies"
import { readShareState, shareQuery, shareFieldCount, SHARE_DEFAULT_AMOUNT } from "@/lib/share-state"
import { DEFAULT_CHART_PERIOD } from "@/lib/history"
import type { ChartPeriod, PeriodHistory } from "@/lib/history"
import type { ExchangeRate, TimePeriod } from "@/lib/types"
import type { FxPageText } from "@/lib/ui-text"
import { PairChart } from "./PairChart"
import { TwoDatesTool } from "./TwoDatesTool"
import { PilotHistoryTable } from "./PilotHistoryTable"
import { PV, MONO } from "./palette"

export interface LocaleFxPageProps {
  path: string // "/tr/dolar-tl/"
  base: string
  target: string
  initialRate: number | null
  initialDate: string | null
  chart: ChartPeriod[] | null
  initialHistory: PeriodHistory<TimePeriod>[] | null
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
// `about`: what the rate is (paragraphs, before the rate date); `after`: what
// follows the history table (the pair's by-year page).
export function LocaleFxPage({
  path, base, target, initialRate, initialDate, chart, initialHistory, builtAt, text: t, about, after,
}: LocaleFxPageProps & { text: FxPageText; about: React.ReactNode; after?: React.ReactNode }) {
  const id = useId()
  const serverRate: ExchangeRate | null =
    initialRate !== null && initialDate !== null ? { base, date: initialDate, rates: { [target]: initialRate } } : null

  // Converter: "1 dolar = … TL", or the other way round after the swap.
  const [amount, setAmount] = useState("1")
  const [reversed, setReversed] = useState(false)
  const parsed = t.parseAmount(amount)
  const value = parsed.ok ? parsed.value : null
  const amountError = parsed.ok ? null : parsed.error
  const conv = useConversion(base, target, { initialFx: serverRate, amount: 1 })
  const forThisPair = conv.base === base && conv.quote === target
  const rate = (forThisPair ? conv.rate : null) ?? initialRate
  const fxDate = (forThisPair ? conv.fxDate : null) ?? initialDate
  const stale = forThisPair && conv.status === "stale"
  const from = reversed ? target : base
  const to = reversed ? base : target
  const result = value !== null && rate !== null ? (reversed ? value / rate : value * rate) : null
  const resultText = result !== null ? t.money(formatMoney(result, CURRENCY_MAP[to]?.decimals ?? 2), to) : "—"

  // Chart and two-dates tool, with the English page's share link rules
  // (share-state.ts); the amount travels in English form ("1000.5").
  const tenYear = chart?.find((p) => p.key === "10y") ?? null
  const defaultThenDate = tenYear?.requestedStart ?? builtAt.slice(0, 10)
  const [period, setPeriod] = useState(DEFAULT_CHART_PERIOD)
  const [thenDate, setThenDate] = useState(defaultThenDate)
  const [secondDate, setSecondDate] = useState<string | null>(null)
  const [twoDatesAmount, setTwoDatesAmount] = useState(SHARE_DEFAULT_AMOUNT)
  const shareDefaults = { period: DEFAULT_CHART_PERIOD, from: defaultThenDate, periods: (chart ?? []).map((p) => p.key) }
  const [addressRead, setAddressRead] = useState(false)
  const [sharedNote, setSharedNote] = useState<string | null>(null)
  useEffect(() => {
    const shared = readShareState(window.location.search, { ...shareDefaults, today: new Date().toISOString().slice(0, 10) })
    if (shared.found) {
      setTwoDatesAmount(t.amountInput(shared.state.amount))
      setPeriod(shared.state.period)
      setThenDate(shared.state.from)
      setSecondDate(shared.state.to)
      setSharedNote(t.sharedLinkNote(shared.state.to, shared.ignored, shareFieldCount(window.location.search)))
    }
    setAddressRead(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- read the address once per page
  }, [chart])
  const twoParsed = t.parseAmount(twoDatesAmount)
  const query = shareQuery({ amount: twoParsed.ok ? twoParsed.canonical : twoDatesAmount, period, from: thenDate, to: secondDate }, shareDefaults)
  useEffect(() => {
    if (!addressRead) return
    const next = path + query
    if (window.location.pathname + window.location.search !== next) window.history.replaceState(window.history.state, "", next)
  }, [addressRead, path, query])

  return (
    <>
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
              aria-describedby={amountError !== null ? `${id}-amount-error` : undefined}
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
        </div>
        <div className="flex flex-col gap-1 min-w-0" aria-live="polite">
          <p className="text-sm" style={{ ...MONO, color: PV.dim }}>
            {amount.trim() === "" || value === null ? "—" : amount.trim()} {t.name(from)} =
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

      {/* What the figure is, short and visible: the reader will compare it with the bank's rate */}
      <section aria-labelledby={`${id}-source`} className="rounded-xl p-4 flex flex-col gap-2 text-sm leading-relaxed" style={{ background: PV.surface, border: `1px solid ${PV.border}`, color: PV.dim }}>
        <h2 id={`${id}-source`} className="text-sm font-semibold" style={{ color: PV.text }}>
          {t.aboutHeading}
        </h2>
        {about}
        <p style={MONO}>{t.rateDate(t.day(fxDate) ?? "—")}</p>
      </section>

      {chart && <PairChart base={base} target={target} periods={chart} selected={period} onSelect={setPeriod} text={t.chart} />}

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
        sharePath={path + query}
        sharedNote={sharedNote}
        currentRate={rate}
        currentDate={fxDate}
        builtAt={builtAt}
        text={t.twoDates}
      />

      <PilotHistoryTable
        base={base}
        target={target}
        currentRate={rate}
        currentLabel={rate !== null ? t.rateLabel(base, target, rate) : null}
        currentDate={fxDate}
        initialRows={initialHistory}
        text={t.history(base, target)}
      />
      {after}
    </>
  )
}
