// Task D1-3: a shared two-dates link carries both dates once either changed,
// so it opens the same view on any later build; a link with one date never
// promises "fixed", and its missing end is labelled as the page's default.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { readShareState, shareQuery, sharedLinkNote, shareFixesDates, shareFieldCount } from "./share-state.ts"
import type { LinkDates } from "./share-state.ts"
import { usedDayNote } from "./pilot-format.ts"
import { trSharedLinkNote, trUsedDayNote } from "./pilot-format-tr.ts"
import { esSharedLinkNote, esUsedDayNote } from "./pilot-format-es.ts"
import { ptSharedLinkNote, ptUsedDayNote } from "./pilot-format-pt.ts"
import { frSharedLinkNote, frUsedDayNote } from "./pilot-format-fr.ts"
import { TR_TWO_DATES } from "./ui-tr.ts"
import { ES_TWO_DATES } from "./ui-es.ts"
import { PT_TWO_DATES } from "./ui-pt.ts"
import { FR_TWO_DATES } from "./ui-fr.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")
const PERIODS = ["1m", "3m", "6m", "1y", "3y", "5y", "10y"]

// Two builds a week apart: the default first date (ten years back) moves.
const BUILD_A = { period: "10y", from: "2016-12-19", periods: PERIODS, today: "2026-12-18", latest: "2026-12-18", earliest: "2005-01-03" }
const BUILD_B = { period: "10y", from: "2016-12-27", periods: PERIODS, today: "2026-12-26", latest: "2026-12-24", earliest: "2005-01-03" }

// A stand-in for the rate on a requested day: the last publication day on
// or before it (weekends fall back to Friday). Enough to compare results.
const rateOn = (day: string) => {
  const d = new Date(`${day}T00:00:00Z`)
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() - 1)
  const used = d.toISOString().slice(0, 10)
  return { used, rate: 1 + Number(used.replaceAll("-", "")) / 1e8 }
}
// What the two-dates tool shows for a state opened on a build.
const result = (search: string, build: typeof BUILD_A, todayRate: { used: string; rate: number }) => {
  const { state } = readShareState(search, build)
  const first = rateOn(state.from)
  const second = state.to === null ? todayRate : rateOn(state.to)
  return { first: first.used, second: second.used, value: (Number(state.amount) * second.rate) / first.rate }
}

test("D1-3 reproduced: only the second date changed — the link carries both dates and opens the same view on a later build", () => {
  const view = { amount: "1000", period: "10y", from: BUILD_A.from, to: "2025-01-02" } // first date left at its default
  const q = shareQuery(view, BUILD_A)
  assert.equal(q, "?amount=1000&from=2016-12-19&to=2025-01-02") // before the fix: "?amount=1000&to=2025-01-02"
  const a = result(q, BUILD_A, rateOn(BUILD_A.latest))
  const b = result(q, BUILD_B, rateOn(BUILD_B.latest))
  assert.deepEqual(b, a) // same dates, same value, whatever the build's defaults
  assert.equal(a.first, "2016-12-19")
  for (const build of [BUILD_A, BUILD_B]) {
    const r = readShareState(q, build)
    assert.deepEqual(r.dates, { from: true, to: true })
    assert.match(sharedLinkNote(r.dates, r.ignored, shareFieldCount(q)), /both dates are fixed/)
  }
  assert.ok(shareFixesDates(q.slice(1)))
})

test("D1-3: only the first date changed — 'today' travels as the publication day the sender saw, so the link is fixed", () => {
  const q = shareQuery({ amount: "100", period: "10y", from: "2020-03-02", to: null }, BUILD_A)
  assert.equal(q, "?from=2020-03-02&to=2026-12-18")
  // opened a week later: still the sender's second day, not that week's rate
  assert.deepEqual(result(q, BUILD_B, rateOn(BUILD_B.latest)), result(q, BUILD_A, rateOn(BUILD_A.latest)))
  assert.equal(readShareState(q, BUILD_B).state.to, "2026-12-18")
  // neither date changed: no dates, and "Link copied" does not promise fixed dates
  assert.equal(shareQuery({ amount: "50", period: "1y", from: BUILD_A.from, to: null }, BUILD_A), "?amount=50&period=1y")
  assert.equal(shareFixesDates("amount=50&period=1y"), false)
})

const NOTES: Record<string, (d: LinkDates, ignored: readonly string[], present: number) => string> = {
  en: sharedLinkNote, tr: trSharedLinkNote, es: esSharedLinkNote, pt: ptSharedLinkNote, fr: frSharedLinkNote,
}
// The words each language uses for "both dates are fixed" (and nothing else uses).
const FIXED: Record<string, RegExp> = { en: /fixed/, tr: /sabit\b(?!lemiyor)/, es: /son fijas/, pt: /são fixas/, fr: /sont fixées/ }
const NOT_FIXED: Record<string, RegExp> = {
  en: /does not fix|without dates/, tr: /sabitlemiyor|tarih yok/, es: /no fija|sin fechas/, pt: /não fixa|sem datas/, fr: /ne fixe pas|sans dates/,
}

