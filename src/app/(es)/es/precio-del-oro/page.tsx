import type { Metadata } from "next"
import { EsPageShell } from "@/components/es/EsPageShell"
import { EsGoldPage } from "@/components/es/EsGoldPage"
import { esPageMetadata } from "@/lib/es-metadata"
import { getBuildTimeMetalPrice } from "@/lib/build-data"
import { GRAMS_PER_TROY_OUNCE } from "@/lib/metal-units"
import { esNumber } from "@/lib/format-es"
import { PV } from "@/components/pilot/palette"

// Spanish pilot page (task C7-1). Same data as /gold-vs-usd/: gold-api.com spot
// price per troy ounce in USD; build-time price in the static HTML. A
// theoretical value of pure gold: no jeweller's, bank's or dealer's price, and
// no karat calculation.
const PATH = "/es/precio-del-oro/"
const TITLE = "Precio del oro hoy en dólares: onza troy y gramo | CurrencyVersus"
const DESCRIPTION =
  "Precio al contado del oro en dólares estadounidenses por onza troy y por gramo, de gold-api.com. Valor teórico del oro puro: no es el precio de una joyería, un banco ni un comerciante de metales."

export async function generateMetadata(): Promise<Metadata> {
  return esPageMetadata(PATH, TITLE, DESCRIPTION)
}

// 31.1034768 → "31,1035" (the method page gives the exact definition)
const OUNCE_G = esNumber(GRAMS_PER_TROY_OUNCE.toFixed(4))

export default async function Page() {
  const gold = await getBuildTimeMetalPrice("XAU")
  if (gold === null) console.warn("[es/precio-del-oro] No build-time gold price")
  return (
    <EsPageShell path={PATH} title="Precio del oro: onza troy y gramo en dólares">
      <p className="text-[15px] leading-relaxed -mt-4" style={{ color: PV.dim }}>
        El precio al contado del oro en dólares estadounidenses (USD). 1 onza troy = {OUNCE_G} gramos.
      </p>
      <EsGoldPage
        initialOzPriceUsd={gold?.price ?? null}
        initialPriceTime={gold?.priceTime ?? null}
        resultNote={
          <p className="rounded-xl p-3 text-sm leading-relaxed" style={{ color: PV.text, background: PV.raised, border: `1px solid ${PV.border}` }}>
            Esta cifra es el <strong>valor teórico</strong> del oro puro a partir del precio al contado. No es el precio de compra
            o venta de una joyería, un banco ni un comerciante de metales: ellos añaden su margen y, en las joyas, la mano de obra
            y los impuestos que correspondan.
          </p>
        }
      />
      <section aria-labelledby="quilates" className="flex flex-col gap-2 text-[15px] leading-relaxed" style={{ color: PV.dim }}>
        <h2 id="quilates" className="text-lg font-semibold" style={{ color: PV.text }}>¿Por qué no hay precios por quilates?</h2>
        <p>
          No se dan cifras para el oro de 18, 14 o 10 quilates, ni para monedas o joyas. Su valor depende de la ley (la
          proporción de oro puro) y de la mano de obra; no tienen un único valor correcto.
        </p>
      </section>
    </EsPageShell>
  )
}
