import type { Metadata } from "next"
import { PtPageShell } from "@/components/pt/PtPageShell"
import { PtFxPage } from "@/components/pt/PtFxPage"
import { ptPageMetadata } from "@/lib/pt-metadata"
import { getInitialRateData, getBuildTimeChart, getBuildTimeHistory } from "@/lib/build-data"
import { PV } from "@/components/pilot/palette"

// Portuguese pilot page (task C7-2): Dólar/real. Same data as /usd-vs-brl/ — a
// cross rate of two ECB reference rates, not Banco Central do Brasil's PTAX,
// which the page says and does not show.
const PATH = "/pt/dolar-real/"
const TITLE = "Cotação do dólar em reais: taxa de referência do BCE | CurrencyVersus"
const DESCRIPTION =
  "Quantos reais vale 1 dólar americano, calculado a partir das taxas de referência diárias do Banco Central Europeu (BCE); gráfico de 1 mês a 10 anos e comparação entre duas datas. Não é a PTAX do Banco Central do Brasil nem a cotação de um banco."

export async function generateMetadata(): Promise<Metadata> {
  return ptPageMetadata(PATH, TITLE, DESCRIPTION)
}

export default async function Page() {
  const [rate, chart, history] = await Promise.all([
    getInitialRateData("USD", "BRL"),
    getBuildTimeChart("USD", "BRL"),
    getBuildTimeHistory("USD", "BRL"),
  ])
  if (rate === null) console.warn("[pt/dolar-real] No build-time rate — rendering without initial data")
  return (
    <PtPageShell path={PATH} title="Dólar / real: taxa de referência">
      <p className="text-[15px] leading-relaxed -mt-4" style={{ color: PV.dim }}>
        Quantos reais vale 1 dólar americano, calculado a partir das taxas de referência diárias do Banco Central Europeu.
      </p>
      <PtFxPage
        path={PATH}
        base="USD"
        target="BRL"
        initialRate={rate?.rate ?? null}
        initialDate={rate?.date ?? null}
        chart={chart}
        initialHistory={history}
        builtAt={new Date().toISOString()}
        yearly={{ href: "/pt/dolar-real/por-ano/", label: "O dólar/real por ano: taxa de fechamento de cada ano, média, mínima e máxima" }}
        note={
          <p>
            <strong style={{ color: PV.text }}>Não é a PTAX do Banco Central do Brasil.</strong> Esta taxa é calculada a partir das
            taxas de referência do BCE (o dólar e o real em relação ao euro) e pode ser diferente da PTAX. Se você precisa da taxa
            oficial no Brasil, consulte a que o Banco Central do Brasil publica; esta página não a mostra.
          </p>
        }
      />
    </PtPageShell>
  )
}
