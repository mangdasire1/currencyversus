import type { Metadata } from "next"
import { Header } from "@/components/Header"
import { FooterSiteLinks } from "@/components/FooterSiteLinks"
import { MethodFooterLink } from "@/components/RelatedLinks"
import { InfoSection, InfoList, OutLink, ContactEmail } from "@/components/InfoText"
import { alternatesFor, languageLinksFor } from "@/lib/i18n-pages"
import { PRIVACY_UPDATED, KEPT_HOURS, CLOUDFLARE_ANALYTICS_URL, CLOUDFLARE_ANALYTICS_DOCS_URL, CLOUDFLARE_NEL_URL, CLOUDFLARE_PRIVACY_URL } from "@/lib/privacy"
import { PV, MONO, SANS } from "@/components/pilot/palette"

// Privacy (task E1, Görev 3): only what the code does and the live site was
// measured to do (2026-12-24). No legal conclusions. privacy.test.ts asks for
// this page and /tr/gizlilik/ to be updated when the code changes.
const PATH = "/privacy/"

export const metadata: Metadata = {
  title: "Privacy — What Your Browser Sends and Saves | CurrencyVersus",
  description:
    "What happens when you use CurrencyVersus: no accounts and no cookies of its own, which services your browser connects to, what is saved in your browser and how to delete it.",
  alternates: alternatesFor(PATH), // canonical + hreflang (Turkish version: /tr/gizlilik/)
}

const code = { ...MONO, color: PV.text }

export default function PrivacyPage() {
  return (
    <div className="plain-page min-h-screen flex flex-col" style={{ background: PV.bg, color: PV.text, ...SANS }}>
      <Header width="max-w-3xl" languageLinks={languageLinksFor(PATH)} />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 pb-12 flex flex-col gap-10">
        <div className="flex flex-col gap-2 pt-2">
          <h1 className="text-[28px] sm:text-4xl font-bold leading-tight">Privacy</h1>
          <p className="text-[15px] leading-relaxed" style={{ color: PV.dim }}>
            What your browser sends and saves when you use CurrencyVersus. Last updated: {PRIVACY_UPDATED}.
          </p>
        </div>

        <InfoSection id="accounts" title="No accounts, no cookies of our own">
          <p>There are no accounts and no forms to submit. The site itself sets no cookies.</p>
        </InfoSection>

        <InfoSection id="amount" title="The amount you type">
          <p>
            Conversions are calculated in your browser. While you type an amount, it is sent nowhere and is not written to the
            page address.
          </p>
          <p>
            The exception is a link you create yourself: if you tick &ldquo;Include the amount&rdquo; and share a comparison,
            the amount is part of the link. Anyone who has the link can read it, and when it is opened, the address reaches our
            host, Cloudflare, like the address of any page.
          </p>
        </InfoSection>

        <InfoSection id="providers" title="Services your browser connects to for rates">
          <p>While a page with rates or prices is open, your browser may request current data directly from these services:</p>
          <InfoList>
            <li><span style={code}>api.frankfurter.dev</span>: exchange rates. The request names the currencies and the dates.</li>
            <li><span style={code}>api.gold-api.com</span>: metal prices. The request names the metal.</li>
          </InfoList>
          <p>
            Because your browser connects to them directly, they can see your IP address and that the request comes from
            currencyversus.com. The amount you typed is not in the request.
          </p>
        </InfoSection>

        <InfoSection id="cloudflare" title="Hosting and visit statistics: Cloudflare">
          <p>
            The site is hosted by Cloudflare. Every page you open is delivered by its servers, which therefore see your IP
            address and the address of the page. See <OutLink href={CLOUDFLARE_PRIVACY_URL}>Cloudflare&apos;s privacy policy</OutLink>.
          </p>
          <p>
            Visits are measured with Cloudflare Web Analytics. It loads a script from Cloudflare that reports page views and
            loading times; the statistics cover the page, the site a visit came from, the country, the browser, the operating
            system and the type of device. Cloudflare states that it does not use cookies or{" "}
            <span style={code}>localStorage</span> for this:{" "}
            <OutLink href={CLOUDFLARE_ANALYTICS_URL}>about Web Analytics</OutLink>,{" "}
            <OutLink href={CLOUDFLARE_ANALYTICS_DOCS_URL}>what it collects</OutLink>.
          </p>
          <p>
            Cloudflare also asks browsers that support it to report failed connections to the site:{" "}
            <OutLink href={CLOUDFLARE_NEL_URL}>Network Error Logging</OutLink>.
          </p>
        </InfoSection>

        <InfoSection id="storage" title="What is saved in your browser">
          <p>
            Downloaded rates and prices are saved in your browser&apos;s <span style={code}>localStorage</span>, under names
            that start with <span style={code}>cv_</span>, so that they are not requested again each time and can be shown when
            a service does not answer. The names show which currencies and metals you looked at. This data stays in your browser.
          </p>
          <InfoList>
            <li>The latest exchange rate: up to {KEPT_HOURS.latest} hours</li>
            <li>The daily rates behind the charts and tables: up to {KEPT_HOURS.series / 24} days</li>
            <li>Metal prices: up to {KEPT_HOURS.metal} hours</li>
          </InfoList>
          <p>
            After that the data is no longer used, and it is deleted the next time you open a page of the site.
          </p>
          <p>
            When you change or swap currencies, the chart period and the date you chose may be kept for the next page in{" "}
            <span style={code}>sessionStorage</span>. The next page deletes them once it has read them; closing the tab deletes
            them too.
          </p>
          <p>To delete everything at once, clear the site data for currencyversus.com in your browser&apos;s settings.</p>
        </InfoSection>

        <InfoSection id="questions" title="Questions">
          <p>
            Write to <ContactEmail />. If you do, we receive your e-mail address and your message.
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
