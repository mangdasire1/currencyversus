"use client"

import { useId, useRef } from "react"
import type { KeyboardEvent } from "react"
import type { ChartPeriod } from "@/lib/history"
import { observationSentence } from "@/lib/history"
import { chartGeometry, chartAriaLabel, DEFAULT_CHART_BOX } from "@/lib/chart"
import { formatFxRate } from "@/lib/format"
import { pairSignificantDigits } from "@/lib/ecb"
import { usedDayNote } from "@/lib/pilot-format"
import type { ChartText } from "@/lib/ui-text"
import { KeepDates } from "@/components/KeepDates"
import { Direction } from "./Direction"
import { PV, MONO, SANS } from "./palette"

const BOX = DEFAULT_CHART_BOX

interface PairChartProps {
  base: string
  target: string
  periods: ChartPeriod[]
  selected: string // period key, owned by the page (carried across a swap)
  onSelect: (key: string) => void
  // set when the current rate is newer than the chart's last day and could
  // not be added to it (pair-view.ts): said under the plot
  lag?: { chartEnd: string; rateDate: string } | null
  keepDates?: boolean // dates in the sentence under the chart stay on one line (the home page, task E1)
  text?: ChartText // a page in another language hands in its text (ui-text.ts); English by default
}

// The period tabs below 640 px, and wherever the chart is too narrow for the
// seven labels in one row (the right column of a pair page from 1024 px:
// task D2-4): equal columns, at most four (a column is at least a quarter of
// the row) and none narrower than 4em of the tabs' text (text-sm on the list,
// so the em grows with the reader's text size). From 640 px one row once the
// chart (its section, the container) is wide enough for the language's labels:
// ChartText.tabsOneRow; English here (the row: 351 px). In rem, so the width
// grows with the reader's text size as the labels do.
const PERIOD_GRID = "repeat(auto-fit, minmax(max(4em, calc((100% - 3 * 0.25rem) / 4)), 1fr))"
// text-xl where it fits; smaller only when the card is narrower than the figure
// (15% of the card's width), never below 20 px, the size at 100% text (task D2b-3)
const STAT_FIGURE = "text-[length:max(20px,min(1.25rem,15cqi))] leading-[1.4]"
// keepDates (the home page): a date is never split; where its box is narrower than
// it (enlarged text) it gets smaller, never below 12 px, text-xs at 100% text
const TILE_DATE = "text-[length:max(12px,min(0.75rem,16cqi))] leading-[1.3334] whitespace-nowrap"
const END_DATE = "text-[length:max(12px,min(0.75rem,7cqi))] leading-[1.3334] whitespace-nowrap"
const EN_TABS_ONE_ROW = "sm:@min-[23rem]:flex sm:@min-[23rem]:w-max sm:@min-[23rem]:gap-1.5"
// The selected tab's mark besides its fill: an underline under its label.
const SELECTED_MARK = { textDecorationLine: "underline", textDecorationThickness: "2px", textUnderlineOffset: "4px" } as const

