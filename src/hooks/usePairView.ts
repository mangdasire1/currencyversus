"use client"

import { useEffect, useMemo, useState } from "react"
import { cacheSet, cacheGetStale, FRESH_TTL } from "@/lib/cache"
import { isHistoricalPoints } from "@/lib/cache-schemas"
import { TIME_PERIODS } from "@/lib/currencies"
import { seriesRange } from "@/lib/history"
import { fetchPairSeries, historyCacheKey, seriesCacheKey } from "@/lib/pair-series"
import { startAutoRefresh, documentVisibility } from "@/lib/refresh"
import { acceptCached, retryAt } from "@/lib/backoff"
import { pageView } from "@/lib/pair-view"
import type { BuildPairData, PageView, PageViewInput } from "@/lib/pair-view"

// The view, and whether the browser's first series check has finished
// (settled) or failed with nothing saved to stand in (failed): the home page
// says "loading" or "unavailable" for a pair it has no build data for.
export type PairViewState = PageView & { settled: boolean; failed: boolean }
import type { HistoricalPoint } from "@/lib/types"

interface SeriesState {
  pairKey: string
  client: PageViewInput["client"]
  settled: boolean
  failed: boolean
}

// Every part of a pair page — converter, result line, chart, table, the
// "today" side of the two-dates tool — from one series and one day (task
// D1-1, src/lib/pair-view.ts). Used by the English pair page, by the pair
// pages in every other language (LocaleFxPage) and by the home page's chart
// and table for whichever pair is selected (task D1b-1), so they all follow
// the same rule.
//
// An empty base or target asks for nothing (the home page with a metal
// selected).
//
// build: what the static HTML shows. latest: the browser's newest rate for
// the pair (useConversion). The daily series is checked like the history
// table checked its rows before: every 12 h while the tab is visible, not
// while it is hidden, after a failure the growing wait of backoff.ts; a saved
// series stands in when a check fails.
export function usePairView(base: string, target: string, build: BuildPairData, latest: HistoricalPoint | null): PairViewState {
  const pairKey = `${base}_${target}`
  const [state, setState] = useState<SeriesState | null>(null)

  useEffect(() => {
    if (!base || !target || base === target) return
    const key = seriesCacheKey(base, target)
    const waitKey = historyCacheKey(base, target) // the request's wait after a failure (backoff.ts)
    let cancelled = false
    const controller = new AbortController()
    let fetchedAt: number | null = null

    const saved = () => {
      const hit = cacheGetStale(key, isHistoricalPoints)
      return hit && hit.data.length > 0 ? hit : null
    }
    const show = (client: SeriesState["client"], failed: boolean) => {
      if (!cancelled) setState({ pairKey, client, settled: true, failed })
    }

    const load = async () => {
      const kept = saved()
      if (kept && kept.ageMs < FRESH_TTL.shortHistory && acceptCached(waitKey, new Date(Date.now() - kept.ageMs).toISOString())) {
        fetchedAt = Date.now() - kept.ageMs
        return show({ series: kept.data, stale: false, ageMs: null }, false)
      }
      try {
        const { start, end } = seriesRange(new Date(), TIME_PERIODS)
        const series = await fetchPairSeries(base, target, start, end, controller.signal)
        if (cancelled) return
        cacheSet(key, series, FRESH_TTL.shortHistory, "history")
        fetchedAt = Date.now()
        show({ series, stale: false, ageMs: null }, false)
      } catch (err) {
        if (cancelled || (err instanceof Error && err.name === "AbortError")) return
        const fallback = saved()
        if (fallback) {
          fetchedAt = Date.now() - fallback.ageMs
          return show({ series: fallback.data, stale: true, ageMs: fallback.ageMs }, false)
        }
        // nothing saved: the build's series stays, marked as not refreshed
        setState((prev) => (prev?.pairKey === pairKey ? { ...prev, settled: true, failed: true } : { pairKey, client: null, settled: true, failed: true }))
      }
    }

    const auto = startAutoRefresh({
      freshTtlMs: FRESH_TTL.shortHistory,
      getFetchedAt: () => fetchedAt,
      retryAt: () => retryAt(waitKey),
      refresh: () => load(),
      visibility: documentVisibility(),
    })
    void auto.check()
    return () => {
      cancelled = true
      auto.stop()
      controller.abort()
    }
  }, [base, target, pairKey])

  const mine = state?.pairKey === pairKey ? state : null
  const client = mine?.client ?? null
  const settled = mine?.settled ?? false
  const failed = mine?.failed ?? false
  const latestDate = latest?.date ?? null
  const latestRate = latest?.rate ?? null
  // derived again only when an input changes, not on every keystroke
  return useMemo(
    () => ({ ...pageView({ build, client, latest: latestDate !== null && latestRate !== null ? { date: latestDate, rate: latestRate } : null, settled, failed }), settled, failed }),
    [build, client, latestDate, latestRate, settled, failed]
  )
}
