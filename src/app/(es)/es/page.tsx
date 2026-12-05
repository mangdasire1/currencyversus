import type { Metadata } from "next"
import Link from "next/link"
import { EsPageShell } from "@/components/es/EsPageShell"
import { EsHomeList } from "@/components/es/EsHomeList"
import { esPageMetadata } from "@/lib/es-metadata"
import { getBuildTimeMetalPrice, getInitialRateData } from "@/lib/build-data"
import { PV } from "@/components/pilot/palette"
import { ES_YEARLY_PAIRS, yearlyPairByEsPath } from "@/lib/es-pages"

// Spanish home (task C7-1), the pair of /: the Spanish pages, three of them
// with their current value in the static HTML.
const PATH = "/es/"
const TITLE = "Euro/dólar, dólar/peso mexicano y precio del oro | CurrencyVersus"
const DESCRIPTION =
  "Euro/dólar y dólar/peso mexicano con el tipo de referencia del Banco Central Europeo, y el precio del oro al contado por onza troy y por gramo. No son tipos de mercado en tiempo real, de bancos ni precios de joyerías."

export async function generateMetadata(): Promise<Metadata> {
  return esPageMetadata(PATH, TITLE, DESCRIPTION)
}

export default async function Page() {
  const [eurUsd, usdMxn, gold] = await Promise.all([
    getInitialRateData("EUR", "USD"),
    getInitialRateData("USD", "MXN"),
    getBuildTimeMetalPrice("XAU"),
  ])
  if (!eurUsd || !usdMxn || !gold) console.warn("[es] Build-time data missing — verify-i18n fails the build")
  return (
    <EsPageShell path={PATH} title="Euro, dólar y oro">
      <p className="text-[15px] leading-relaxed -mt-4" style={{ color: PV.dim }}>
        El euro/dólar y el dólar/peso mexicano con el tipo de referencia diario del Banco Central Europeo; el oro con su precio al
        contado.
      </p>
      <EsHomeList
        eurUsd={eurUsd && { rate: eurUsd.rate, date: eurUsd.date }}
        usdMxn={usdMxn && { rate: usdMxn.rate, date: usdMxn.date }}
        gold={gold && { price: gold.price, priceTime: gold.priceTime ?? null }}
      />
      {/* by-year pages (task C2) */}
      <nav aria-labelledby="por-ano-titulo" className="flex flex-col gap-2">
        <h2 id="por-ano-titulo" className="text-lg font-semibold">Por año</h2>
        <ul className="flex flex-col">
          {ES_YEARLY_PAIRS.map((p) => (
            <li key={p.es}>
              <Link href={p.es} className="inline-flex items-center min-h-[44px] text-sm underline underline-offset-4" style={{ color: PV.accentText }}>
                {`El ${yearlyPairByEsPath(p.es)!.es!.name} por año: cierre, media, mínimo y máximo`}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Link href="/es/metodo/" className="self-start inline-flex items-center min-h-[44px] text-sm underline underline-offset-4" style={{ color: PV.accentText }}>
        Método: de dónde salen las cifras y cómo se calculan
      </Link>
    </EsPageShell>
  )
}
