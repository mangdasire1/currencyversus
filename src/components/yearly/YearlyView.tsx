import Link from "next/link"
import { ChevronDown } from "lucide-react"
import { chartGeometry } from "@/lib/chart"
import type { ChartBox } from "@/lib/chart"
import { trNumber, trDateShort, trDateLong } from "@/lib/format-tr"
import { esNumber, esDateShort, esDateLong } from "@/lib/format-es"
import { ptNumber, ptDateShort, ptDateLong } from "@/lib/format-pt"
import { frNumber, frDateShort, frDateLong } from "@/lib/format-fr"
import { TR_DIRECTION } from "@/lib/ui-tr"
import { ES_DIRECTION } from "@/lib/ui-es"
import { PT_DIRECTION } from "@/lib/ui-pt"
import { FR_DIRECTION } from "@/lib/ui-fr"
import type { DirectionText } from "@/lib/ui-text"
import type { YearRow } from "@/lib/yearly"
import { yearCells, newestFirst, yearLabel, yearlyCsvPath, yearEndPoints, yearSpan, rateText } from "@/lib/by-year"
import type { YearlyPair } from "@/lib/by-year"
import { pairPath } from "@/lib/routes"
import { Direction } from "@/components/pilot/Direction"
import { PV, MONO, SANS } from "@/components/pilot/palette"
import { yearlyText, yearLabelEs, yearLabelPt, yearLabelFr } from "@/lib/by-year-text"
import type { YearlyLang } from "@/lib/by-year-text"

const BOX: ChartBox = { width: 720, height: 220, padTop: 12, padBottom: 12 }

// Each language's formats, links and year labels. Server side only, so every
// language may sit here: none of it reaches a browser script.
interface YearlyLocale {
  num: (s: string) => string
  day: (iso: string) => string
  long: (iso: string) => string
  direction?: DirectionText
  yearLabel: (r: YearRow) => string
  methodHref: string
  pairHref: (pair: YearlyPair) => string
}
const LOCALE: Record<YearlyLang, YearlyLocale> = {
  en: { num: (s) => s, day: (iso) => iso, long: (iso) => iso, yearLabel: (r) => yearLabel(r, "en"), methodHref: "/method/#by-year", pairHref: (p) => pairPath(p.base, p.target) },
  tr: { num: trNumber, day: (iso) => trDateShort(iso)!, long: (iso) => trDateLong(iso)!, direction: TR_DIRECTION, yearLabel: (r) => yearLabel(r, "tr"), methodHref: "/tr/yontem/#yillara-gore", pairHref: (p) => p.tr!.pairPath },
  es: { num: esNumber, day: (iso) => esDateShort(iso)!, long: (iso) => esDateLong(iso)!, direction: ES_DIRECTION, yearLabel: yearLabelEs, methodHref: "/es/metodo/#por-ano", pairHref: (p) => p.es!.pairPath },
  pt: { num: ptNumber, day: (iso) => ptDateShort(iso)!, long: (iso) => ptDateLong(iso)!, direction: PT_DIRECTION, yearLabel: yearLabelPt, methodHref: "/pt/metodo/#por-ano", pairHref: (p) => p.pt!.pairPath },
  fr: { num: frNumber, day: (iso) => frDateShort(iso)!, long: (iso) => frDateLong(iso)!, direction: FR_DIRECTION, yearLabel: yearLabelFr, methodHref: "/fr/methode/#par-annee", pairHref: (p) => p.fr!.pairPath },
}

