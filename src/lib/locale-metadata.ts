// Metadata of the pages in a language other than English (tasks C3, C7-0).
//
// Root layout of a language's route group (src/app/(tr)/layout.tsx, …): the
// site's base URL, its Open Graph locale, the X card. Each page then sets its
// own title, description, canonical and hreflang, and its own share image
// (/<page>/share.png) for Open Graph and X. A page's openGraph replaces the
// layout's, so siteName and locale are given again there.
import type { Metadata } from "next"
import { alternatesFor } from "./i18n-pages"
import { OG_LOCALE } from "./i18n"
import type { Locale } from "./i18n"
import { OG_SIZE } from "./og-card"

const SITE = "https://currencyversus.com"

export function localeLayoutMetadata(lang: Exclude<Locale, "en">): Metadata {
  return {
    metadataBase: new URL(SITE),
    openGraph: { siteName: "CurrencyVersus", locale: OG_LOCALE[lang], type: "website" },
    twitter: { card: "summary_large_image" },
  }
}

export function localePageMetadata(lang: Exclude<Locale, "en">, path: string, title: string, description: string, imageAlt: string): Metadata {
  const url = `${SITE}${path}`
  const image = { url: `${url}share.png`, width: OG_SIZE.width, height: OG_SIZE.height, alt: imageAlt, type: "image/png" }
  return {
    title,
    description,
    alternates: alternatesFor(path),
    openGraph: { title, description, url, siteName: "CurrencyVersus", locale: OG_LOCALE[lang], type: "website", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  }
}
