import Link from "next/link"
import { ChevronDown, TrendingUp } from "lucide-react"
import { PV } from "./pilot/palette"
import type { LanguageLink } from "@/lib/i18n-pages"
import type { Locale } from "@/lib/i18n"

// The site header, on every page: the logo (a link home) and the main menu —
// Currencies, Metals, Method — as plain <a href> in the static HTML.
//
// - It sits in the same column as the page's content (`width`), so the logo
//   lines up with the title and the menu with the content's right edge.
// - One row at every width, down to 320 px (task D2-1): the logo's name
//   shows wherever it fits beside the menu, else the icon alone (task D2b-1;
//   the name stays in the HTML for screen readers and search engines), and
//   below 640 px the menu links get less padding; every link and
//   the language button stay at least 44 x 44 px. With enlarged text (200 %)
//   that row no longer fits, so the header and the menu may still wrap: one
//   row as long as it fits, never a page that scrolls sideways.
// - The section the page belongs to is marked with aria-current.
// - Pages in another language hand in their menu, its name and their home
//   (e.g. TR_HEADER, src/lib/tr-pages.ts): the logo leads to that home. The
//   English menu is the default, so no other language's words are needed here.
// - A page with versions in other languages shows one language button last in
//   the menu row (task D2-1): the page's language as a short name ("EN", "TR"),
//   with the word for "language" beside it from 640 px. It is a
//   details element with a summary, so it opens without script; the list under it is a
//   real <a href> to each version, named in that language and marked with its
//   lang and hreflang (languageLinksFor, src/lib/i18n-pages.ts, computed by
//   the page on the server). A page with no other version shows no button.
// - Below 430 px the three links and the language button go into one menu
//   button (task C1-2), so that the logo's name fits beside it at 360 px in
//   every language: the same details and summary, the page's links and then
//   its language versions in the list under it. From 430 px the row is as
//   before. Both are in the static HTML; CSS shows one of them.
//   Escape and a click outside close it (LANGUAGE_MENU_SCRIPT, once per
//   document in src/app/site-document.tsx).
// - The logo's accessible name says where it leads, in the page's language
//   (logoLabel); it starts with the visible name, CurrencyVersus.
//
// No source label here: the footers name the sources (ECB via Frankfurter,
// gold-api.com for metals).
export const NAV = [
  { key: "currencies", href: "/currencies/", label: "Currencies" },
  { key: "metals", href: "/metals/", label: "Metals" },
  { key: "method", href: "/method/", label: "Method" },
] as const

export type NavKey = (typeof NAV)[number]["key"]

// The language button closes on Escape (focus back on it) and on a click
// outside it. Without script it still opens and closes with Enter, Space and
// a click: this only adds the two ways out.
export const LANGUAGE_MENU_SCRIPT =
  'addEventListener("keydown",function(e){var d=document.querySelector("header details[open]");if(e.key==="Escape"&&d){d.open=false;d.querySelector("summary").focus()}});' +
  'addEventListener("click",function(e){var d=document.querySelector("header details[open]");if(d&&!d.contains(e.target))d.open=false})'
export interface NavItem {
  key: string
  href: string
  label: string
}

// The content column each page uses (its <main> max width). The currency
// pair pages are one column up to 1024 px and two from it (task D2-4).
export type HeaderWidth = "max-w-6xl" | "max-w-4xl" | "max-w-3xl" | "max-w-3xl lg:max-w-6xl"

