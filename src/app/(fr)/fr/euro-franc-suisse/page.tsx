import type { Metadata } from "next"
import { FrPageShell } from "@/components/fr/FrPageShell"
import { FrFxPage } from "@/components/fr/FrFxPage"
import { frPageMetadata } from "@/lib/fr-metadata"
import { getBuildTimePairData } from "@/lib/build-data"
import { PV } from "@/components/pilot/palette"

// French pilot page (task C7-3): Euro/franc suisse. Same data as /eur-vs-chf/
// — the ECB's euro reference rate for the Swiss franc. The page says that
// another rate may apply to official transactions in Switzerland, without
// naming a rule or an institution, and shows no other rate.
const PATH = "/fr/euro-franc-suisse/"
const TITLE = "Cours euro franc suisse : cours de référence de la BCE | CurrencyVersus"
const DESCRIPTION =
  "Combien de francs suisses vaut 1 euro selon le cours de référence quotidien de la Banque centrale européenne (BCE) ; graphique de 1 mois à 10 ans et comparaison entre deux dates. Ce n’est ni un cours de marché en temps réel ni le cours d’une banque."

export async function generateMetadata(): Promise<Metadata> {
  return frPageMetadata(PATH, TITLE, DESCRIPTION)
}

export default async function Page() {
  const data = await getBuildTimePairData("EUR", "CHF")
  if (data.rate === null) console.warn("[fr/euro-franc-suisse] No build-time rate — rendering without initial data")
  return (
    <FrPageShell path={PATH} title={null} width="max-w-3xl lg:max-w-6xl">
      <FrFxPage
        path={PATH}
        title={"Euro / franc suisse : cours de référence"}
        intro={
          <>
          Combien de francs suisses vaut 1 euro, selon le cours de référence quotidien de la Banque centrale européenne.
          </>
        }
        base="EUR"
        target="CHF"
        data={data}
        builtAt={new Date().toISOString()}
        note={
          <p>
            <strong style={{ color: PV.text }}>En Suisse, un autre cours peut s’appliquer aux opérations officielles et différer de celui-ci{" "}; cette page ne l’affiche pas.</strong>
          </p>
        }
        noteMore={<p>C’est le cours de référence de la BCE.</p>}
      />
    </FrPageShell>
  )
}
