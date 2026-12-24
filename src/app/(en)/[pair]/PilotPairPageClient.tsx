"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { pairCrumbs } from "@/lib/breadcrumbs"
import { Breadcrumbs } from "@/components/Breadcrumbs"
import { Header } from "@/components/Header"
import { useConversion } from "@/hooks/useConversion"
import { usePairView } from "@/hooks/usePairView"
import { computeConversion } from "@/lib/conversion"
import { usePairNavigation, takeCarriedView } from "@/hooks/usePairNavigation"
import { enParseAmount } from "@/lib/amount-en"
import { useAmountChoice } from "@/components/pilot/AmountRead"
import { CURRENCY_INFO } from "@/lib/currency-info"
import { getFAQItems } from "@/lib/structured-data"
import { editorialReviewLabel } from "@/lib/editorial"
import { funFactCards } from "@/lib/editorial-sections"
import { pairTitle } from "@/lib/pilot-format"
import { pairPath } from "@/lib/routes"
import type { LanguageLink } from "@/lib/i18n-pages"
import { readShareState, shareQuery, sharedLinkNote, shareFieldCount, SHARE_DEFAULT_AMOUNT, EN_LIRA_DATA } from "@/lib/share-state"
import type { LinkDates } from "@/lib/share-state"
import { pairRelatedLinks } from "@/lib/related"
import { RelatedLinks, MethodFooterLink } from "@/components/RelatedLinks"
import { FooterSiteLinks } from "@/components/FooterSiteLinks"
import { ShareImageLink } from "@/components/ShareImageLink"
import type { ShareImageDownload } from "@/components/ShareImageLink"
import { DEFAULT_CHART_PERIOD } from "@/lib/history"
import type { PairPageData } from "@/lib/pair-view"
import type { ExchangeRate } from "@/lib/types"
import { PilotConverter } from "@/components/pilot/PilotConverter"
import { ProvenanceBadge } from "@/components/pilot/ProvenanceBadge"
import { PairChart } from "@/components/pilot/PairChart"
import { TwoDatesTool } from "@/components/pilot/TwoDatesTool"
import { PilotHistoryTable } from "@/components/pilot/PilotHistoryTable"
import { PV, MONO, SANS } from "@/components/pilot/palette"

interface PilotPairPageClientProps {
  base: string
  target: string
  data: PairPageData // build-time series view, rate and first day (build-data.ts getBuildTimePairData)
  builtAt: string
  shareImage: ShareImageDownload
  // links to this page in other languages, from the server (i18n-pages.ts)
  languageLinks: LanguageLink[]
  yearlyHref: string | null // the pair's by-year page, where there is one (task C2)
  h1?: string // the title test's H1 (task C1, src/lib/title-test.ts); none: the pair's name
}

