import Link from "next/link"
import { Header } from "@/components/Header"
import type { HeaderWidth, NavItem } from "@/components/Header"
import { Breadcrumbs } from "@/components/Breadcrumbs"
import { FooterSiteLinks } from "@/components/FooterSiteLinks"
import type { FooterSiteLinksText } from "@/components/FooterSiteLinks"
import { PV, SANS } from "@/components/pilot/palette"
import type { Crumb } from "@/lib/breadcrumbs"
import { trSection, trCrumbs, TR_HOME, TR_PAGES, TR_HEADER } from "@/lib/tr-pages"
import { esSection, esCrumbs, ES_HOME, ES_PAGES, ES_HEADER } from "@/lib/es-pages"
import { ptSection, ptCrumbs, PT_HOME, PT_PAGES, PT_HEADER } from "@/lib/pt-pages"
import { frSection, frCrumbs, FR_HOME, FR_PAGES, FR_HEADER } from "@/lib/fr-pages"
import { languageLinksFor } from "@/lib/i18n-pages"
import type { Locale } from "@/lib/i18n"

// Frame of every page in a language other than English (tasks C3, C7-1, C7-2, C7-3): the
// language's menu with the links to the page's other versions, its breadcrumb
// trail (and its BreadcrumbList), the H1, links to the language's other pages,
// and a footer with the sources and the method page. The language's home has
// no trail, and its content is that list of pages already, so it gets neither
// the trail, the list nor the footer's method link.
// Server side only: every language's words may sit here.
interface ShellText {
  header: { nav: readonly NavItem[]; home: string; navLabel: string }
  home: string
  section: (path: string) => string
  crumbs: (path: string) => Crumb[]
  crumbsLabel: string
  pages: readonly { path: string; crumb: string }[]
  pagesId: string
  pagesHeading: string
  footer: string
  method: string
  methodLink: string
  siteLinks: FooterSiteLinksText // About and Privacy (task E1): Turkish, or the English pages
}

const SHELL: Record<Exclude<Locale, "en">, ShellText> = {
  tr: {
    header: TR_HEADER,
    home: TR_HOME.tr,
    section: trSection,
    crumbs: trCrumbs,
    crumbsLabel: "Sayfa yolu",
    pages: TR_PAGES.map((p) => ({ path: p.tr, crumb: p.crumb })),
    pagesId: "tr-pages-heading",
    pagesHeading: "Türkçe sayfalar",
    footer: "CurrencyVersus · Veriler: ECB (Frankfurter API üzerinden) ve gold-api.com · Yalnızca bilgi amaçlıdır, yatırım tavsiyesi değildir",
    method: "/tr/yontem/",
    methodLink: "Rakamlar nereden geliyor, nasıl hesaplanıyor",
    siteLinks: { label: "Site hakkında", links: [{ href: "/tr/hakkinda/", label: "Hakkında" }, { href: "/tr/gizlilik/", label: "Gizlilik" }] },
  },
  es: {
    header: ES_HEADER,
    home: ES_HOME.es,
    section: esSection,
    crumbs: esCrumbs,
    crumbsLabel: "Ruta de navegación",
    pages: ES_PAGES.map((p) => ({ path: p.es, crumb: p.crumb })),
    pagesId: "es-pages-heading",
    pagesHeading: "Páginas en español",
    footer: "CurrencyVersus · Datos: BCE (a través de Frankfurter API) y gold-api.com · Solo con fines informativos; no es asesoramiento de inversión",
    method: "/es/metodo/",
    methodLink: "De dónde salen las cifras y cómo se calculan",
    siteLinks: { label: "Sobre este sitio", links: [{ href: "/about/", label: "Acerca de (en inglés)", hrefLang: "en" }, { href: "/privacy/", label: "Privacidad (en inglés)", hrefLang: "en" }] },
  },
  pt: {
    header: PT_HEADER,
    home: PT_HOME.pt,
    section: ptSection,
    crumbs: ptCrumbs,
    crumbsLabel: "Trilha de navegação",
    pages: PT_PAGES.map((p) => ({ path: p.pt, crumb: p.crumb })),
    pagesId: "pt-pages-heading",
    pagesHeading: "Páginas em português",
    footer: "CurrencyVersus · Dados: BCE (via Frankfurter API) e gold-api.com · Apenas para fins informativos; não é recomendação de investimento",
    method: "/pt/metodo/",
    methodLink: "De onde vêm os números e como são calculados",
    siteLinks: { label: "Sobre este site", links: [{ href: "/about/", label: "Sobre (em inglês)", hrefLang: "en" }, { href: "/privacy/", label: "Privacidade (em inglês)", hrefLang: "en" }] },
  },
  fr: {
    header: FR_HEADER,
    home: FR_HOME.fr,
    section: frSection,
    crumbs: frCrumbs,
    crumbsLabel: "Fil d’Ariane",
    pages: FR_PAGES.map((p) => ({ path: p.fr, crumb: p.crumb })),
    pagesId: "fr-pages-heading",
    pagesHeading: "Pages en français",
    footer: "CurrencyVersus · Données\u00a0: BCE (via Frankfurter API) et gold-api.com · À titre d’information uniquement\u00a0; ne constitue pas un conseil en investissement",
    method: "/fr/methode/",
    methodLink: "D’où viennent les chiffres et comment ils sont calculés",
    siteLinks: { label: "À propos de ce site", links: [{ href: "/about/", label: "À propos (en anglais)", hrefLang: "en" }, { href: "/privacy/", label: "Confidentialité (en anglais)", hrefLang: "en" }] },
  },
}