export function Header({
  width = "max-w-6xl",
  current,
  nav = NAV,
  home = "/",
  navLabel = "Main",
  lang = "en",
  languageLabel = "Language",
  logoLabel = "CurrencyVersus home",
  menuLabel = "Menu",
  languageLinks = [],
}: {
  width?: HeaderWidth
  current?: string // the key of the page's section in `nav`
  nav?: readonly NavItem[]
  home?: string
  navLabel?: string
  lang?: Locale // the page's language, shown on the language button
  languageLabel?: string // "Language" in the page's language
  logoLabel?: string // the logo link's name: "CurrencyVersus home"
  menuLabel?: string // the menu button below 430 px: "Menu" in the page's language
  languageLinks?: readonly LanguageLink[]
}) {
  return (
    <header className={`relative z-10 w-full ${width} mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-x-2 sm:gap-x-6`}>
      {/* The name shows wherever it fits beside the menu (task D2b-1): the box is one
          line tall (2.75rem: it grows with the reader's text size) and clips; icon and
          name wrap inside the link, so a name that does not fit goes to the clipped
          second line and the icon stays. No width written here: it holds for every
          language's menu and text size. */}
      <div className="flex-1 min-w-[44px] h-[2.75rem] overflow-hidden">
        <Link href={home} aria-label={logoLabel} className="flex flex-wrap items-center gap-x-2 max-w-full w-fit min-h-[44px] min-w-[44px]">
          <span className="flex items-center h-[2.75rem]">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg" style={{ background: PV.raised, border: `1px solid ${PV.border}` }}>
              <TrendingUp className="w-4 h-4" style={{ color: PV.accentText }} aria-hidden="true" />
            </span>
          </span>
          <span data-wordmark="" className="whitespace-nowrap text-[0.9375rem] sm:text-lg font-bold tracking-tight" style={{ color: PV.text, fontFamily: "var(--font-space-grotesk), system-ui, sans-serif" }}>
            Currency<span style={{ color: PV.accentText }}>Versus</span>
          </span>
        </Link>
      </div>
      <nav aria-label={navLabel} className="-mr-1 sm:-mr-3">
        {/* below 430 px: one menu button with the links and the language versions (task C1-2) */}
        <details className="min-[430px]:hidden">
          <summary
            className="inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] px-1 text-sm whitespace-nowrap cursor-pointer list-none [&::-webkit-details-marker]:hidden rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ color: PV.text, outlineColor: PV.accentText }}
          >
            <span className="font-semibold">{menuLabel}</span>
            <ChevronDown className="w-3.5 h-3.5" style={{ color: PV.dim }} aria-hidden="true" />
          </summary>
          <ul className="absolute right-4 top-full -mt-1 w-max max-w-[calc(100%-2rem)] py-1 rounded-lg shadow-lg" style={{ background: PV.raised, border: `1px solid ${PV.border}` }}>
            {nav.map(({ key, href, label }) => (
              <li key={key}>
                <Link
                  href={href}
                  aria-current={current === key ? "page" : undefined}
                  className="flex items-center min-h-[44px] min-w-[44px] px-4 text-sm underline-offset-4 hover:underline"
                  style={{ color: current === key ? PV.text : PV.dim, fontWeight: current === key ? 600 : 400 }}
                >
                  {label}
                </Link>
              </li>
            ))}
            {languageLinks.length > 0 && (
              <li className="mt-1 pt-1" style={{ borderTop: `1px solid ${PV.border}` }}>
                <span className="block px-4 pt-1 text-xs" style={{ color: PV.dim }}>{languageLabel}</span>
                <ul>
                  {languageLinks.map((link) => (
                    <li key={link.lang}>
                      <a href={link.href} hrefLang={link.lang} lang={link.lang} className="flex items-center min-h-[44px] min-w-[44px] px-4 text-sm underline underline-offset-4" style={{ color: PV.text }}>
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            )}
          </ul>
        </details>
        <ul className="flex flex-wrap items-center max-[430px]:hidden">
          {nav.map(({ key, href, label }) => (
            <li key={key}>
              <Link
                href={href}
                aria-current={current === key ? "page" : undefined}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-1 sm:px-3 text-sm whitespace-nowrap underline-offset-4 hover:underline"
                style={{ color: current === key ? PV.text : PV.dim, fontWeight: current === key ? 600 : 400 }}
              >
                {label}
              </Link>
            </li>
          ))}
          {languageLinks.length > 0 && (
            <li>
              {/* not positioned: the list is placed against the header (relative), so
                  it stays on screen even when enlarged text wraps the button to the left */}
              <details>
                <summary
                  className="inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] px-1 sm:px-3 text-sm whitespace-nowrap cursor-pointer list-none [&::-webkit-details-marker]:hidden rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ color: PV.text, outlineColor: PV.accentText }}
                >
                  <span className="sr-only sm:not-sr-only" style={{ color: PV.dim }}>{languageLabel}</span>
                  <span className="font-semibold">{lang.toUpperCase()}</span>
                  <ChevronDown className="w-3.5 h-3.5" style={{ color: PV.dim }} aria-hidden="true" />
                </summary>
                <ul className="absolute right-4 top-full -mt-1 w-max max-w-[calc(100%-2rem)] py-1 rounded-lg shadow-lg" style={{ background: PV.raised, border: `1px solid ${PV.border}` }}>
                  {languageLinks.map((link) => (
                    <li key={link.lang}>
                      {/* another root layout: a full page load either way, so a plain <a> */}
                      <a
                        href={link.href}
                        hrefLang={link.lang}
                        lang={link.lang}
                        className="flex items-center min-h-[44px] min-w-[44px] px-4 text-sm underline underline-offset-4"
                        style={{ color: PV.text }}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          )}
        </ul>
      </nav>
    </header>
  )
}