// Pilot layout (Phase 7) for the fixed set in src/lib/pilot.ts. Answer first:
// title, the single converter and the result fill the first screen on mobile.
// First screen (task D2-4), as on the pages in other languages (LocaleFxPage):
// under the result one line of source and date, what the rate is not (always
// shown), the folded details and a link down to the two-dates tool. From
// 1024 px that is the left column and the chart the right one; the two-dates
// tool, the by-year link, the history table and the related pairs follow.
export function PilotPairPageClient({ base, target, data, builtAt, shareImage, languageLinks, yearlyHref, h1 }: PilotPairPageClientProps) {
  const serverRate: ExchangeRate | null = data.rate ? { base, date: data.rate.date, rates: { [target]: data.rate.rate } } : null

  const [amount, setAmount] = useState("1")
  // read the English way, with the reader's pick for "1.000" (task D1-2)
  const field = useAmountChoice(amount, enParseAmount(amount))
  const parsed = field.parsed
  const fetched = useConversion(base, target, { initialFx: serverRate, amount: parsed.ok ? parsed.value : null })
  const forThisPair = fetched.base === base && fetched.quote === target
  // One day for every part of the page (task D1-1, the same hook as the
  // pages in other languages): converter, badge, chart, table and the
  // two-dates tool's "today" all come from this view.
  const latest = forThisPair && fetched.rate !== null && fetched.fxDate ? { date: fetched.fxDate, rate: fetched.rate } : null
  const view = usePairView(base, target, data, latest)
  const current = view.current
  const conv =
    forThisPair && current
      ? {
          ...computeConversion({
            base,
            quote: target,
            amount: parsed.ok ? parsed.value : null,
            fx: { base, quote: target, rate: current.rate, date: current.date, fetchedAt: fetched.fetchedAt, stale: fetched.status === "stale", staleAgeMs: fetched.staleAgeMs },
          }),
          refresh: fetched.refresh,
          refreshing: fetched.refreshing,
        }
      : fetched
  const currentRate = current?.rate ?? null
  const fxDate = current?.date ?? null

  const chart = view.chart
  const tenYear = chart?.find((p) => p.key === "10y") ?? null
  const defaultThenDate = tenYear?.requestedStart ?? builtAt.slice(0, 10)
  // Chart period and two-dates date live here so a swap can carry them to the
  // reverse pair (usePairNavigation). Server render: the defaults (10Y, ten
  // years before the page's day); a carried view is applied after mount.
  const [period, setPeriod] = useState(DEFAULT_CHART_PERIOD)
  // null: the default, which moves with the page's day
  const [thenChoice, setThenDate] = useState<string | null>(null)
  const thenDate = thenChoice ?? defaultThenDate
  // Second date of the two-dates tool; null = today (the current rate)
  const [secondDate, setSecondDate] = useState<string | null>(null)
  const [twoDatesAmount, setTwoDatesAmount] = useState(SHARE_DEFAULT_AMOUNT)
  const carry = useCallback(() => ({ period, date: thenDate }), [period, thenDate])
  const { handleBaseChange, handleTargetChange, handleSwapNav, swapNotice } = usePairNavigation(base, target, carry)

  // After mount, once: a shared link's address (src/lib/share-state.ts) wins
  // over a view carried from the reverse pair. The server HTML always shows
  // the defaults.
  const shareDefaults = { period: DEFAULT_CHART_PERIOD, from: defaultThenDate, periods: (chart ?? []).map((p) => p.key), earliest: data.firstDay }
  // a TRY pair has no date before the new lira (task D1-4)
  const lira = base === "TRY" || target === "TRY"
  const [sharedNote, setSharedNote] = useState<string | null>(null)
  const [linkDates, setLinkDates] = useState<LinkDates | null>(null)
  useEffect(() => {
    const carried = takeCarriedView(pairPath(base, target))
    const shared = readShareState(window.location.search, { ...shareDefaults, today: new Date().toISOString().slice(0, 10) })
    if (shared.found) {
      setTwoDatesAmount(shared.state.amount)
      twoField.settle(shared.state.amount, shared.state.amount) // the link says which reading
      setPeriod(shared.state.period)
      // only what the link fixed; an end it lacks stays the page's default
      if (shared.dates.from) setThenDate(shared.state.from)
      if (shared.dates.to) setSecondDate(shared.state.to)
      setLinkDates(shared.dates)
      setSharedNote(sharedLinkNote(shared.dates, shared.ignored, shareFieldCount(window.location.search), shared.early.length ? { fields: shared.early, firstDay: data.firstDay, lira } : null))
    } else if (carried) {
      if (chart?.some((p) => p.key === carried.period)) setPeriod(carried.period)
      if (/^\d{4}-\d{2}-\d{2}$/.test(carried.date)) setThenDate(carried.date)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- read the address once per page
  }, [base, target, data])

  // The link to this view, built only when asked for (task D1-5): the view
  // stays in memory while it is edited, the address bar is written only when
  // "Share" is pressed (TwoDatesTool), and the amount goes in only when the
  // person ticks "Include the amount" and it is a valid amount — never the
  // raw text. "Today" travels as the publication day of the rate shown (task D1-3).
  const twoField = useAmountChoice(twoDatesAmount, enParseAmount(twoDatesAmount))
  const shareLink = (withAmount: boolean) =>
    pairPath(base, target) +
    shareQuery(
      { amount: withAmount && twoField.parsed.ok ? twoField.parsed.canonical : SHARE_DEFAULT_AMOUNT, period, from: thenDate, to: secondDate },
      { ...shareDefaults, latest: fxDate ?? builtAt.slice(0, 10) },
    )

  const baseInfo = CURRENCY_INFO[base]
  const targetInfo = CURRENCY_INFO[target]
  const cards = funFactCards([baseInfo, targetInfo])

  return (
    <div className="min-h-screen flex flex-col" style={{ background: PV.bg, color: PV.text, ...SANS }}>
      <Header width="max-w-3xl lg:max-w-6xl" current="currencies" languageLinks={languageLinks} />

      <main className="flex-1 w-full max-w-3xl lg:max-w-6xl mx-auto px-4 pb-10 flex flex-col gap-8">
        <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-x-10 lg:items-start">
          <div className="flex flex-col gap-6 min-w-0">
            {/* 1. Title, under the breadcrumb trail */}
            <div className="flex flex-col gap-1">
              <Breadcrumbs crumbs={pairCrumbs(base, target)} />
              <p className="text-xs uppercase tracking-widest" style={{ color: PV.faint }}>Exchange rate</p>
              <h1 className="text-[28px] sm:text-4xl font-bold leading-tight">{h1 ?? pairTitle(base, target)}</h1>
              <p className="text-sm" style={{ ...MONO, color: PV.dim }}>
                {/* codes only: flag emoji render as two letters on Windows ("US") */}
                {base} / {target}
              </p>
              <p role="status" className="text-sm" style={{ color: PV.up }}>{swapNotice}</p>
            </div>

            {/* 2–3. Single converter + result */}
            <PilotConverter
              base={base}
              target={target}
              amount={amount}
              onAmountChange={setAmount}
              amountField={field}
              conv={conv}
              onBaseChange={handleBaseChange}
              onTargetChange={handleTargetChange}
              onSwap={handleSwapNav}
            />

            {/* 4. Source line, what the rate is not, the link down to the two-dates tool, details (in the DOM) */}
            <ProvenanceBadge
              fxDate={fxDate}
              fetchedAt={forThisPair ? conv.fetchedAt : null}
              builtAt={builtAt}
              stale={forThisPair && conv.status === "stale"}
              staleAgeMs={forThisPair ? conv.staleAgeMs : null}
              onRefresh={conv.refresh}
              refreshing={conv.refreshing}
            >
              <p>
                <a href="#two-dates" className="inline-flex items-center min-h-[44px] underline underline-offset-4" style={{ color: PV.accentText }}>
                  Compare two dates
                </a>
              </p>
            </ProvenanceBadge>
          </div>

          {/* 5. Chart, the right column from 1024 px */}
          <div className="flex flex-col gap-4 min-w-0">
            {chart && <PairChart base={base} target={target} periods={chart} selected={period} onSelect={setPeriod} lag={view.lag} />}
            {/* The page's share image (10-year line), as a file */}
            {chart && <ShareImageLink image={shareImage} kind="chart" />}
          </div>
        </div>

        {/* AD SLOT (reserved, intentionally empty): a full-width block can be
            placed here, between the chart and the two-dates tool. No ad code
            until traffic justifies it (Phase 7 brief). */}

        {/* 6. Same amount, two dates */}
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
            earliestNote={lira ? EN_LIRA_DATA : null}
            currentRate={currentRate}
            currentDate={fxDate}
            builtAt={builtAt}
          />
        </div>
        {/* the pair's by-year page, where there is one (task C2) */}
        {yearlyHref && (
          <p className="text-[15px] -mt-4">
            <Link href={yearlyHref} className="inline-flex items-center min-h-[44px] underline underline-offset-4" style={{ color: PV.accentText }}>
              {base}/{target} by year: year-end rate, average, low and high for every year
            </Link>
          </p>
        )}

        {/* 7. Full historical table */}
        <PilotHistoryTable
          base={base}
          target={target}
          rows={view.rows}
          now={view.now}
          currentLabel={view.now ? computeConversion({ base, quote: target, fx: { base, quote: target, rate: view.now.rate, date: view.now.date } }).rateLabel : null}
          stale={view.stale}
          staleAgeMs={view.staleAgeMs}
        />

        {/* Related links on every new-layout page (the reverse-pairs-only rule
            ended with the 20 November measurement window), right after the
            history table (task D2-4) */}
        <RelatedLinks links={pairRelatedLinks(base, target)} />

        {/* 8. About the pair */}
        {baseInfo && targetInfo && (
          <section aria-labelledby="about-heading" className="flex flex-col gap-5">
            <h2 id="about-heading" className="text-lg font-semibold">About {base} and {target}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[baseInfo, targetInfo].map((info) => (
                <div key={info.code} className="flex flex-col gap-2 min-w-0">
                  <h3 className="text-sm font-semibold" style={{ color: PV.text }}>{info.name} ({info.code})</h3>
                  <p className="text-sm leading-relaxed" style={{ color: PV.dim }}>{info.description}</p>
                  <p className="text-sm leading-relaxed" style={{ color: PV.dim }}>{info.economy}</p>
                  <h4 className="text-xs uppercase tracking-widest mt-1" style={{ color: PV.faint }}>What moves it</h4>
                  <ul className="list-disc pl-5 text-sm flex flex-col gap-1 break-words" style={{ color: PV.dim }}>
                    {info.factors.map((f) => <li key={f}>{f}</li>)}
                  </ul>
                </div>
              ))}
            </div>
            {cards.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {cards.map((card) => (
                  <div key={card.code} className="rounded-xl p-4" style={{ background: PV.surface, border: `1px solid ${PV.border}` }}>
                    <p className="text-xs uppercase tracking-widest" style={{ color: PV.accentText }}>Did you know? — {card.code}</p>
                    <p className="mt-1 text-sm leading-relaxed" style={{ color: PV.dim }}>{card.text}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* FAQ — same items as the FAQPage JSON-LD */}
        <section aria-labelledby="faq-heading" className="flex flex-col gap-4">
          <h2 id="faq-heading" className="text-lg font-semibold">Frequently Asked Questions</h2>
          {getFAQItems(
            base,
            target,
            currentRate,
            fxDate
          ).map((item) => (
            <div key={item.question} className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold">{item.question}</h3>
              <p className="text-sm leading-relaxed" style={{ color: PV.dim }}>{item.answer}</p>
            </div>
          ))}
        </section>

        <p className="text-xs" style={{ color: PV.faint }}>{editorialReviewLabel([base, target])}</p>
      </main>

      {/* 9. Footer, with the method page link */}
      <footer className="text-center py-6 text-xs px-4 flex flex-col items-center" style={{ color: PV.faint }}>
        <span>CurrencyVersus · Data from ECB via Frankfurter API · For information only, not financial advice</span>
        <MethodFooterLink />
        <FooterSiteLinks />
      </footer>
    </div>
  )
}
