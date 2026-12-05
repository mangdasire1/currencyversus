import type { Metadata } from "next"
import { EsPageShell } from "@/components/es/EsPageShell"
import { EsFxPage } from "@/components/es/EsFxPage"
import { esPageMetadata } from "@/lib/es-metadata"
import { getInitialRateData, getBuildTimeChart, getBuildTimeHistory } from "@/lib/build-data"
import { PV } from "@/components/pilot/palette"

// Spanish pilot page (task C7-1): Euro/dólar. Same data as /eur-vs-usd/ — the
// build-time ECB rate, the 7-period chart and the history table are in the static HTML.
const PATH = "/es/euro-dolar/"
const TITLE = "Euro a dólar: tipo de referencia del BCE | CurrencyVersus"
const DESCRIPTION =
  "Cuántos dólares estadounidenses vale 1 euro según el tipo de referencia diario del Banco Central Europeo (BCE); gráfico de 1 mes a 10 años y comparación entre dos fechas. No es un tipo de mercado en tiempo real ni el tipo de un banco."

export async function generateMetadata(): Promise<Metadata> {
  return esPageMetadata(PATH, TITLE, DESCRIPTION)
}

export default async function Page() {
  const [rate, chart, history] = await Promise.all([
    getInitialRateData("EUR", "USD"),
    getBuildTimeChart("EUR", "USD"),
    getBuildTimeHistory("EUR", "USD"),
  ])
  if (rate === null) console.warn("[es/euro-dolar] No build-time rate — rendering without initial data")
  return (
    <EsPageShell path={PATH} title="Euro / dólar: tipo de referencia">
      <p className="text-[15px] leading-relaxed -mt-4" style={{ color: PV.dim }}>
        Cuántos dólares estadounidenses vale 1 euro, según el tipo de referencia diario del Banco Central Europeo.
      </p>
      <EsFxPage
        path={PATH}
        base="EUR"
        target="USD"
        initialRate={rate?.rate ?? null}
        initialDate={rate?.date ?? null}
        chart={chart}
        initialHistory={history}
        builtAt={new Date().toISOString()}
        yearly={{ href: "/es/euro-dolar/por-ano/", label: "El euro/dólar por año: tipo de cierre de cada año, media, mínimo y máximo" }}
      />
    </EsPageShell>
  )
}
