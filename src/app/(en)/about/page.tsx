import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/Header"
import { FooterSiteLinks } from "@/components/FooterSiteLinks"
import { MethodFooterLink } from "@/components/RelatedLinks"
import { InfoSection, InfoList, OutLink, ContactEmail } from "@/components/InfoText"
import { alternatesFor, languageLinksFor } from "@/lib/i18n-pages"
import { CURRENCIES } from "@/lib/currencies"
import { SITE_OWNER_NAME, REPO_URL, ISSUES_URL } from "@/lib/site-owner"
import { PV, SANS } from "@/components/pilot/palette"

// About (task E1, Görev 3). Every statement on how figures are checked names a
// check this repository runs: verify-by-year, verify-i18n, verify-metals (each
// fails the build) and check-production (daily, production-monitor.yml).
const PATH = "/about/"

export const metadata: Metadata = {
  title: "About — What This Site Does and Does Not Do | CurrencyVersus",
  description:
    "CurrencyVersus shows what an amount was worth in another currency on two dates, from ECB reference rates. What it does not do, where the data comes from, how the figures are checked, and how to report an error.",
  alternates: alternatesFor(PATH), // canonical + hreflang (Turkish version: /tr/hakkinda/)
}

const link = { color: PV.accentText }

export default function AboutPage() {
  return (
    <div className="plain-page min-h-screen flex flex-col" style={{ background: PV.bg, color: PV.text, ...SANS }}>
      <Header width="max-w-3xl" languageLinks={languageLinksFor(PATH)} />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 pb-12 flex flex-col gap-10">
        <div className="flex flex-col gap-2 pt-2">
          <h1 className="text-[28px] sm:text-4xl font-bold leading-tight">About Currency<wbr />Versus</h1>
          <p className="text-[15px] leading-relaxed" style={{ color: PV.dim }}>
            CurrencyVersus is a free site that shows what an amount was worth in another currency on two dates.
          </p>
          {SITE_OWNER_NAME && (
            <p className="text-[15px] leading-relaxed" style={{ color: PV.dim }}>It is run by {SITE_OWNER_NAME}.</p>
          )}
        </div>

        <InfoSection id="does" title="What it does">
          <p>
            It converts between {CURRENCIES.length} currencies at the European Central Bank&apos;s (ECB) daily reference rates, puts
            the same amount side by side at the rates of two dates, and shows charts and tables that go back up to 10 years.
            The records start on 1999-01-04 at the earliest; for some currencies they start later, for the Turkish lira on
            2005-01-03.
          </p>
          <p>
            It also shows the current spot prices of gold, silver, platinum and palladium. It has no historical prices for
            these metals.
          </p>
        </InfoSection>

        <InfoSection id="does-not" title="What it does not do">
          <InfoList>
            <li>It does not show live rates. The ECB publishes its rates once per business day; movement during the day is not visible here.</li>
            <li>It does not quote the price of a bank, an exchange office or a jeweller. Margins, fees and taxes are not included.</li>
            <li>It does not give investment advice and makes no forecasts.</li>
            <li>It does not transfer money, and nothing can be bought or sold here.</li>
          </InfoList>
        </InfoSection>

        <InfoSection id="data" title="Where the data comes from">
          <p>
            Currency rates are the ECB&apos;s reference rates, served by the <OutLink href="https://frankfurter.dev">Frankfurter API</OutLink>.
            Metal prices come from <OutLink href="https://gold-api.com">gold-api.com</OutLink>. The{" "}
            <Link href="/method/" className="underline underline-offset-4" style={link}>method page</Link> explains how each figure is calculated.
          </p>
        </InfoSection>

        <InfoSection id="checks" title="How the figures are checked">
          <p>
            Before each new version is published, the site&apos;s own pages are checked automatically. If a check fails, the new
            version is not published and the previous one stays online. Among other things:
          </p>
          <InfoList>
            <li>On the by-year pages, the last complete year is calculated a second time from ECB rates requested separately, and compared with the page.</li>
            <li>The rates and prices on the pages in other languages are compared with those on the English pages.</li>
            <li>A metal page without a price is not published.</li>
          </InfoList>
          <p>
            Once a day, another check looks at the date of the rate that is online, to see whether it has fallen behind. None
            of this rules out a mistake: if you see one, please report it.
          </p>
        </InfoSection>

        <InfoSection id="source" title="The source code is public">
          <p>
            The code that runs this site, its calculations and its checks included, can be read on GitHub:{" "}
            <OutLink href={REPO_URL}>{REPO_URL.replace("https://", "")}</OutLink>.
          </p>
        </InfoSection>

        <InfoSection id="contact" title="Contact and reporting an error">
          <p>
            Write to <ContactEmail />. If you have a GitHub account, you can also{" "}
            <OutLink href={ISSUES_URL}>open an issue</OutLink>; issues are public.
          </p>
          <p>
            For a figure that looks wrong, it helps to include the page address, the figure you saw, the figure you expected
            and where it comes from, and the date and time you looked (with your time zone).
          </p>
        </InfoSection>
      </main>

      <footer className="text-center py-6 text-xs px-4 flex flex-col items-center" style={{ color: PV.faint }}>
        <span>CurrencyVersus · Data from ECB via Frankfurter API and gold-api.com · For information only, not financial advice</span>
        <MethodFooterLink />
        <FooterSiteLinks />
      </footer>
    </div>
  )
}