export function LocalePageShell({
  lang,
  path,
  title,
  width = "max-w-3xl",
  children,
}: {
  lang: Exclude<Locale, "en">
  path: string // "/tr/", "/es/euro-dolar/"
  title: React.ReactNode // null: the page puts its H1 itself (a currency pair page, in its first column: task D2-4)
  width?: HeaderWidth
  children?: React.ReactNode
}) {
  const s = SHELL[lang]
  const page = path === s.home ? null : { section: s.section(path) }
  return (
    <div className="plain-page min-h-screen flex flex-col" style={{ background: PV.bg, color: PV.text, ...SANS }}>
      <Header width={width} {...s.header} current={page?.section} languageLinks={languageLinksFor(path)} />

      <main className={`flex-1 w-full ${width} mx-auto px-4 pb-12 flex flex-col gap-8`}>
        <div className={page ? "flex flex-col gap-2" : "flex flex-col gap-2 pt-2"}>
          {page && <Breadcrumbs crumbs={s.crumbs(path)} label={s.crumbsLabel} />}
          {title !== null && <h1 className="text-[28px] sm:text-4xl font-bold leading-tight">{title}</h1>}
        </div>
        {children}

        {page && (
          <nav aria-labelledby={s.pagesId} className="flex flex-col gap-2">
            <h2 id={s.pagesId} className="text-sm font-semibold" style={{ color: PV.text }}>
              {s.pagesHeading}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {s.pages.filter((p) => p.path !== path).map((p) => (
                <li key={p.path}>
                  <Link
                    href={p.path}
                    className="inline-flex items-center min-h-[44px] px-3 rounded-lg text-sm underline-offset-4 hover:underline"
                    style={{ color: PV.text, background: PV.surface, border: `1px solid ${PV.border}` }}
                  >
                    {p.crumb}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </main>

      <footer className="text-center py-6 text-xs px-4 flex flex-col items-center" style={{ color: PV.faint }}>
        <span>{s.footer}</span>
        {page && page.section !== "method" && (
          <Link href={s.method} className="underline underline-offset-4 inline-flex items-center min-h-[44px] px-1" style={{ color: PV.dim }}>
            {s.methodLink}
          </Link>
        )}
        <FooterSiteLinks text={s.siteLinks} />
      </footer>
    </div>
  )
}
