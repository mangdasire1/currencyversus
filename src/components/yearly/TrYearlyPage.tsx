import type { Metadata } from "next"
import { TrPageShell } from "@/components/tr/TrPageShell"
import { YearlyView } from "./YearlyView"
import { getBuildTimeYearly } from "@/lib/build-data"
import { yearlyPairByTrPath, yearlyTitleTr, yearlyH1Tr, yearlyDescriptionTr } from "@/lib/by-year"
import type { YearlyPair } from "@/lib/by-year"
import { trPageMetadata } from "@/lib/tr-metadata"
import { titleTestFor, yearsOf } from "@/lib/title-test"

// Turkish by-year page (task C2): /tr/dolar-tl/yillara-gore/, /tr/euro-tl/yillara-gore/.
function pairFor(path: string): YearlyPair {
  const p = yearlyPairByTrPath(path)
  if (!p) throw new Error(`not a Turkish by-year page: ${path}`)
  return p
}

export async function trYearlyMetadata(path: string): Promise<Metadata> {
  const p = pairFor(path)
  const rows = await getBuildTimeYearly(p.base, p.target)
  // the title test (task C1): its pages take their words from src/lib/title-test.ts
  const test = titleTestFor(path)
  return test
    ? trPageMetadata(path, test.title(yearsOf(rows)), test.description(yearsOf(rows)))
    : trPageMetadata(path, yearlyTitleTr(p, rows), yearlyDescriptionTr(p, rows))
}

export async function TrYearlyPage({ path }: { path: string }) {
  const p = pairFor(path)
  const rows = await getBuildTimeYearly(p.base, p.target)
  return (
    <TrPageShell path={path} title={titleTestFor(path)?.h1 ?? yearlyH1Tr(p)}>
      <YearlyView pair={p} rows={rows} lang="tr" />
    </TrPageShell>
  )
}
