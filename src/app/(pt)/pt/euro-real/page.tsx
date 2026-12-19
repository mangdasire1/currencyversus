import type { Metadata } from "next"
import { PtPageShell } from "@/components/pt/PtPageShell"
import { PtFxPage } from "@/components/pt/PtFxPage"
import { ptPageMetadata } from "@/lib/pt-metadata"
import { getBuildTimePairData } from "@/lib/build-data"
import { PV } from "@/components/pilot/palette"

// Portuguese pilot page (task C7-2): Euro/real. Same data as /eur-vs-brl/ —
// the ECB's euro reference rate for the real, not Banco Central do Brasil's
// PTAX, which the page says and does not show.
const PATH = "/pt/euro-real/"
const TITLE = "Cotação do euro em reais: taxa de referência do BCE | CurrencyVersus"
const DESCRIPTION =
  "Quantos reais vale 1 euro segundo a taxa de referência diária do Banco Central Europeu (BCE); gráfico de 1 mês a 10 anos e comparação entre duas datas. Não é a PTAX do Banco Central do Brasil nem a cotação de um banco."

export async function generateMetadata(): Promise<Metadata> {
  return ptPageMetadata(PATH, TITLE, DESCRIPTION)
}

export default async function Page() {
  const data = await getBuildTimePairData("EUR", "BRL")
  if (data.rate === null) console.warn("[pt/euro-real] No build-time rate — rendering without initial data")
  return (
    <PtPageShell path={PATH} title={null} width="max-w-3xl lg:max-w-6xl">
      <PtFxPage
        path={PATH}
        title="Euro / real: taxa de referência"
        intro={
          <>
          Quantos reais vale 1 euro, segundo a taxa de referência diária do Banco Central Europeu.
          </>
        }
        base="EUR"
        target="BRL"
        data={data}
        builtAt={new Date().toISOString()}
        note={
          <p>
            <strong style={{ color: PV.text }}>Não é a PTAX do Banco Central do Brasil.</strong>
          </p>
        }
        noteMore={<p>Esta é a taxa de referência que o BCE publica para o real (reais por euro) e pode ser diferente da PTAX. Se você precisa da taxa oficial no Brasil, consulte a que o Banco Central do Brasil publica; esta página não a mostra.</p>}
      />
    </PtPageShell>
  )
}
