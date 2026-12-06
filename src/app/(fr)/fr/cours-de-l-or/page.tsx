import type { Metadata } from "next"
import { FrPageShell } from "@/components/fr/FrPageShell"
import { FrGoldPage } from "@/components/fr/FrGoldPage"
import { frPageMetadata } from "@/lib/fr-metadata"
import { getBuildTimeMetalPrice, getInitialRateData } from "@/lib/build-data"
import { GRAMS_PER_TROY_OUNCE } from "@/lib/metal-units"
import { frNumber } from "@/lib/format-fr"
import { PV } from "@/components/pilot/palette"

// French pilot page (task C7-3). Same data as /gold-vs-eur/: gold-api.com spot
// price per troy ounce in USD × the ECB USD→EUR rate; build-time price in the
// static HTML. A theoretical value of pure gold: no jeweller's, bank's or
// dealer's price, and no karat calculation.
const PATH = "/fr/cours-de-l-or/"
const TITLE = "Cours de l’or aujourd’hui en euros : once troy et gramme | CurrencyVersus"
const DESCRIPTION =
  "Cours de l’or au comptant en euros par once troy et par gramme : cours de gold-api.com en dollars, converti au cours de référence de la BCE. Valeur théorique de l’or pur : ce n’est pas le prix d’un bijoutier, d’une banque ni d’un négociant en métaux précieux."

export async function generateMetadata(): Promise<Metadata> {
  return frPageMetadata(PATH, TITLE, DESCRIPTION)
}

// 31.1034768 → "31,1035" (the method page gives the exact definition)
const OUNCE_G = frNumber(GRAMS_PER_TROY_OUNCE.toFixed(4))

export default async function Page() {
  const [gold, usdEur] = await Promise.all([getBuildTimeMetalPrice("XAU"), getInitialRateData("USD", "EUR")])
  if (gold === null) console.warn("[fr/cours-de-l-or] No build-time gold price")
  return (
    <FrPageShell path={PATH} title={"Cours de l’or en euros : once troy et gramme"}>
      <p className="text-[15px] leading-relaxed -mt-4" style={{ color: PV.dim }}>
        Le cours de l’or au comptant converti en euros (€). 1 once troy = {OUNCE_G} grammes. La conversion des dollars en euros
        utilise le cours de référence de la BCE.
      </p>
      <FrGoldPage
        initialOzPriceUsd={gold?.price ?? null}
        initialPriceTime={gold?.priceTime ?? null}
        initialUsdEurRate={usdEur?.rate ?? null}
        initialFxDate={usdEur?.date ?? null}
        resultNote={
          <p className="rounded-xl p-3 text-sm leading-relaxed" style={{ color: PV.text, background: PV.raised, border: `1px solid ${PV.border}` }}>
            Ce chiffre est la <strong>valeur théorique</strong> de l’or pur d’après le cours au comptant. Ce n’est pas le prix d’achat
            ou de vente d’un bijoutier, d’une banque ni d’un négociant en métaux précieux{" "}: ils ajoutent leur propre marge et,
            pour les bijoux, la façon et les taxes éventuelles.
          </p>
        }
      />
      <section aria-labelledby="carats" className="flex flex-col gap-2 text-[15px] leading-relaxed" style={{ color: PV.dim }}>
        <h2 id="carats" className="text-lg font-semibold" style={{ color: PV.text }}>Pourquoi pas de prix par carat{" "}?</h2>
        <p>
          Nous ne donnons pas de chiffres pour l’or 18, 14 ou 9 carats, ni pour les pièces ou les bijoux. Leur valeur dépend du titre
          (la proportion d’or pur) et de la façon{" "}; ils n’ont pas une valeur unique et exacte.
        </p>
      </section>
    </FrPageShell>
  )
}