test("D1-3: an older link with one date (or none) never says 'fixed' — in five languages", () => {
  const AFTER = { ...BUILD_B }
  for (const [search, missing] of [["?to=2025-01-02", "first"], ["?from=2020-03-02", "second"], ["?amount=50", "both"]] as const) {
    const r = readShareState(search, AFTER)
    for (const [lang, note] of Object.entries(NOTES)) {
      const text = note(r.dates, r.ignored, shareFieldCount(search))
      assert.doesNotMatch(text, FIXED[lang], `${lang} ${search}: ${text}`)
      assert.match(text, NOT_FIXED[lang], `${lang} ${search}: ${text}`)
    }
    // the missing end stays the page's default: not taken from the link
    if (missing !== "second") assert.equal(r.dates.from, false)
    if (missing !== "first") assert.equal(r.dates.to, false)
  }
  // and the full link still says fixed, in every language
  for (const [lang, note] of Object.entries(NOTES)) assert.match(note({ from: true, to: true }, [], 2), FIXED[lang], lang)
})

test("D1-3: the missing end is labelled 'default (moves with today)' in five languages", () => {
  assert.equal(TR_TWO_DATES.defaultDate, "Varsayılan (bugüne göre değişir)")
  for (const t of [TR_TWO_DATES, ES_TWO_DATES, PT_TWO_DATES, FR_TWO_DATES]) {
    assert.ok(t.defaultDate.length > 0)
    // "Link copied" without dates no longer claims anything about the first date being kept
    assert.doesNotMatch(t.linkCopiedToday, /segunda fecha se usará|segunda data será usada|deuxième date, c’est|İkinci tarih için/)
  }
  const tool = read("components", "pilot", "TwoDatesTool.tsx")
  assert.match(tool, /const firstIsLinkDefault = linkDates !== null && !linkDates\.from && date === defaultRequested/)
  assert.match(tool, /const secondIsLinkDefault = linkDates !== null && !linkDates\.to && secondDate === null/)
  assert.match(tool, /\{secondIsLinkDefault && <>\{defaultLabel\}\. <\/>\}/)
  assert.match(tool, /\) : firstIsLinkDefault && \(\s*<p id=\{`\$\{id\}-date-default`\}/)
  // "Link copied" promises fixed dates only when the link carries both
  assert.match(tool, /\? shareFixesDates\(sharePath\.slice\(/)
})

test("D1-3: a weekend or holiday shows the requested day and the publication day used, separately — five languages", () => {
  const notes = { en: usedDayNote, tr: trUsedDayNote, es: esUsedDayNote, pt: ptUsedDayNote, fr: frUsedDayNote }
  const shown: Record<string, [string, string]> = {
    en: ["2025-01-04", "2025-01-03"], tr: ["4 Ocak 2025", "3 Ocak 2025"], es: ["4 de enero de 2025", "3 de enero de 2025"],
    pt: ["4 de janeiro de 2025", "3 de janeiro de 2025"], fr: ["4 janvier 2025", "3 janvier 2025"],
  }
  for (const [lang, note] of Object.entries(notes)) {
    const text = note("2025-01-04", "2025-01-03") // a Saturday: Friday's rate
    assert.ok(text, lang)
    const [requested, used] = shown[lang]
    assert.ok(text.includes(requested) && text.includes(used), `${lang}: ${text}`)
    assert.equal(note("2025-01-03", "2025-01-03"), null, lang) // a publication day: no note
  }
  // the tool shows both notes: first date and a chosen second date
  const tool = read("components", "pilot", "TwoDatesTool.tsx")
  assert.match(tool, /first\.used \? note\(date, first\.used\.date\) : null/)
  assert.match(tool, /secondDate !== null && second\.used \? note\(secondDate, second\.used\.date\) : null/)
})

test("D1-3 wiring: both pages take only the dates a link fixed, label the rest, and write 'today' as the rate's day", () => {
  for (const file of [["app", "(en)", "[pair]", "PilotPairPageClient.tsx"], ["components", "pilot", "LocaleFxPage.tsx"]]) {
    const page = read(...file)
    const name = file.at(-1)
    assert.match(page, /if \(shared\.dates\.from\) setThenDate\(shared\.state\.from\)/, name)
    assert.match(page, /if \(shared\.dates\.to\) setSecondDate\(shared\.state\.to\)/, name)
    assert.match(page, /setLinkDates\(shared\.dates\)/, name)
    assert.match(page, /SharedLinkNote\(shared\.dates,|sharedLinkNote\(shared\.dates,/, name)
    assert.match(page, /\{ \.\.\.shareDefaults, latest: fxDate \?\? builtAt\.slice\(0, 10\) \}/, name)
    assert.match(page, /linkDates=\{linkDates\}/, name)
  }
})
