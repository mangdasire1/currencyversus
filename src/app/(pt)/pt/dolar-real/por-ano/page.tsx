import type { Metadata } from "next"
import { PtPageShell } from "@/components/pt/PtPageShell"
import { YearlyView } from "@/components/yearly/YearlyView"
import { getBuildTimeYearly } from "@/lib/build-data"
import { yearlyTitlePt, yearlyH1Pt, yearlyDescriptionPt } from "@/lib/by-year-text"
import { yearlyPairByPtPath } from "@/lib/pt-pages"
import { ptPageMetadata } from "@/lib/pt-metadata"

// Portuguese by-year page (task C7-2); content and checks: src/lib/by-year.ts.
const PATH = "/pt/dolar-real/por-ano/"
const pair = yearlyPairByPtPath(PATH)!

export async function generateMetadata(): Promise<Metadata> {
  const rows = await getBuildTimeYearly(pair.base, pair.target)
  return ptPageMetadata(PATH, yearlyTitlePt(pair, rows), yearlyDescriptionPt(pair, rows))
}

export default async function Page() {
  const rows = await getBuildTimeYearly(pair.base, pair.target)
  return (
    <PtPageShell path={PATH} title={yearlyH1Pt(pair)}>
      <YearlyView pair={pair} rows={rows} lang="pt" />
    </PtPageShell>
  )
}
