import type { Metadata } from "next"
import { FrPageShell } from "@/components/fr/FrPageShell"
import { YearlyView } from "@/components/yearly/YearlyView"
import { getBuildTimeYearly } from "@/lib/build-data"
import { yearlyTitleFr, yearlyH1Fr, yearlyDescriptionFr } from "@/lib/by-year-text"
import { yearlyPairByFrPath } from "@/lib/fr-pages"
import { frPageMetadata } from "@/lib/fr-metadata"

// French by-year page (task C7-3); content and checks: src/lib/by-year.ts.
const PATH = "/fr/euro-dollar/par-annee/"
const pair = yearlyPairByFrPath(PATH)!

export async function generateMetadata(): Promise<Metadata> {
  const rows = await getBuildTimeYearly(pair.base, pair.target)
  return frPageMetadata(PATH, yearlyTitleFr(pair, rows), yearlyDescriptionFr(pair, rows))
}

export default async function Page() {
  const rows = await getBuildTimeYearly(pair.base, pair.target)
  return (
    <FrPageShell path={PATH} title={yearlyH1Fr(pair)}>
      <YearlyView pair={pair} rows={rows} lang="fr" />
    </FrPageShell>
  )
}
