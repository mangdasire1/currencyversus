"use client"

import Link from "next/link"
import { ratioCrumbs } from "@/lib/breadcrumbs"
import { Breadcrumbs } from "@/components/Breadcrumbs"
import { Header } from "@/components/Header"
import { MetalIcon } from "@/components/MetalIcon"
import { MetalUnitConverter } from "@/components/MetalUnitConverter"
import { RelatedLinks, MethodFooterLink } from "@/components/RelatedLinks"
import { FooterSiteLinks } from "@/components/FooterSiteLinks"
import { ShareImageLink } from "@/components/ShareImageLink"
import type { ShareImageDownload } from "@/components/ShareImageLink"
import { ratioRelatedLinks } from "@/lib/related"
import { formatSignificant, metalPriceSignificant } from "@/lib/metal-units"
import { RefreshCw } from "lucide-react"
import { useMetalRate } from "@/hooks/useMetalRate"
import { GOLD_SILVER_RATIO_INFO } from "@/lib/metal-info"
import { formatUtcTime } from "@/lib/utils"
import { formatAge } from "@/lib/format"
import { editorialReviewLabel } from "@/lib/editorial"

interface MetalRatioPageClientProps {
  initialGoldUsd: number | null
  initialSilverUsd: number | null
  initialGoldTime: string | null
  initialSilverTime: string | null
  shareImage: ShareImageDownload
}

