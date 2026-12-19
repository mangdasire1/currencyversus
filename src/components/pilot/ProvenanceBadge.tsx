import type { ReactNode } from "react"
import { ChevronDown, RefreshCw } from "lucide-react"
import { PV, MONO } from "./palette"
import { formatBadgeDate } from "@/lib/pilot-format"
import { formatUtcTime } from "@/lib/utils"
import { SavedDataNote } from "@/components/SavedDataNote"

interface ProvenanceBadgeProps {
  fxDate: string | null // ECB publication date of the rate shown
  fetchedAt: string | null // when this browser last checked (ISO)
  builtAt: string // when the page was built (ISO) — "last checked" until the browser checks
  stale: boolean
  staleAgeMs: number | null
  onRefresh: () => void
  refreshing: boolean
  children?: ReactNode // between the warning and the details: the link down to the two-dates tool
}

// Under the result (task D2-4): one line of source and date, then what the
// rate is not (always shown: the reader will compare it with the bank's
// rate), the page's link down to the two-dates tool, then the details
// folded. The details live in the DOM (a native <details>), not injected on
// click, so crawlers and users without JavaScript read them too.
export function ProvenanceBadge({ fxDate, fetchedAt, builtAt, stale, staleAgeMs, onRefresh, refreshing, children }: ProvenanceBadgeProps) {
  // formatUtcTime already ends in "UTC"
  const checked = fetchedAt ? formatUtcTime(fetchedAt) : `${formatUtcTime(builtAt)} (when this page was built)`
  return (
    <div className="flex flex-col gap-3 text-sm leading-relaxed" style={{ color: PV.dim }}>
      <p data-source-line="" className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="inline-block w-2 h-2 rounded-full" style={{ background: PV.accentFill }} />
          <span>ECB daily reference rate · {formatBadgeDate(fxDate) ?? "date unavailable"}</span>
        </span>
        {stale && <SavedDataNote ageMs={staleAgeMs} />}
      </p>
      <p data-warning="">
        <strong style={{ color: PV.text }}>
          The figures are mid-market values: bank margins, transfer fees and card fees are not included, so the rate
          you are offered will differ.
        </strong>
      </p>
      {children}
      <details className="group rounded-xl" style={{ background: PV.surface, border: `1px solid ${PV.border}` }}>
        <summary className="flex items-center justify-between gap-3 min-h-[44px] px-4 py-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
          <span className="underline underline-offset-2" style={{ color: PV.accentText }}>
            <span className="group-open:hidden">Where this comes from</span>
            <span className="hidden group-open:inline">Hide details</span>
          </span>
          <ChevronDown className="w-4 h-4 shrink-0 transition-transform group-open:rotate-180" style={{ color: PV.dim }} aria-hidden="true" />
        </summary>
        <div className="px-4 pb-4 flex flex-col gap-2">
          <p>
            Rates are the European Central Bank&apos;s daily euro foreign exchange reference rates, served by the
            Frankfurter API. The ECB publishes them on business days at around 16:00 CET; they are not live market
            prices and do not change at weekends or on holidays.
          </p>
          <p style={MONO}>
            Rate date: {fxDate ?? "—"} · Last checked: {checked}
          </p>
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Check for updated rates now"
            className="self-start inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg disabled:opacity-60"
            style={{ color: PV.accentText, border: `1px solid ${PV.border}` }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
            {refreshing ? "Updating…" : "Check for updates"}
          </button>
        </div>
      </details>
    </div>
  )
}
