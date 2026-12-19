import type { Metadata } from "next"
import { FrPageShell } from "@/components/fr/FrPageShell"
import { FrFxPage } from "@/components/fr/FrFxPage"
import { frPageMetadata } from "@/lib/fr-metadata"
import { getBuildTimePairData } from "@/lib/build-data"

// French pilot page (task C7-3): Euro/dollar. Same data as /eur-vs-usd/ — the
// build-time ECB rate, the 7-period chart and the history table are in the
// static HTML.
const PATH = "/fr/euro-dollar/"
const TITLE = "Cours euro dollar : cours de référence de la BCE | CurrencyVersus"
const DESCRIPTION =
  "Combien de dollars américains vaut 1 euro selon le cours de référence quotidien de la Banque centrale européenne (BCE) ; graphique de 1 mois à 10 ans et comparaison entre deux dates. Ce n’est ni un cours de marché en temps réel ni le cours d’une banque."

export async function generateMetadata(): Promise<Metadata> {
  return frPageMetadata(PATH, TITLE, DESCRIPTION)
}

export default async function Page() {
  const data = await getBuildTimePairData("EUR", "USD")
  if (data.rate === null) console.warn("[fr/euro-dollar] No build-time rate — rendering without initial data")
  return (
    <FrPageShell path={PATH} title={null} width="max-w-3xl lg:max-w-6xl">
      <FrFxPage
        path={PATH}
        title={"Euro / dollar : cours de référence"}
        intro={
          <>
          Combien de dollars américains vaut 1 euro, selon le cours de référence quotidien de la Banque centrale européenne.
          </>
        }
        base="EUR"
        target="USD"
        data={data}
        builtAt={new Date().toISOString()}
        yearly={{ href: "/fr/euro-dollar/par-annee/", label: "Le cours euro/dollar par année : clôture de chaque année, moyenne, plus bas et plus haut" }}
      />
    </FrPageShell>
  )
}
