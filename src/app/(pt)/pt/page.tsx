import type { Metadata } from "next"
import Link from "next/link"
import { PtPageShell } from "@/components/pt/PtPageShell"
import { PtHomeList } from "@/components/pt/PtHomeList"
import { ptPageMetadata } from "@/lib/pt-metadata"
import { getBuildTimeMetalPrice, getInitialRateData } from "@/lib/build-data"
import { PV } from "@/components/pilot/palette"
import { PT_YEARLY_PAIRS, yearlyPairByPtPath } from "@/lib/pt-pages"

// Portuguese home (task C7-2), the pair of /: the Portuguese pages, three of
// them with their current value in the static HTML.
const PATH = "/pt/"
const TITLE = "Dólar, euro e preço do ouro em reais | CurrencyVersus"
const DESCRIPTION =
  "Dólar/real e euro/real pela taxa de referência do Banco Central Europeu, e o preço do ouro à vista por grama e por onça troy em reais. Não são cotações de mercado em tempo real, de bancos nem preços de joalherias, e não é a PTAX."

export async function generateMetadata(): Promise<Metadata> {
  return ptPageMetadata(PATH, TITLE, DESCRIPTION)
}

export default async function Page() {
  const [usdBrl, eurBrl, gold] = await Promise.all([
    getInitialRateData("USD", "BRL"),
    getInitialRateData("EUR", "BRL"),
    getBuildTimeMetalPrice("XAU"),
  ])
  if (!usdBrl || !eurBrl || !gold) console.warn("[pt] Build-time data missing — verify-i18n fails the build")
  return (
    <PtPageShell path={PATH} title="Dólar, euro e ouro">
      <p className="text-[15px] leading-relaxed -mt-4" style={{ color: PV.dim }}>
        O dólar e o euro em reais pela taxa de referência diária do Banco Central Europeu; o ouro pelo preço à vista, convertido
        em reais.
      </p>
      <PtHomeList
        usdBrl={usdBrl && { rate: usdBrl.rate, date: usdBrl.date }}
        eurBrl={eurBrl && { rate: eurBrl.rate, date: eurBrl.date }}
        gold={gold && { price: gold.price, priceTime: gold.priceTime ?? null }}
      />
      {/* by-year pages (task C2) */}
      <nav aria-labelledby="por-ano-titulo" className="flex flex-col gap-2">
        <h2 id="por-ano-titulo" className="text-lg font-semibold">Por ano</h2>
        <ul className="flex flex-col">
          {PT_YEARLY_PAIRS.map((p) => (
            <li key={p.pt}>
              <Link href={p.pt} className="inline-flex items-center min-h-[44px] text-sm underline underline-offset-4" style={{ color: PV.accentText }}>
                {`O ${yearlyPairByPtPath(p.pt)!.pt!.name} por ano: fechamento, média, mínima e máxima`}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Link href="/pt/metodo/" className="self-start inline-flex items-center min-h-[44px] text-sm underline underline-offset-4" style={{ color: PV.accentText }}>
        Método: de onde vêm os números e como são calculados
      </Link>
    </PtPageShell>
  )
}
