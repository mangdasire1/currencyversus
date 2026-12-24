"use client"

import { useState } from "react"
import Link from "next/link"
import { Header } from "@/components/Header"
import type { LanguageLink } from "@/lib/i18n-pages"
import { CurrencyConverter } from "@/components/CurrencyConverter"
import { HomeHistoryTable } from "@/components/HomeHistoryTable"
import { HomeTwoDates } from "@/components/HomeTwoDates"
import { KeepDates } from "@/components/KeepDates"
import { PairChart } from "@/components/pilot/PairChart"
import { PV, SANS } from "@/components/pilot/palette"
import { usePairView } from "@/hooks/usePairView"
import { DEFAULT_CHART_BOX } from "@/lib/chart"
import { DEFAULT_CHART_PERIOD } from "@/lib/history"
import { MetalIcon } from "@/components/MetalIcon"
import { MethodFooterLink } from "@/components/RelatedLinks"
import { FooterSiteLinks } from "@/components/FooterSiteLinks"
import { useConversion } from "@/hooks/useConversion"
import { useMetalRate } from "@/hooks/useMetalRate"
import { buildPairData } from "@/lib/pair-view"
import type { BuildPairData } from "@/lib/pair-view"
import { computeConversion } from "@/lib/conversion"
import { pairFirstDayOf } from "@/lib/pair-first-day-of"
import type { FirstDays } from "@/lib/pair-first-day-of"
import { thenNowSentence } from "@/lib/pilot-format"
import type { ExchangeRate } from "@/lib/types"
import { CURRENCY_MAP } from "@/lib/currencies"
import { isMetal, OZ_TO_GRAM } from "@/lib/metals"
import type { MetalCode } from "@/lib/metals"
import { formatCardUsd } from "@/lib/metal-cards"
import { HomeMetalCard } from "@/components/HomeMetalCard"
import { SavedDataNote } from "@/components/SavedDataNote"
import { selectedMetal } from "@/lib/home-metal-card"

const POPULAR_PAIRS = [
  { base: "USD", target: "EUR" },
  { base: "USD", target: "TRY" },
  { base: "EUR", target: "GBP" },
  { base: "USD", target: "JPY" },
  { base: "EUR", target: "TRY" },
  { base: "USD", target: "CNY" },
  { base: "GBP", target: "USD" },
  { base: "USD", target: "INR" },
  { base: "EUR", target: "CHF" },
  { base: "USD", target: "KRW" },
  { base: "AUD", target: "USD" },
  { base: "USD", target: "BRL" },
]

interface HomeClientProps {
  initialGoldUsd: number | null
  initialSilverUsd: number | null
  initialPlatinumUsd: number | null
  initialPalladiumUsd: number | null
  // the provider's time of each price: is the build's or the browser's newer?
  initialMetalTimes: Record<MetalCode, string | null>
  // Build-time data for the default pair (page.tsx), embedded in the HTML
  defaultBase: string
  defaultTarget: string
  initialRate: number | null
  initialDate: string | null
  // the default pair's chart and table, one series and one day (build-data.ts getBuildTimePairData)
  initialView: BuildPairData
  // each currency's first ECB publication day: the first date the two-dates tool takes
  firstDays: FirstDays
  builtAt: string
  // links to this page in other languages, from the server (i18n-pages.ts)
  languageLinks: LanguageLink[]
}

// Any other pair: nothing from the build; the browser's series fills the view.
const NO_BUILD_VIEW: BuildPairData = buildPairData(null, null)

// Precious Metals cards. Each links to the metal's USD page.
const METAL_CARDS: { code: MetalCode; name: string; href: string; more: string }[] = [
  { code: "XAU", name: "Gold", href: "/gold-vs-usd", more: "See all gold prices →" },
  { code: "XAG", name: "Silver", href: "/silver-vs-usd", more: "See all silver prices →" },
  { code: "XPT", name: "Platinum", href: "/platinum-vs-usd", more: "See platinum prices →" },
  { code: "XPD", name: "Palladium", href: "/palladium-vs-usd", more: "See palladium prices →" },
]

