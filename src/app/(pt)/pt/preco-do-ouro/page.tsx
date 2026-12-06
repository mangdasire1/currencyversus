import type { Metadata } from "next"
import { PtPageShell } from "@/components/pt/PtPageShell"
import { PtGoldPage } from "@/components/pt/PtGoldPage"
import { ptPageMetadata } from "@/lib/pt-metadata"
import { getBuildTimeMetalPrice, getInitialRateData } from "@/lib/build-data"
import { GRAMS_PER_TROY_OUNCE } from "@/lib/metal-units"
import { ptNumber } from "@/lib/format-pt"
import { PV } from "@/components/pilot/palette"

// Portuguese pilot page (task C7-2). Same data as /gold-vs-brl/: gold-api.com
// spot price per troy ounce in USD × the ECB USD→BRL rate; build-time price in
// the static HTML. A theoretical value of pure gold: no jeweller's, bank's or
// dealer's price, and no karat calculation.
const PATH = "/pt/preco-do-ouro/"
const TITLE = "Preço do ouro hoje em reais: grama e onça troy | CurrencyVersus"
const DESCRIPTION =
  "Preço à vista do ouro em reais por grama e por onça troy: preço da gold-api.com em dólares, convertido pela taxa de referência do BCE. Valor teórico do ouro puro: não é o preço de uma joalheria, de um banco nem de um comerciante de metais."

export async function generateMetadata(): Promise<Metadata> {
  return ptPageMetadata(PATH, TITLE, DESCRIPTION)
}

// 31.1034768 → "31,1035" (the method page gives the exact definition)
const OUNCE_G = ptNumber(GRAMS_PER_TROY_OUNCE.toFixed(4))

export default async function Page() {
  const [gold, usdBrl] = await Promise.all([getBuildTimeMetalPrice("XAU"), getInitialRateData("USD", "BRL")])
  if (gold === null) console.warn("[pt/preco-do-ouro] No build-time gold price")
  return (
    <PtPageShell path={PATH} title="Preço do ouro: grama e onça troy em reais">
      <p className="text-[15px] leading-relaxed -mt-4" style={{ color: PV.dim }}>
        O preço à vista do ouro convertido em reais (R$). 1 onça troy = {OUNCE_G} gramas. A conversão de dólares para reais usa a
        taxa de referência do BCE, não a PTAX.
      </p>
      <PtGoldPage
        initialOzPriceUsd={gold?.price ?? null}
        initialPriceTime={gold?.priceTime ?? null}
        initialUsdBrlRate={usdBrl?.rate ?? null}
        initialFxDate={usdBrl?.date ?? null}
        resultNote={
          <p className="rounded-xl p-3 text-sm leading-relaxed" style={{ color: PV.text, background: PV.raised, border: `1px solid ${PV.border}` }}>
            Este número é o <strong>valor teórico</strong> do ouro puro a partir do preço à vista. Não é o preço de compra ou venda
            de uma joalheria, de um banco nem de um comerciante de metais: eles acrescentam a própria margem e, nas joias, a mão de
            obra e os impostos que se aplicarem.
          </p>
        }
      />
      <section aria-labelledby="quilates" className="flex flex-col gap-2 text-[15px] leading-relaxed" style={{ color: PV.dim }}>
        <h2 id="quilates" className="text-lg font-semibold" style={{ color: PV.text }}>Por que não há preços por quilate?</h2>
        <p>
          Não damos números para o ouro 18, 14 ou 10 quilates, nem para moedas ou joias. O valor deles depende do teor (a
          proporção de ouro puro) e da mão de obra; eles não têm um único valor correto.
        </p>
      </section>
    </PtPageShell>
  )
}