// One chart, seven period tabs. The default period is rendered on the server
// (the SVG path is computed from embedded data, no client measuring), and the
// plot area has a fixed height so hydration does not shift the page.
//
// The periods are one single-choice group: WAI-ARIA tabs (tablist / tab /
// aria-selected, one tabpanel). Only the selected tab is in the Tab order;
// arrow keys, Home and End move the selection and the focus together.
//
// All seven tabs are in view without scrolling (task D2-2): below 640 px an
// equal-width grid of at most four columns (4 + 3); a column is never
// narrower than 4em, so with enlarged text the grid takes fewer columns and
// a label may wrap, but no tab overlaps another. From 640 px, one row. The
// selected tab is marked by its fill and also by an underline, so colour is
// not the only sign.
export function PairChart({ base, target, periods, selected, onSelect, lag, keepDates = false, text: t }: PairChartProps) {
  const id = useId()
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const period = periods.find((p) => p.key === selected) ?? periods[periods.length - 1]
  const sig = pairSignificantDigits(base, target)
  const fmt = (n: number) => (t ? t.number(formatFxRate(n, sig)) : formatFxRate(n, sig))
  const day = (iso: string | undefined) => (iso && t ? t.day(iso) : iso)
  const tabId = (key: string) => `${id}-tab-${key}`
  const panelId = `${id}-panel`

  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = periods.length - 1
    const next =
      e.key === "ArrowRight" || e.key === "ArrowDown" ? (index === last ? 0 : index + 1)
      : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (index === 0 ? last : index - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null
    if (next === null) return
    e.preventDefault()
    onSelect(periods[next].key)
    tabRefs.current[next]?.focus()
  }
  const g = chartGeometry(period.points, BOX)
  const first = period.points[0]
  const last = period.points.at(-1)
  const shiftNote = period.start ? (t ? t.usedDay : usedDayNote)(period.requestedStart, period.start.date) : null

  return (
    <section aria-labelledby="chart-heading" className="@container flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="chart-heading" className="text-lg font-semibold" style={{ ...SANS, color: PV.text }}>
          {t ? t.heading(base, target) : <>{base} to {target} over time</>}
        </h2>
      </div>

      <div
        className={`grid gap-1 text-sm ${t ? t.tabsOneRow : EN_TABS_ONE_ROW}`}
        style={{ gridTemplateColumns: PERIOD_GRID }}
        role="tablist"
        aria-label={t ? t.periodsLabel : "Chart period"}
      >
        {periods.map((p, i) => (
          <button
            key={p.key}
            ref={(el) => {
              tabRefs.current[i] = el
            }}
            type="button"
            role="tab"
            id={tabId(p.key)}
            aria-selected={p.key === period.key}
            aria-controls={panelId}
            tabIndex={p.key === period.key ? 0 : -1}
            onClick={() => onSelect(p.key)}
            onKeyDown={(e) => onTabKeyDown(e, i)}
            className="min-w-[44px] min-h-[44px] px-0.5 sm:px-3 py-1 rounded-lg text-sm leading-tight text-center"
            style={{
              ...MONO,
              background: p.key === period.key ? PV.selectedFill : PV.raised,
              color: p.key === period.key ? "#FFFFFF" : PV.dim,
              border: `1px solid ${p.key === period.key ? PV.selectedFill : PV.border}`,
              ...(p.key === period.key ? SELECTED_MARK : null),
            }}
          >
            {t ? t.period(p.key) : p.short}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={panelId}
        aria-labelledby={tabId(period.key)}
        tabIndex={0 /* no focusable content inside the panel (APG tabs pattern) */}
        className="rounded-2xl p-3 sm:p-4"
        style={{ background: PV.surface, border: `1px solid ${PV.border}` }}
      >
        {/* Fixed-height plot: series high top-left, low bottom-left, period ends below */}
        <div className="relative" style={{ height: BOX.height }}>
          <svg
            role="img"
            aria-label={(t ? t.ariaLabel : chartAriaLabel)(base, target, period)}
            viewBox={`0 0 ${BOX.width} ${BOX.height}`}
            preserveAspectRatio="none"
            width="100%"
            height={BOX.height}
            className="block"
          >
            <line x1="0" x2={BOX.width} y1={BOX.padTop} y2={BOX.padTop} stroke={PV.border} strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
            <line x1="0" x2={BOX.width} y1={BOX.height - BOX.padBottom} y2={BOX.height - BOX.padBottom} stroke={PV.border} strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
            <path d={g.path} fill="none" stroke={PV.accentText} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="absolute left-1 top-0 -translate-y-1/2 px-1 text-xs" style={{ ...MONO, color: PV.dim, background: PV.surface }}>
            {fmt(g.domain[1])}
          </span>
          <span className="absolute left-1 bottom-0 translate-y-1/2 px-1 text-xs" style={{ ...MONO, color: PV.dim, background: PV.surface }}>
            {fmt(g.domain[0])}
          </span>
        </div>
        {/* the two dates share a row where they fit and stack where they do not (task D2b-3) */}
        <div className="mt-3 flex flex-wrap justify-between gap-x-4 text-xs" style={{ ...MONO, color: PV.faint }}>
          <span className={keepDates ? END_DATE : undefined}>{day(first?.date) ?? "—"}</span>
          <span className={keepDates ? `ml-auto ${END_DATE}` : "ml-auto"}>{day(last?.date) ?? "—"}</span>
        </div>
        {lag && (
          <p role="note" className="mt-2 text-xs" style={{ ...MONO, color: PV.up }}>
            {t ? t.lag(t.day(lag.chartEnd), t.day(lag.rateDate)) : `Chart to ${lag.chartEnd} · Current rate ${lag.rateDate}`}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* A figure that would not fit its card (enlarged text, task D2b-3) gets smaller,
            never below its size at 100% text and never split; where it fits, text-xl. */}
        <div className="@container rounded-xl p-4" style={{ background: PV.surface, border: `1px solid ${PV.border}` }}>
          <p className="text-xs uppercase tracking-widest" style={{ color: PV.faint }}>{t ? t.change : "Change"}</p>
          <p className={`mt-1 ${STAT_FIGURE}`}><Direction value={period.changePct} text={t?.direction} /></p>
          <p className="mt-1 text-xs" style={{ ...MONO, color: PV.dim }}>
            {period.start && period.end
              ? `${fmt(period.start.rate)} → ${fmt(period.end.rate)}`
              : period.coverageStart
                ? (t ? t.coverage(t.day(period.coverageStart)) : `Data only from ${period.coverageStart}`)
                : "—"}
          </p>
        </div>
        {(
          [
            [t ? t.low : "Low", period.low],
            [t ? t.high : "High", period.high],
          ] as const
        ).map(([label, point]) => (
          <div key={label} className="@container rounded-xl p-4" style={{ background: PV.surface, border: `1px solid ${PV.border}` }}>
            <p className="text-xs uppercase tracking-widest" style={{ color: PV.faint }}>{label}</p>
            <p className={`mt-1 ${STAT_FIGURE}`} style={{ ...MONO, color: PV.text }}>{point ? fmt(point.rate) : "—"}</p>
            <p className={keepDates ? `mt-1 ${TILE_DATE}` : "mt-1 text-xs"} style={{ ...MONO, color: PV.dim }}>{day(point?.date) ?? ""}</p>
          </div>
        ))}
      </div>

      <p className="text-sm" style={{ color: PV.dim }}>
        {keepDates ? <KeepDates text={observationSentence(period)} /> : (t ? t.observation : observationSentence)(period)}
        {shiftNote && <> {keepDates ? <KeepDates text={shiftNote} /> : shiftNote}</>}
      </p>
    </section>
  )
}
