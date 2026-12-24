"use client"

import { useEffect, useId, useState } from "react"
import { fetchRateOn } from "@/lib/api"
import { EN_AMOUNT_READ } from "@/lib/amount-en"
import { formatMoney } from "@/lib/format"
import { usedDayNote, twoDatesSentence } from "@/lib/pilot-format"
import { shareFixesDates } from "@/lib/share-state"
import type { LinkDates } from "@/lib/share-state"
import { CURRENCY_MAP } from "@/lib/currencies"
import type { HistoricalPoint } from "@/lib/types"
import type { ParsedAmount, TwoDatesText } from "@/lib/ui-text"
import { KeepDates } from "@/components/KeepDates"
import { AmountReadout } from "./AmountRead"
import { PV, MONO, SANS } from "./palette"

// onOtherPage: a day or an amount wider than its box (enlarged text) gets smaller,
// never below its size at 100% text (12 / 24 px), rather than split
const BOX_DAY = "text-[length:max(12px,min(0.75rem,12cqi))] leading-[1.3334] uppercase tracking-widest"
const BOX_FIGURE = "mt-1 text-[length:max(24px,min(1.5rem,18cqi))] leading-[1.3334] break-words"

const ISO = /^\d{4}-\d{2}-\d{2}$/

interface TwoDatesToolProps {
  base: string
  target: string
  // Server-rendered default: 100 units, ten years ago (from the embedded series)
  defaultRequested: string
  defaultUsed: HistoricalPoint | null
  // First date, owned by the page so a swap can carry it to the reverse pair
  date: string
  onDateChange: (date: string) => void
  // Second date; null = today (the current rate). Owned by the page.
  secondDate: string | null
  onSecondDateChange: (date: string | null) => void
  // Amount, owned by the page so the share link can carry it; read by the
  // page in its number format, with the reader's pick between "1" and
  // "1,000" (AmountRead.tsx useAmountChoice, task D1-2)
  amount: string
  onAmountChange: (amount: string) => void
  amountField: { parsed: ParsedAmount; ask: boolean; choose: (canonical: string) => void }
  // this view's address on the site ("/usd-vs-try/?from=…"), with the amount
  // only when asked (task D1-5); built when the link is shown or copied
  shareLink: (withAmount: boolean) => string
  sharedNote: string | null // set when the page was opened from a shared link
  // the dates that link fixed (null: not opened from a link); an end it did
  // not fix is labelled as the page's default (task D1-3)
  linkDates: LinkDates | null
  // the pair's first publication day (task D1-4): 2005-01-03 for TRY pairs,
  // 2000-01-13 for BRL pairs; no date before it can be chosen
  earliest: string
  earliestNote: string | null // why, for TRY pairs (the new lira)
  currentRate: number | null
  currentDate: string | null // ECB date of the current rate
  builtAt: string // ISO; server and first client render use it as "today"
  // A page in another language hands in its text, figures and amount input
  // ("1.000,5") (ui-text.ts); the arithmetic and the fetches are the same.
  text?: TwoDatesText
  // The tool stands on another page than its link's (the home page, task E1):
  // "Share" leaves the address bar alone — it would name a page that is not the
  // one shown — and a failed copy shows the link itself. Dates in the sentence
  // and the figures are never split.
  onOtherPage?: boolean
}

interface Loaded {
  requested: string
  used: HistoricalPoint
}

