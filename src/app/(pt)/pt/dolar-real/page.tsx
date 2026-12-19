import type { Metadata } from "next"
import { PtPageShell } from "@/components/pt/PtPageShell"
import { PtFxPage } from "@/components/pt/PtFxPage"
import { ptPageMetadata } from "@/lib/pt-metadata"
import { getBuildTimePairData } from "@/lib/build-data"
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
  const data = await getBuildTimePairData("USD", "BRL")
  if (data.rate === null) console.warn("[pt/dolar-real] No build-time rate — rendering without initial data")
  return (
    <PtPageShell path={PATH} title={null} width="max-w-3xl lg:max-w-6xl">
      <PtFxPage
        path={PATH}
        title="Dólar / real: taxa de referência"
        intro={
          <>
          Quantos reais vale 1 dólar americano, calculado a partir das taxas de referência diárias do Banco Central Europeu.
          </>
        }
        base="USD"
        target="BRL"
        data={data}
        builtAt={new Date().toISOString()}
        yearly={{ href: "/pt/dolar-real/por-ano/", label: "O dólar/real por ano: taxa de fechamento de cada ano, média, mínima e máxima" }}
        note={
          <p>
            <strong style={{ color: PV.text }}>Não é a PTAX do Banco Central do Brasil.</strong>
          </p>
        }
        noteMore={<p>Esta taxa é calculada a partir das taxas de referência do BCE (o dólar e o real em relação ao euro) e pode ser diferente da PTAX. Se você precisa da taxa oficial no Brasil, consulte a que o Banco Central do Brasil publica; esta página não a mostra.</p>}
      />
    </PtPageShell>
  )
}
