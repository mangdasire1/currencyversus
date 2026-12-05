import type { Metadata } from "next"
import { EsPageShell } from "@/components/es/EsPageShell"
import { YearlyView } from "@/components/yearly/YearlyView"
import { getBuildTimeYearly } from "@/lib/build-data"
import { yearlyTitleEs, yearlyH1Es, yearlyDescriptionEs } from "@/lib/by-year-text"
import { yearlyPairByEsPath } from "@/lib/es-pages"
import { esPageMetadata } from "@/lib/es-metadata"

// Spanish by-year page (task C7-1); content and checks: src/lib/by-year.ts.
const PATH = "/es/euro-dolar/por-ano/"
const pair = yearlyPairByEsPath(PATH)!

export async function generateMetadata(): Promise<Metadata> {
  const rows = await getBuildTimeYearly(pair.base, pair.target)
  return esPageMetadata(PATH, yearlyTitleEs(pair, rows), yearlyDescriptionEs(pair, rows))
}

export default async function Page() {
  const rows = await getBuildTimeYearly(pair.base, pair.target)
  return (
    <EsPageShell path={PATH} title={yearlyH1Es(pair)}>
      <YearlyView pair={pair} rows={rows} lang="es" />
    </EsPageShell>
  )
}
