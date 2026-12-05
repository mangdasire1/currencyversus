import type { Metadata } from "next"
import { EsPageShell } from "@/components/es/EsPageShell"
import { EsFxPage } from "@/components/es/EsFxPage"
import { esPageMetadata } from "@/lib/es-metadata"
import { getInitialRateData, getBuildTimeChart, getBuildTimeHistory } from "@/lib/build-data"
import { PV } from "@/components/pilot/palette"

// Spanish pilot page (task C7-1): Dólar/peso mexicano. Same data as /usd-vs-mxn/
// — a cross rate of two ECB reference rates, not Banco de México's FIX, which
// the page says and does not show. Decimal comma as on every Spanish page
// (format-es.ts), although Mexico writes a decimal point: task C7's choice.
const PATH = "/es/dolar-peso-mexicano/"
const TITLE = "Dólar a peso mexicano: tipo de referencia del BCE | CurrencyVersus"
const DESCRIPTION =
  "Cuántos pesos mexicanos vale 1 dólar estadounidense, calculado a partir de los tipos de referencia diarios del Banco Central Europeo (BCE). No es el tipo de cambio FIX del Banco de México ni el tipo de un banco."

export async function generateMetadata(): Promise<Metadata> {
  return esPageMetadata(PATH, TITLE, DESCRIPTION)
}

export default async function Page() {
  const [rate, chart, history] = await Promise.all([
    getInitialRateData("USD", "MXN"),
    getBuildTimeChart("USD", "MXN"),
    getBuildTimeHistory("USD", "MXN"),
  ])
  if (rate === null) console.warn("[es/dolar-peso-mexicano] No build-time rate — rendering without initial data")
  return (
    <EsPageShell path={PATH} title="Dólar / peso mexicano: tipo de referencia">
      <p className="text-[15px] leading-relaxed -mt-4" style={{ color: PV.dim }}>
        Cuántos pesos mexicanos vale 1 dólar estadounidense, calculado a partir de los tipos de referencia diarios del Banco
        Central Europeo.
      </p>
      <EsFxPage
        path={PATH}
        base="USD"
        target="MXN"
        initialRate={rate?.rate ?? null}
        initialDate={rate?.date ?? null}
        chart={chart}
        initialHistory={history}
        builtAt={new Date().toISOString()}
        note={
          <p>
            <strong style={{ color: PV.text }}>No es el tipo de cambio FIX del Banco de México.</strong> Este tipo se calcula a
            partir de los tipos de referencia del BCE (el dólar y el peso frente al euro) y puede diferir del FIX. Si necesita el
            tipo oficial en México, consulte el que publica el Banco de México; esta página no lo muestra.
          </p>
        }
      />
    </EsPageShell>
  )
}
