import Link from "next/link"
import { PV } from "@/components/pilot/palette"

export interface FooterSiteLink {
  href: string
  label: string
  hrefLang?: "en" // set where the link leaves the page's language (Spanish, Portuguese, French)
}

export interface FooterSiteLinksText {
  label: string // the list's name for screen readers
  links: readonly FooterSiteLink[]
}

const EN: FooterSiteLinksText = {
  label: "About this site",
  links: [
    { href: "/about/", label: "About" },
    { href: "/privacy/", label: "Privacy" },
  ],
}

// About and Privacy, in every page's footer (task E1, Görev 3). The English
// words are the default; LocalePageShell hands in the others. This block, and
// only this block, is left out of the sitemap's fingerprint (lastmod.ts, by
// data-site-links): two links in a footer are no new content on 287 pages.
export function FooterSiteLinks({ text = EN }: { text?: FooterSiteLinksText }) {
  const className = "underline underline-offset-4 inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-2"
  return (
    <nav data-site-links="" aria-label={text.label} className="flex flex-wrap justify-center text-xs">
      {text.links.map(({ href, label, hrefLang }) =>
        hrefLang ? (
          // another root layout: a full page load either way, so a plain <a>
          <a key={href} href={href} hrefLang={hrefLang} className={className} style={{ color: PV.dim }}>
            {label}
          </a>
        ) : (
          <Link key={href} href={href} className={className} style={{ color: PV.dim }}>
            {label}
          </Link>
        ),
      )}
    </nav>
  )
}