// The rate on one requested date: fetched when the date changes, aborted when
// it changes again. `known` is a value the page already has (the default
// date's, from the page's series): no request for it, and it follows the page
// when its day moves (task D1-1).
function useRateOn(requested: string | null, valid: boolean, base: string, target: string, known: Loaded | null, loadError: string) {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const hit = known && known.requested === requested ? known : loaded && loaded.requested === requested ? loaded : null
  const have = hit !== null
  useEffect(() => {
    if (requested === null || !valid || have) return
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    fetchRateOn(requested, base, target, controller.signal)
      .then((r) => setLoaded({ requested, used: { date: r.date, rate: r.rate } }))
      .catch((err: Error) => {
        if (err.name !== "AbortError") setError(loadError)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [requested, valid, base, target, have, loadError])
  return { used: requested !== null ? (hit?.used ?? null) : null, loading: loading && !have, error: have ? null : error }
}

// "Same amount, two dates": what an amount converted to on two dates. The
// second date is today unless one is chosen.
export function TwoDatesTool({
  base,
  target,
  defaultRequested,
  defaultUsed,
  date,
  onDateChange,
  secondDate,
  onSecondDateChange,
  amount,
  onAmountChange,
  amountField,
  shareLink,
  sharedNote,
  linkDates,
  earliest,
  earliestNote,
  currentRate,
  currentDate,
  builtAt,
  text: t,
  onOtherPage = false,
}: TwoDatesToolProps) {
  const id = useId()
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle")
  const [shareState, setShareState] = useState<"idle" | "copied" | "failed">("idle")
  // "Include the amount": off unless ticked, every time the page opens (task D1-5)
  const [includeAmount, setIncludeAmount] = useState(false)

  // Same value on server and first client render (no hydration mismatch on
  // the inputs' max); the real date is set after mount.
  const [today, setToday] = useState(builtAt.slice(0, 10))
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), [])
  const inRange = (d: string) => ISO.test(d) && d >= earliest && d <= today
  const dateValid = inRange(date)
  const secondValid = secondDate === null || inRange(secondDate)

  // the page's number format: "1.000,5" in Turkish, "1,000.5" in English (amount-input.ts)
  const parsed = amountField.parsed
  const value = parsed.ok ? parsed.value : null
  const amountError = parsed.ok ? null : parsed.error
  const loadError = t ? t.loadError : "The rate for that date could not be loaded. Please try again."

  const first = useRateOn(date, dateValid, base, target, defaultUsed ? { requested: defaultRequested, used: defaultUsed } : null, loadError)
  const second = useRateOn(secondDate, secondValid, base, target, null, loadError)

  // Second side: a chosen date's rate, or today's (current) rate.
  const secondPoint: HistoricalPoint | null =
    secondDate === null ? (currentRate !== null && currentDate ? { date: currentDate, rate: currentRate } : null) : second.used

  const dec = CURRENCY_MAP[target]?.decimals ?? 2
  const money = (n: number) => (t ? t.money(formatMoney(n, dec), target) : `${formatMoney(n, dec)} ${target}`)
  const day = (iso: string) => (t ? t.day(iso) : iso)
  const firstValue = first.used && value !== null ? value * first.used.rate : null
  const secondValue = secondPoint && value !== null ? value * secondPoint.rate : null
  const note = t ? t.usedDay : usedDayNote
  const notes = [
    first.used ? note(date, first.used.date) : null,
    secondDate !== null && second.used ? note(secondDate, second.used.date) : null,
  ].filter((n): n is string => n !== null)
  const sentence =
    value !== null && first.used && secondPoint && firstValue !== null && secondValue !== null
      ? (t ? t.sentence : twoDatesSentence)(value, base, target, { date: first.used.date, value: firstValue }, { date: secondPoint.date, value: secondValue })
      : null

  // A new result invalidates "Copied".
  useEffect(() => setCopyState("idle"), [sentence])
  // The link: the amount only when ticked and valid (never the raw text).
  const sharePath = shareLink(includeAmount && parsed.ok)
  useEffect(() => setShareState("idle"), [sharePath])

  // The link to this exact view. Copied, never sent anywhere. The address bar
  // is written here and only here: while the view is edited it stays in
  // memory (replaceState: no new history entry).
  async function share() {
    if (!onOtherPage) window.history.replaceState(window.history.state, "", sharePath)
    const url = `${window.location.origin}${sharePath}`
    try {
      await navigator.clipboard.writeText(url)
      setShareState("copied")
    } catch {
      setShareState("failed") // the address bar already holds the same link
    }
  }

  async function copy() {
    if (!sentence) return
    try {
      await navigator.clipboard.writeText(sentence)
      setCopyState("copied")
    } catch {
      setCopyState("failed") // the sentence stays on screen to copy by hand
    }
  }

  // An end the opened link did not fix, still at the page's default.
  const firstIsLinkDefault = linkDates !== null && !linkDates.from && date === defaultRequested
  const secondIsLinkDefault = linkDates !== null && !linkDates.to && secondDate === null
  const defaultLabel = t ? t.defaultDate : "Default (moves with today)"

  const secondLabel = secondDate === null ? `Today${currentDate ? ` (ECB ${currentDate})` : ""}` : `On ${second.used ? second.used.date : secondDate}`

  const inputStyle = { ...MONO, background: PV.raised, border: `1px solid ${PV.border}`, color: PV.text, colorScheme: "dark" as const }

  return (
    <section aria-labelledby={`${id}-h`} className="flex flex-col gap-4">
      <h2 id={`${id}-h`} className="text-lg font-semibold" style={{ ...SANS, color: PV.text }}>
        {t ? t.heading : "Same amount, two dates"}
      </h2>
      {sharedNote && (
        <p role="status" className="text-sm rounded-xl p-3" style={{ color: PV.text, background: PV.surface, border: `1px solid ${PV.border}` }}>
          {sharedNote}
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-amount`} className="text-xs uppercase tracking-widest" style={{ color: PV.faint }}>
            {t ? t.amountLabel(base) : <>Amount ({base})</>}
          </label>
          <input
            id={`${id}-amount`}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={amount}
            onChange={(e) => onAmountChange(e.target.value)}
            aria-invalid={amountError !== null}
            aria-describedby={amountError ? `${id}-amount-error` : `${id}-amount-read`}
            className="w-full min-w-0 rounded-xl px-4 py-3 min-h-[44px] focus:outline-none"
            style={inputStyle}
          />
          {amountError && (
            <p id={`${id}-amount-error`} role="alert" className="text-xs" style={{ color: PV.up }}>{amountError}</p>
          )}
          <AmountReadout
            id={`${id}-amount-read`}
            raw={amount}
            parsed={parsed}
            ask={amountField.ask}
            onChoose={amountField.choose}
            code={base}
            text={t ? t.amountRead : EN_AMOUNT_READ}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-date`} className="text-xs uppercase tracking-widest" style={{ color: PV.faint }}>
            {t ? t.firstDate : "First date"}
          </label>
          <input
            id={`${id}-date`}
            type="date"
            min={earliest}
            max={today}
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
            aria-invalid={!dateValid}
            aria-describedby={!dateValid ? `${id}-date-error` : firstIsLinkDefault ? `${id}-date-default` : undefined}
            className="w-full min-w-0 rounded-xl px-4 py-3 min-h-[44px] focus:outline-none"
            style={inputStyle}
          />
          {!dateValid ? (
            <p id={`${id}-date-error`} role="alert" className="text-xs" style={{ color: PV.up }}>
              {t ? t.range(earliest, today) : <>Choose a date between {earliest} and {today}.</>}
              {earliestNote && ISO.test(date) && date < earliest && <> {earliestNote}</>}
            </p>
          ) : firstIsLinkDefault && (
            <p id={`${id}-date-default`} className="text-xs" style={{ color: PV.dim }}>{defaultLabel}</p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-date2`} className="text-xs uppercase tracking-widest" style={{ color: PV.faint }}>
            {t ? t.secondDate : "Second date"}
          </label>
          <input
            id={`${id}-date2`}
            type="date"
            min={earliest}
            max={today}
            value={secondDate ?? today}
            onChange={(e) => onSecondDateChange(e.target.value === today ? null : e.target.value)}
            aria-invalid={!secondValid}
            aria-describedby={!secondValid ? `${id}-date2-error` : `${id}-date2-hint`}
            className="w-full min-w-0 rounded-xl px-4 py-3 min-h-[44px] focus:outline-none"
            style={inputStyle}
          />
          {!secondValid ? (
            <p id={`${id}-date2-error`} role="alert" className="text-xs" style={{ color: PV.up }}>
              {t ? t.range(earliest, today) : <>Choose a date between {earliest} and {today}.</>}
              {earliestNote && secondDate !== null && ISO.test(secondDate) && secondDate < earliest && <> {earliestNote}</>}
            </p>
          ) : (
            <p id={`${id}-date2-hint`} className="text-xs" style={{ color: PV.dim }}>
              {secondIsLinkDefault && <>{defaultLabel}. </>}
              {secondDate === null ? (t ? t.todayHint : "Today: the latest ECB reference rate.") : (
                <button type="button" onClick={() => onSecondDateChange(null)} className="underline underline-offset-4 min-h-[44px]" style={{ color: PV.accentText }}>
                  {t ? t.backToToday : "Back to today"}
                </button>
              )}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" aria-live="polite">
        <div className={onOtherPage ? "@container rounded-xl p-4 min-w-0" : "rounded-xl p-4 min-w-0"} style={{ background: PV.surface, border: `1px solid ${PV.border}` }}>
          <p className={onOtherPage ? BOX_DAY : "text-xs uppercase tracking-widest"} style={{ color: PV.faint }}>
            {t ? t.onDay(day(first.used ? first.used.date : date)) : onOtherPage ? <KeepDates text={`On ${first.used ? first.used.date : date}`} /> : <>On {first.used ? first.used.date : date}</>}
          </p>
          <p className={onOtherPage ? BOX_FIGURE : "mt-1 text-2xl break-words"} style={{ ...MONO, color: PV.text }}>
            {first.loading ? "…" : firstValue !== null ? money(firstValue) : "—"}
          </p>
        </div>
        <div className={onOtherPage ? "@container rounded-xl p-4 min-w-0" : "rounded-xl p-4 min-w-0"} style={{ background: PV.surface, border: `1px solid ${PV.border}` }}>
          <p className={onOtherPage ? BOX_DAY : "text-xs uppercase tracking-widest"} style={{ color: PV.faint }}>
            {t
              ? secondDate === null ? t.today(currentDate ? day(currentDate) : null) : t.onDay(day(second.used ? second.used.date : secondDate))
              : onOtherPage ? <KeepDates text={secondLabel} /> : secondLabel}
          </p>
          <p className={onOtherPage ? BOX_FIGURE : "mt-1 text-2xl break-words"} style={{ ...MONO, color: PV.text }}>
            {second.loading ? "…" : secondValue !== null ? money(secondValue) : "—"}
          </p>
        </div>
      </div>

      {notes.map((n) => <p key={n} className="text-sm" style={{ color: PV.dim }}>{onOtherPage ? <KeepDates text={n} /> : n}</p>)}
      {first.error && <p role="alert" className="text-sm" style={{ color: PV.up }}>{first.error}</p>}
      {second.error && <p role="alert" className="text-sm" style={{ color: PV.up }}>{second.error}</p>}

      {sentence && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-xl p-4" style={{ background: PV.surface, border: `1px solid ${PV.border}` }}>
          <p className="text-sm flex-1 min-w-0 break-words" style={{ color: PV.text }}>{onOtherPage ? <KeepDates text={sentence} /> : sentence}</p>
          <button
            type="button"
            onClick={copy}
            className="self-start sm:self-auto inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-4 rounded-xl text-sm font-semibold"
            style={{ ...MONO, background: PV.selectedFill, color: "#FFFFFF" }}
          >
            {t ? t.copy : "Copy sentence"}
          </button>
          <span role="status" className="text-xs" style={{ color: PV.dim }}>
            {copyState === "copied" ? (t ? t.copied : "Copied.") : copyState === "failed" ? (t ? t.copyFailed : "Could not copy; select the sentence to copy it.") : ""}
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex items-center gap-2 min-h-[44px] pr-2 text-sm cursor-pointer" style={{ color: parsed.ok ? PV.text : PV.dim }}>
          <input
            type="checkbox"
            checked={includeAmount && parsed.ok}
            disabled={!parsed.ok}
            onChange={(e) => setIncludeAmount(e.target.checked)}
            className="w-5 h-5"
            style={{ accentColor: PV.selectedFill }}
          />
          {t ? t.includeAmount : "Include the amount"}
        </label>
        <button
          type="button"
          onClick={share}
          className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-4 rounded-xl text-sm"
          style={{ ...MONO, background: PV.raised, border: `1px solid ${PV.border}`, color: PV.text }}
        >
          {t ? t.share : "Share this comparison"}
        </button>
        <span role="status" className={onOtherPage ? "text-xs min-w-0 break-words" : "text-xs"} style={{ color: PV.dim }}>
          {shareState === "copied"
            ? shareFixesDates(sharePath.slice(sharePath.indexOf("?") + 1 || sharePath.length))
              ? t ? t.linkCopiedFixed : "Link copied. Both dates are fixed in it."
              : t ? t.linkCopiedToday : "Link copied. It carries no dates: it opens with the page's default dates, which move with today."
            : shareState === "failed"
              ? t ? t.shareFailed : onOtherPage ? `Could not copy. The link: ${window.location.origin}${sharePath}` : "Could not copy; the link is in the address bar."
              : ""}
        </span>
      </div>

      <p className="text-sm" style={{ color: PV.dim }}>
        {t ? (
          t.notAReturn
        ) : (
          <>
            This compares exchange rates on two dates. It is not an investment return: it does not account for inflation,
            interest earned, or any fee.
          </>
        )}
      </p>
    </section>
  )
}
