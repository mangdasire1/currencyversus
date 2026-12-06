import type { Metadata } from "next"
import Link from "next/link"
import { FrPageShell } from "@/components/fr/FrPageShell"
import { FrHomeList } from "@/components/fr/FrHomeList"
import { frPageMetadata } from "@/lib/fr-metadata"
import { getBuildTimeMetalPrice, getInitialRateData } from "@/lib/build-data"
import { PV } from "@/components/pilot/palette"
import { FR_YEARLY_PAIRS, yearlyPairByFrPath } from "@/lib/fr-pages"

// French home (task C7-3), the pair of /: the French pages, three of them
// with their current value in the static HTML.
const PATH = "/fr/"
const TITLE = "Euro, dollar, franc suisse et cours de l’or | CurrencyVersus"
const DESCRIPTION =
  "L’euro en dollars et en francs suisses au cours de référence de la Banque centrale européenne, et le cours de l’or au comptant en euros, par once troy et par gramme. Ce ne sont ni des cours de marché en temps réel, ni des cours bancaires, ni des prix de bijouterie."

export async function generateMetadata(): Promise<Metadata> {
  return frPageMetadata(PATH, TITLE, DESCRIPTION)
}

export default async function Page() {
  const [eurUsd, eurChf, usdEur, gold] = await Promise.all([
    getInitialRateData("EUR", "USD"),
    getInitialRateData("EUR", "CHF"),
    getInitialRateData("USD", "EUR"),
    getBuildTimeMetalPrice("XAU"),
  ])
  if (!eurUsd || !eurChf || !usdEur || !gold) console.warn("[fr] Build-time data missing — verify-i18n fails the build")
  return (
    <FrPageShell path={PATH} title="Euro, dollar, franc suisse et or">
      <p className="text-[15px] leading-relaxed -mt-4" style={{ color: PV.dim }}>
        L’euro en dollars américains et en francs suisses au cours de référence quotidien de la Banque centrale européenne{" "}; l’or
        au cours au comptant, converti en euros.
      </p>
      <FrHomeList
        eurUsd={eurUsd && { rate: eurUsd.rate, date: eurUsd.date }}
        eurChf={eurChf && { rate: eurChf.rate, date: eurChf.date }}
        usdEur={usdEur && { rate: usdEur.rate, date: usdEur.date }}
        gold={gold && { price: gold.price, priceTime: gold.priceTime ?? null }}
      />
      {/* by-year pages (task C2) */}
      <nav aria-labelledby="par-annee-titre" className="flex flex-col gap-2">
        <h2 id="par-annee-titre" className="text-lg font-semibold">Par année</h2>
        <ul className="flex flex-col">
          {FR_YEARLY_PAIRS.map((p) => (
            <li key={p.fr}>
              <Link href={p.fr} className="inline-flex items-center min-h-[44px] text-sm underline underline-offset-4" style={{ color: PV.accentText }}>
                {`Le cours ${yearlyPairByFrPath(p.fr)!.fr!.name} par année : clôture, moyenne, plus bas et plus haut`}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Link href="/fr/methode/" className="self-start inline-flex items-center min-h-[44px] text-sm underline underline-offset-4" style={{ color: PV.accentText }}>
        Méthode{" "}: d’où viennent les chiffres et comment ils sont calculés
      </Link>
    </FrPageShell>
  )
}