export function MetalRatioPageClient({
  initialGoldUsd,
  initialSilverUsd,
  initialGoldTime,
  initialSilverTime,
  shareImage,
}: MetalRatioPageClientProps) {
  const gold = useMetalRate("XAU", initialGoldUsd, true, initialGoldTime)
  const silver = useMetalRate("XAG", initialSilverUsd, true, initialSilverTime)
  const { price: goldUsd, priceTime: goldTime, stale: goldStale, staleAgeMs: goldAge } = gold
  const { price: silverUsd, priceTime: silverTime, stale: silverStale, staleAgeMs: silverAge } = silver
  const refreshing = gold.refreshing || silver.refreshing

  const ratio =
    goldUsd !== null && silverUsd !== null && silverUsd > 0
      ? goldUsd / silverUsd
      : null

  // One rule for every place the ratio is shown (headline, converter, the
  // large figure, Quick Stats): the significant digits of the less precise of
  // the two prices it is derived from (METAL_PRICE_DECIMALS, metal-units.ts).
  const ratioSignificant = Math.min(metalPriceSignificant("XAU", goldUsd ?? 0), metalPriceSignificant("XAG", silverUsd ?? 0))
  const formatRatio = (r: number) => formatSignificant(r, ratioSignificant)

  const goldTimeLabel = formatUtcTime(goldTime)
  const silverTimeLabel = formatUtcTime(silverTime)
  const isStale = goldStale || silverStale
  const staleAges = [goldAge, silverAge].filter((a): a is number => a !== null)
  const staleAge = staleAges.length > 0 ? Math.max(...staleAges) : null

  return (
    <>
      {/* Plain surface: no decorative background behind prices and text (Phase 8) */}
      <div className="plain-page relative z-10 min-h-screen flex flex-col">
        <Header width="max-w-4xl" current="metals" />

        <main className="flex-1 container mx-auto px-4 py-6 max-w-4xl">
          <div className="flex flex-col gap-6">
            {/* Title, under the breadcrumb trail */}
            <div className="flex flex-col gap-2">
              <Breadcrumbs crumbs={ratioCrumbs()} />
              {/* the two coins and the title share a row where they fit (task D2b-3) */}
              <div className="flex flex-wrap items-center gap-3">
                <MetalIcon code="XAU" className="w-9 h-9" />
                <h1 className="text-3xl md:text-4xl font-bold text-white font-heading">
                  Gold <span className="text-slate-500">/</span>{" "}
                  <span className="text-[#6366f1]">Silver</span> Ratio
                </h1>
                <MetalIcon code="XAG" className="w-9 h-9" />
              </div>
              {ratio !== null ? (
                <p className="text-slate-300 font-mono text-sm">
                  1 oz Gold ={" "}
                  <span className="text-white font-semibold">
                    {formatRatio(ratio)} oz Silver
                  </span>
                </p>
              ) : (
                <p className="text-slate-500 font-mono text-sm">Loading ratio…</p>
              )}
              <p className="text-xs text-slate-600 font-mono flex items-center gap-1.5 flex-wrap">
                {isStale && (
                  <span className="text-amber-400">
                    Showing cached data{staleAge !== null ? ` (${formatAge(staleAge)})` : ""} ·
                  </span>
                )}
                Provider{"'"}s last update — gold: {goldTimeLabel ?? "not provided"} · silver:{" "}
                {silverTimeLabel ?? "not provided"} · Source: gold-api.com
                <button
                  type="button"
                  onClick={() => {
                    gold.refresh()
                    silver.refresh()
                  }}
                  disabled={refreshing}
                  aria-label="Check for updated prices now"
                  className="inline-flex items-center gap-1 min-h-[44px] min-w-[44px] px-2 text-[#6366f1] hover:underline disabled:opacity-60"
                >
                  <RefreshCw className={`w-3 h-3 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
                  Refresh
                </button>
                <span role="status">{refreshing ? "Updating…" : ""}</span>
              </p>
            </div>

            {/* Gold weight ⇄ silver weight of the same value (Phase 8) */}
            <MetalUnitConverter
              metalName="Gold"
              quote={{ kind: "weight", code: "XAG", name: "Silver" }}
              pricePerTroyOunce={ratio}
              significant={ratioSignificant}
              status={ratio === null ? "Loading prices…" : null}
            />

            {/* Ratio card */}
            {/* The ratio fits its card at any width and text size (task D2b-3): 27% of the
                card's width at most, text-7xl where that is larger; the three tiles stack
                where three in a row would not hold their figures. */}
            <div className="@container glass-card p-4 sm:p-8 flex flex-col items-center gap-4 text-center">
              <p className="text-xs font-mono uppercase tracking-widest text-slate-500">
                Gold / Silver Ratio
              </p>
              <p className="text-[length:min(4.5rem,27cqi)] leading-none font-bold font-mono text-white">
                {ratio !== null ? formatRatio(ratio) : "—"}
              </p>
              <div className="w-full mt-2 grid grid-cols-1 @min-[23rem]:grid-cols-3 gap-3 text-center">
                {[
                  { label: "Gold (USD/oz)", value: goldUsd !== null ? `$${formatSignificant(goldUsd, metalPriceSignificant("XAU", goldUsd))}` : "—" },
                  { label: "Silver (USD/oz)", value: silverUsd !== null ? `$${formatSignificant(silverUsd, metalPriceSignificant("XAG", silverUsd))}` : "—" },
                  { label: "Ratio", value: ratio !== null ? `${formatRatio(ratio)} : 1` : "—" },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    className="flex flex-col gap-1 p-3 rounded-xl bg-white/5 border border-white/5"
                  >
                    <span className="text-xs text-slate-500 font-mono uppercase tracking-wider">
                      {label}
                    </span>
                    <span className="text-base font-bold text-white font-mono">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* The page's share image (the ratio), as a file */}
            <ShareImageLink image={shareImage} kind="price" />

            {/* About GSR */}
            <section className="glass-card p-6 flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-white font-heading">
                What Is the Gold/Silver Ratio?
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed font-body">
                {GOLD_SILVER_RATIO_INFO.description}
              </p>
              <p className="text-sm text-slate-300 leading-relaxed font-body">
                {GOLD_SILVER_RATIO_INFO.historical}
              </p>
              <p className="text-xs text-slate-500 italic font-body">
                💡 {GOLD_SILVER_RATIO_INFO.funFact}
              </p>
            </section>

            {/* How to interpret */}
            <section className="glass-card p-6 flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-white font-heading">
                How to Interpret the Ratio
              </h2>
              <ul className="flex flex-col gap-2.5">
                {GOLD_SILVER_RATIO_INFO.interpretation.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 text-sm text-slate-300 font-body"
                  >
                    <span className="mt-1 w-1.5 h-1.5 rounded-full bg-[#6366f1] flex-shrink-0" />
                    {point}
                  </li>
                ))}
              </ul>
            </section>

            {/* Quick links */}
            <section className="flex flex-col gap-3">
              <h2 className="text-base font-semibold text-slate-400 font-heading">
                Explore Metal Prices
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {["USD", "EUR", "GBP", "TRY"].map((cur) => (
                  <Link
                    key={cur}
                    href={`/gold-vs-${cur.toLowerCase()}`}
                    className="glass-card p-3 flex items-center justify-center gap-1.5 text-sm font-mono text-slate-300 hover:text-[#6366f1] hover:border-[#6366f1]/40 transition-all"
                  >
                    <MetalIcon code="XAU" className="w-4 h-4" /> Gold / {cur}
                  </Link>
                ))}
              </div>
            </section>

            <p className="text-xs text-slate-600 font-mono">{editorialReviewLabel(["GOLD_SILVER_RATIO"])}</p>

            <RelatedLinks links={ratioRelatedLinks()} />
          </div>
        </main>

        <footer className="text-center py-4 text-xs text-slate-600 font-mono flex flex-col items-center">
          <span>CurrencyVersus · Metal prices from gold-api.com · For educational purposes only</span>
          <MethodFooterLink />
          <FooterSiteLinks />
        </footer>
      </div>
    </>
  )
}
