// Page languages (tasks C3, C7). English is the site's language and every
// shared component's default; each other language has its own route group
// and root layout (src/app/(tr)/, …) with its own <html lang>, its own page
// list (tr-pages.ts, …) and its own text modules, loaded only by its pages.
export type Locale = "en" | "tr" | "es" | "pt" | "fr"

// In the order the language links and hreflang list them, English first.
export const LOCALES: readonly Locale[] = ["en", "tr", "es", "pt", "fr"]

// A language's name in that language: the text of a link to it.
export const LANGUAGE_NAME: Readonly<Record<Locale, string>> = { en: "English", tr: "Türkçe", es: "Español", pt: "Português", fr: "Français" }

// Open Graph locale of a language's pages (the English pages give none).
export const OG_LOCALE: Readonly<Record<Exclude<Locale, "en">, string>> = { tr: "tr_TR", es: "es_ES", pt: "pt_BR", fr: "fr_FR" }
