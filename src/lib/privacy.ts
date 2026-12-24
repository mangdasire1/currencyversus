// What the privacy pages state as figures (task E1, Görev 3). Pure.
//
// When a new outside address, storage key or analytics call enters the code,
// privacy.test.ts fails until both pages (src/app/(en)/privacy/,
// src/app/(tr)/tr/gizlilik/) say so; then move this date to that day.
import { FRESH_TTL, retentionFor } from "./cache.ts"

export const PRIVACY_UPDATED = "2026-12-24"

// How long saved data stays usable in the browser, in hours, by kind; older
// entries are deleted when a page of the site is next opened (cache.ts).
const hours = (ms: number) => ms / 3_600_000
export const KEPT_HOURS = {
  latest: hours(retentionFor(FRESH_TTL.latest, "fx")),
  series: hours(retentionFor(FRESH_TTL.shortHistory, "history")),
  metal: hours(retentionFor(FRESH_TTL.metal, "metal")),
}

// Cloudflare's own pages, read on 2026-12-24
export const CLOUDFLARE_ANALYTICS_URL = "https://www.cloudflare.com/web-analytics/"
export const CLOUDFLARE_ANALYTICS_DOCS_URL = "https://developers.cloudflare.com/web-analytics/data-metrics/data-origin-and-collection/"
export const CLOUDFLARE_NEL_URL = "https://developers.cloudflare.com/network-error-logging/"
export const CLOUDFLARE_PRIVACY_URL = "https://www.cloudflare.com/privacypolicy/"