// Content of a by-year page, every language (tasks C2, C7-1, C7-2, C7-3). Server-rendered: the
// chart, the table and every note are in the static HTML; nothing waits for
// JavaScript and nothing is fetched in the browser.
//
// Narrow screens (below 640 px, task D2-3): the six-column table would show
// two or three columns and scroll sideways, so it is hidden there and the same
// figures are shown as a list, one <details> per year: the year (with its
// partial-year label), the year-end rate and the change in the summary; the
// average, low and high with their dates when it is opened. Both are in the
// static HTML, built from the same cells (yearCells); no script. From 640 px
// the table is shown as before and the list is hidden.
// The list's columns (year, year-end, change, the open/close arrow) line up
// while the list is at least 16rem wide (a container query, in rem): with
// enlarged text (200 %) a row no longer fits, so it wraps instead of making
// the page scroll sideways, and the column names above are hidden.
// (scripts/verify-yearly-list.mjs checks after every build that the list
// carries the table's figures, row for row.)
export function YearlyView({ pair, rows, lang }: { pair: YearlyPair; rows: YearRow[]; lang: YearlyLang }) {
  const { base, target } = pair
  const L = LOCALE[lang]
  const latest = rows[rows.length - 1]
  const first = rows[0]
  const t = yearlyText(pair, lang, first.year)
  const num = L.num
  const day = L.day

  // chart: year-end rates, Y axis from the lowest to the highest point; each
  // label with the precision of the year it comes from
  const points = yearEndPoints(rows)
  const g = chartGeometry(points, BOX)
  const axis = (n: number) => num(rateText(n, rows.find((r) => r.end.rate === n)?.end.sig ?? Math.min(...rows.map((r) => r.sig))))

  return (
    <>
      <p className="text-[15px] leading-relaxed" style={{ color: PV.dim }}>{t.intro}</p>

      {/* Chart: hand-drawn SVG of the year-end rates */}
      <section aria-labelledby="yearly-chart-heading" className="flex flex-col gap-3">
        <h2 id="yearly-chart-heading" className="text-lg font-semibold" style={{ ...SANS, color: PV.text }}>
          {t.chartHeading(yearSpan(rows))}
        </h2>
        <div className="rounded-2xl p-3 sm:p-4" style={{ background: PV.surface, border: `1px solid ${PV.border}` }}>
          <div className="relative" style={{ height: BOX.height }}>
            <svg role="img" aria-label={t.chartLabel(rows, axis)} viewBox={`0 0 ${BOX.width} ${BOX.height}`} preserveAspectRatio="none" width="100%" height={BOX.height} className="block">
              <line x1="0" x2={BOX.width} y1={BOX.padTop} y2={BOX.padTop} stroke={PV.border} strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
              <line x1="0" x2={BOX.width} y1={BOX.height - BOX.padBottom} y2={BOX.height - BOX.padBottom} stroke={PV.border} strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
              <path d={g.path} fill="none" stroke={PV.accentText} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="absolute left-1 top-0 -translate-y-1/2 px-1 text-xs" style={{ ...MONO, color: PV.dim, background: PV.surface }}>
              {axis(g.domain[1])}
            </span>
            <span className="absolute left-1 bottom-0 translate-y-1/2 px-1 text-xs" style={{ ...MONO, color: PV.dim, background: PV.surface }}>
              {axis(g.domain[0])}
            </span>
          </div>
          <div className="mt-3 flex justify-between text-xs" style={{ ...MONO, color: PV.faint }}>
            <span>{first.year}</span>
            <span>{latest.year}</span>
          </div>
        </div>
        <p className="text-sm" style={{ color: PV.dim }}>{t.chartNote(L.long(latest.end.date))}</p>
      </section>

      {/* Table: newest year first; below 640 px the same figures as a list of years (above) */}
      <section aria-labelledby="yearly-table-heading" className="flex flex-col gap-3">
        <h2 id="yearly-table-heading" className="text-lg font-semibold" style={{ ...SANS, color: PV.text }}>{t.tableHeading}</h2>
        <p className="text-sm" style={{ color: PV.dim }}>{t.unit}</p>
        <div className="relative hidden sm:block overflow-x-auto rounded-xl" style={{ border: `1px solid ${PV.border}` }} tabIndex={0} role="region" aria-labelledby="yearly-table-heading">
          <table className="w-full min-w-[640px] text-sm" style={{ background: PV.surface }}>
            <thead>
              <tr className="text-xs uppercase tracking-wider" style={{ color: PV.dim, borderBottom: `1px solid ${PV.border}` }}>
                {t.columns.map((c, i) => (
                  <th key={c} scope="col" className={`${i === 0 ? "text-left" : "text-right"} font-normal py-3 px-3`}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {newestFirst(rows).map((r) => {
                const c = yearCells(r)
                return (
                  <tr key={r.year} style={{ borderBottom: `1px solid ${PV.border}` }}>
                    <th scope="row" className="text-left font-normal py-3 px-3" style={{ ...MONO, color: PV.text }}>
                      {r.year}
                      {c.coverage !== "full" && (
                        <span className="block text-xs" style={{ ...SANS, color: PV.up }}>{L.yearLabel(r).replace(/^\d{4} \((.*)\)$/, "$1")}</span>
                      )}
                    </th>
                    <td className="text-right py-3 px-3" style={{ ...MONO, color: PV.text }}>
                      {num(c.end)}
                      <span className="block text-xs" style={{ color: PV.dim }}>{day(c.endDate)}</span>
                    </td>
                    <td className="text-right py-3 px-3" style={{ ...MONO, color: PV.text }}>{num(c.average)}</td>
                    <td className="text-right py-3 px-3" style={{ ...MONO, color: PV.text }}>
                      {num(c.low)}
                      <span className="block text-xs" style={{ color: PV.dim }}>{day(c.lowDate)}</span>
                    </td>
                    <td className="text-right py-3 px-3" style={{ ...MONO, color: PV.text }}>
                      {num(c.high)}
                      <span className="block text-xs" style={{ color: PV.dim }}>{day(c.highDate)}</span>
                    </td>
                    <td className="text-right py-3 px-3">
                      <Direction value={c.changePct} text={L.direction} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div data-yearly-list="" className="sm:hidden @container rounded-xl" style={{ background: PV.surface, border: `1px solid ${PV.border}` }}>
          {/* the column names, for the eye; each summary names its own figures for screen readers */}
          <div aria-hidden="true" className="hidden @3xs:grid @3xs:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto_1rem] items-center gap-x-3 px-3 py-3 text-xs uppercase tracking-wider" style={{ color: PV.dim, borderBottom: `1px solid ${PV.border}` }}>
            <span>{t.columns[0]}</span>
            <span className="text-right">{t.columns[1]}</span>
            <span className="text-right">{t.columns[5]}</span>
            <span />
          </div>
          {/* figures in the mono face and the text colour, set once here and inherited: written on
              every cell they doubled the page's size (each style is also in the page's RSC data) */}
          <ul aria-labelledby="yearly-table-heading" style={{ ...MONO, color: PV.text }}>
            {newestFirst(rows).map((r) => {
              const c = yearCells(r)
              return (
                <li key={r.year} className="border-b last:border-b-0" style={{ borderColor: PV.border }}>
                  <details className="group">
                    <summary className="flex flex-wrap @3xs:grid @3xs:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto_1rem] items-center gap-x-3 gap-y-1 min-h-[44px] px-3 py-3 text-sm cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                      <span data-cell="year" className="flex-1">
                        {r.year}
                        {c.coverage !== "full" && (
                          <span className="block text-xs" style={{ ...SANS, color: PV.up }}>{L.yearLabel(r).replace(/^\d{4} \((.*)\)$/, "$1")}</span>
                        )}
                      </span>
                      <span data-cell="end" className="text-right">
                        <span className="sr-only">{t.columns[1]}: </span>
                        {num(c.end)}
                        <span className="block text-xs" style={{ color: PV.dim }}>{day(c.endDate)}</span>
                      </span>
                      <span data-cell="change" className="text-right">
                        <span className="sr-only">{t.columns[5]}: </span>
                        <Direction value={c.changePct} text={L.direction} />
                      </span>
                      <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" style={{ color: PV.dim }} aria-hidden="true" />
                    </summary>
                    <dl className="grid grid-cols-1 @3xs:grid-cols-[auto_1fr] gap-x-4 gap-y-1 @3xs:gap-y-2 px-3 pb-3 text-sm">
                      <dt className="font-sans" style={{ color: PV.dim }}>{t.columns[2]}</dt>
                      <dd data-cell="average" className="@3xs:text-right">{num(c.average)}</dd>
                      <dt className="font-sans" style={{ color: PV.dim }}>{t.columns[3]}</dt>
                      <dd data-cell="low" className="@3xs:text-right">
                        {num(c.low)}
                        <span className="block text-xs" style={{ color: PV.dim }}>{day(c.lowDate)}</span>
                      </dd>
                      <dt className="font-sans" style={{ color: PV.dim }}>{t.columns[4]}</dt>
                      <dd data-cell="high" className="@3xs:text-right">
                        {num(c.high)}
                        <span className="block text-xs" style={{ color: PV.dim }}>{day(c.highDate)}</span>
                      </dd>
                    </dl>
                  </details>
                </li>
              )
            })}
          </ul>
        </div>
        <p className="text-sm">
          <a href={yearlyCsvPath(base, target)} download className="inline-flex items-center min-h-[44px] underline underline-offset-4" style={{ color: PV.accentText }}>
            {t.csv}
          </a>
          <span style={{ color: PV.dim }}> {t.csvNote}</span>
        </p>

        {/* How the figures are made, then what the change is not */}
        <p className="text-sm leading-relaxed" style={{ color: PV.dim }}>
          {t.method}{" "}
          <Link href={L.methodHref} className="underline underline-offset-4 inline-flex items-center min-h-[44px]" style={{ color: PV.accentText }}>
            {t.methodLink}
          </Link>
        </p>
        <p className="text-sm leading-relaxed" style={{ color: PV.text }}>{t.warning}</p>
        {t.official && <p className="text-sm leading-relaxed" style={{ color: PV.text }}>{t.official}</p>}
        <p className="text-xs" style={{ ...MONO, color: PV.faint }}>{t.source(day(latest.end.date))}</p>
      </section>

      <p className="text-[15px]">
        <Link href={L.pairHref(pair)} className="inline-flex items-center min-h-[44px] underline underline-offset-4" style={{ color: PV.accentText }}>
          {t.back}
        </Link>
      </p>
    </>
  )
}