export function HomeClient({
  initialGoldUsd,
  initialSilverUsd,
  initialPlatinumUsd,
  initialPalladiumUsd,
  initialMetalTimes,
  defaultBase,
  defaultTarget,
  initialRate,
  initialDate,
  initialView,
  firstDays,
  builtAt,
  languageLinks,
}: HomeClientProps) {
  const [base, setBase] = useState(defaultBase)
  const [target, setTarget] = useState(defaultTarget)
  // The embedded rate seeds the hooks' state (useState, not an effect), so the
  // server HTML and the first paint show it; the client then refreshes it.
  // It only ever applies to the default pair — the hooks check pair identity.
  const initialFx: ExchangeRate | null =
    initialRate !== null && initialDate !== null
      ? { base: defaultBase, date: initialDate, rates: { [defaultTarget]: initialRate } }
      : null
  const isDefaultPair = base === defaultBase && target === defaultTarget
  // The table's "Now" line; metals are quoted per gram so the unit is explicit.
  const initialMetals = { XAU: initialGoldUsd, XAG: initialSilverUsd, XPT: initialPlatinumUsd, XPD: initialPalladiumUsd }
  const conv = useConversion(base, target, { metalUnit: "g", initialFx, initialMetalUsd: initialMetals, initialMetalTime: initialMetalTimes })
  const forPair = conv.base === base && conv.quote === target // never show another pair's rate
  // The chart and the table, from one series and one day (task D1b-1): the
  // pair pages' rule (usePairView, task D1-1). Every period counts back from
  // the series' last publication day, never from the reader's clock; the
  // table's "Now" is that day, and a newer converter rate the series cannot
  // take is said under the chart. The default pair's view is embedded, so
  // its chart and table are in the server HTML.
  const fxPair = base !== target && !isMetal(base) && !isMetal(target)
  const latest = fxPair && forPair && conv.rate !== null && conv.fxDate ? { date: conv.fxDate, rate: conv.rate } : null
  const view = usePairView(fxPair ? base : "", fxPair ? target : "", isDefaultPair ? initialView : NO_BUILD_VIEW, latest)
  const unavailable = view.chart === null && view.settled && view.failed
  const [chartPeriod, setChartPeriod] = useState(DEFAULT_CHART_PERIOD)
  // The first sentence: 100 units ten years ago and on the page's last day (task
  // E1). From the same view as the chart, the table and the two-dates tool, so
  // all four name one day; the values are those of the pair page's sentence.
  const tenYearStart = view.chart?.find((p) => p.key === "10y")?.start ?? null
  const thenNow = fxPair && tenYearStart && view.current ? thenNowSentence(base, target, tenYearStart, view.current) : null
  const firstDay = fxPair ? pairFirstDayOf(firstDays, base, target) : null

  // Metal prices for Precious Metals section (refreshed client-side, seeded with build-time values)
  const gold = useMetalRate("XAU", initialGoldUsd, true, initialMetalTimes.XAU)
  const silver = useMetalRate("XAG", initialSilverUsd, true, initialMetalTimes.XAG)
  const platinum = useMetalRate("XPT", initialPlatinumUsd, true, initialMetalTimes.XPT)
  const palladium = useMetalRate("XPD", initialPalladiumUsd, true, initialMetalTimes.XPD)
  const metalRates = { XAU: gold, XAG: silver, XPT: platinum, XPD: palladium }
  const metalUsd: Record<MetalCode, number | null> = { XAU: gold.price, XAG: silver.price, XPT: platinum.price, XPD: palladium.price }
  const metalOnSide = selectedMetal(base, target)

  return (
    <>
      {/* Plain surface: no decorative background behind prices and text (Phase 8) */}
      <div className="plain-page relative z-10 min-h-screen flex flex-col" style={SANS}>
        <Header width="max-w-6xl" languageLinks={languageLinks} />
        <main className="flex-1 container mx-auto px-4 py-6 max-w-6xl">
          <div className="flex flex-col gap-6">
            {/* Hero + Converter */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start animate-fade-in-up">
              <div className="flex flex-col gap-4">
                {/* The heading's longest word ("exchange", 4.72 em) fits the column at any text
                    size (task D2b-3): 17% of the column at most, never below its size at 100% text
                    (30 / 36 px); text-3xl / md:text-4xl wherever that is smaller. */}
                <div className="@container">
                  <h1 className="text-[length:max(30px,min(1.875rem,17cqi))] md:text-[length:max(36px,min(2.25rem,17cqi))] font-bold text-white leading-tight font-heading break-words">
                    Compare exchange rates, <span className="text-[#6366f1]">then and now</span>
                  </h1>
                  {/* What the site is for, in one line, in the static HTML; the height is kept
                      while another pair loads, so the converter below does not jump */}
                  <p data-then-now="" className="mt-2 text-base leading-6 min-h-[4.5rem] sm:min-h-[3rem]" style={{ color: PV.text }}>
                    {thenNow ? (
                      <KeepDates text={thenNow} />
                    ) : (
                      <span style={{ color: PV.dim }}>
                        {!fxPair ? "Choose two different currencies to compare two dates." : unavailable ? "Earlier rates are unavailable right now." : "Loading earlier rates…"}
                      </span>
                    )}
                  </p>
                  {fxPair && (
                    <p>
                      <a href="#two-dates" className="inline-flex items-center min-h-[44px] text-sm underline underline-offset-4" style={{ color: PV.accentText }}>
                        Compare two dates
                      </a>
                    </p>
                  )}
                  <p className="mt-1 text-slate-400 text-sm">
                    Latest ECB reference rates for 15 major currencies, updated each business day · Gold, silver, platinum and palladium prices from a separate source that updates more often than the daily ECB rate
                  </p>
                </div>
                <CurrencyConverter
                  base={base}
                  target={target}
                  onBaseChange={setBase}
                  onTargetChange={setTarget}
                  includeMetals={true}
                  showFlags={false}
                  initialFx={initialFx}
                  initialMetals={{ usd: initialMetals, time: initialMetalTimes }}
                  showInverse
                />
              </div>

              {/* Right column: the chart for a currency pair, a card for a selected
                  metal (no history to chart). Base, target and the current rate are
                  already in the converter card; the inverse rate is on its result
                  line (showInverse). On narrow screens this column follows the
                  converter and its result — the answer comes first. */}
              <div className="flex flex-col gap-6 min-w-0">
              {/* A metal is selected: its prices, the unit, its page */}
              {metalOnSide && (
                <HomeMetalCard
                  metal={metalOnSide}
                  name={METAL_CARDS.find((m) => m.code === metalOnSide)!.name}
                  other={metalOnSide === base ? target : base}
                  usdPerOz={metalUsd[metalOnSide as MetalCode]}
                  stale={metalRates[metalOnSide as MetalCode].stale}
                  staleAgeMs={metalRates[metalOnSide as MetalCode].staleAgeMs}
                />
              )}
              {/* Chart — currency pairs only, like the historical table */}
              {fxPair && (
                <div className="glass-card p-6">
                  {view.chart ? (
                    <PairChart base={base} target={target} periods={view.chart} selected={chartPeriod} onSelect={setChartPeriod} lag={view.lag} keepDates />
                  ) : (
                    // Same plot height while this pair's series loads (no jump when it arrives)
                    <section aria-labelledby="chart-heading" className="flex flex-col gap-4">
                      <h2 id="chart-heading" className="text-lg font-semibold text-white font-heading">
                        {base} to {target} over time
                      </h2>
                      <div
                        className={`rounded-2xl flex items-center justify-center text-sm font-mono ${unavailable ? "text-amber-400" : "text-slate-500 animate-pulse"}`}
                        style={{ height: DEFAULT_CHART_BOX.height + 100, background: "rgba(255,255,255,0.03)" }}
                      >
                        {unavailable ? "Chart unavailable right now" : "Loading chart…"}
                      </div>
                    </section>
                  )}
                </div>
              )}
              </div>
            </section>

            {/* Same amount, two dates (task E1): the pair pages' tool, for the converter's pair */}
            {fxPair && firstDay && (
              <div id="two-dates" className="glass-card p-4 sm:p-6 scroll-mt-4">
                <HomeTwoDates base={base} target={target} chart={view.chart} unavailable={unavailable} current={view.current} period={chartPeriod} firstDay={firstDay} builtAt={builtAt} />
              </div>
            )}

            {/* Historical table — currency pairs only, like the chart */}
            {fxPair && (
              <div className="animate-fade-in-up" style={{ animationDelay: "100ms" }}>
                <HomeHistoryTable
                  base={base}
                  target={target}
                  rows={view.rows}
                  now={view.now}
                  currentLabel={view.now ? computeConversion({ base, quote: target, fx: { base, quote: target, rate: view.now.rate, date: view.now.date } }).rateLabel : null}
                  stale={view.stale}
                  staleAgeMs={view.staleAgeMs}
                  unavailable={unavailable}
                />
              </div>
            )}

            {/* Precious Metals — four cards; the full list is the /metals/ index */}
            <section id="metals" className="flex flex-col gap-4 scroll-mt-4 animate-fade-in-up" style={{ animationDelay: "150ms" }}>
              <div className="flex flex-wrap items-center justify-between gap-x-4">
                <h2 className="text-lg font-semibold text-slate-300 font-heading">
                  Precious Metals
                </h2>
                <Link href="/metals/" className="inline-flex items-center min-h-[44px] text-sm text-slate-300 underline underline-offset-4 hover:text-white">
                  All metal prices by currency
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {METAL_CARDS.map(({ code, name, href, more }) => {
                  const usd = metalUsd[code]
                  const { stale, staleAgeMs } = metalRates[code]
                  const gram = usd !== null ? usd / OZ_TO_GRAM : null
                  return (
                    <Link
                      key={code}
                      href={href}
                      className="@container glass-card p-5 flex flex-col gap-3 hover:border-[#6366f1]/40 hover:scale-[1.01] transition-all group cursor-pointer"
                    >
                      {/* name and unit, price and "/ oz": side by side where they fit, else stacked (task D2b-3) */}
                      <div className="flex flex-wrap items-center justify-between gap-x-2">
                        <div className="flex items-center gap-2">
                          <MetalIcon code={code} className="w-6 h-6" />
                          <span className="text-base font-bold text-white font-heading group-hover:text-[#6366f1] transition-colors">
                            {`${name} (${code})`}
                          </span>
                        </div>
                        <span className="text-xs font-mono text-slate-600 uppercase tracking-wider">
                          USD · troy oz
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          {/* text-2xl where it fits; smaller (18% of the card) only when it would not, never below 24 px */}
                          <span className="text-[length:max(24px,min(1.5rem,18cqi))] leading-[1.3334] font-bold font-mono text-white">
                            {usd !== null ? formatCardUsd(usd, code, usd) : "—"}
                          </span>
                          <span className="text-xs text-slate-500 font-mono">/ oz</span>
                        </div>
                        <div className="text-sm font-mono text-slate-400">
                          {gram !== null && usd !== null ? `${formatCardUsd(gram, code, usd)} / g` : ""}
                        </div>
                        {stale && usd !== null && (
                          <div className="text-sm">
                            <SavedDataNote ageMs={staleAgeMs} />
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-[#6366f1] font-mono uppercase tracking-wider group-hover:underline">
                        {more}
                      </div>
                    </Link>
                  )
                })}
              </div>
            </section>

            {/* Popular pairs; the full list is the /currencies/ index */}
            <section id="currencies" className="flex flex-col gap-4 scroll-mt-4 animate-fade-in-up" style={{ animationDelay: "200ms" }}>
              <div className="flex flex-wrap items-center justify-between gap-x-4">
                <h2 className="text-lg font-semibold text-slate-300 font-heading">
                  Popular Pairs
                </h2>
                <Link href="/currencies/" className="inline-flex items-center min-h-[44px] text-sm text-slate-300 underline underline-offset-4 hover:text-white">
                  All currency pairs
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {POPULAR_PAIRS.map(({ base: b, target: t }, i) => {
                  const bc = CURRENCY_MAP[b]
                  const tc = CURRENCY_MAP[t]
                  return (
                    <Link
                      key={`${b}-${t}`}
                      href={`/${b.toLowerCase()}-vs-${t.toLowerCase()}`}
                      className="glass-card p-4 flex flex-col gap-2 hover:border-[#6366f1]/40 hover:scale-[1.02] transition-all group cursor-pointer"
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <div className="text-xs font-mono font-semibold text-white group-hover:text-[#6366f1] transition-colors">
                        {b} → {t}
                      </div>
                      <div className="text-xs text-slate-500">
                        {bc?.name} / {tc?.name}
                      </div>
                    </Link>
                  )
                })}
              </div>
            </section>

            {/* What is CurrencyVersus? */}
            <section className="flex flex-col gap-6 animate-fade-in-up" style={{ animationDelay: "300ms" }}>
              <div className="@container glass-card p-6 md:p-8 flex flex-col gap-4">
                {/* With enlarged text (task D2b-3) the name breaks between its two words where it is
                    wider than the card, and "Currency" (4.43 em) fits: 22% of the card at most,
                    never below 20 px (text-xl at 100% text). */}
                <h2 className="text-[length:max(20px,min(1.25rem,22cqi))] leading-[1.4] font-bold text-white font-heading break-words">
                  What is Currency<wbr />Versus?
                </h2>
                <div className="flex flex-col gap-3 text-sm text-slate-300 leading-relaxed">
                  <p>
                    CurrencyVersus shows what an amount was worth in another currency on two dates, as far back as 1999, and how 15 major currencies have moved over up to 10 years. It also lists gold, silver, platinum and palladium prices. It is free and needs no account.
                  </p>
                  <p>
                    Currency rates are the European Central Bank{"'"}s daily reference rates, published once per business day (around 16:00 CET); metal prices come from gold-api.com. Neither is a price a bank or dealer will offer you.{" "}
                    <Link href="/method/" className="inline-flex items-center min-h-[44px] underline underline-offset-4 hover:text-white">
                      How we source and calculate the figures
                    </Link>
                    {" · "}
                    <Link href="/about/" className="inline-flex items-center min-h-[44px] underline underline-offset-4 hover:text-white">
                      About the site
                    </Link>
                  </p>
                </div>
              </div>
            </section>
          </div>
        </main>

        <footer className="text-center px-4 py-6 flex flex-col items-center gap-1">
          <MethodFooterLink />
          <p className="text-xs text-slate-500 font-mono">
            FX data from European Central Bank via{" "}
            <a
              href="https://frankfurter.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#6366f1] hover:underline"
            >
              Frankfurter API
            </a>
            {" · "}
            Metal prices from{" "}
            <a
              href="https://gold-api.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#6366f1] hover:underline"
            >
              gold-api.com
            </a>
          </p>
          <p className="text-xs text-slate-600">
            Built for learning · Not financial advice
          </p>
          <FooterSiteLinks />
        </footer>
      </div>
    </>
  )
}
