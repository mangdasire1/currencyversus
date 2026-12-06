"use client"

import { useConversionInputs } from "@/hooks/useConversion"
import { computeConversion } from "@/lib/conversion"
import { metalPriceSignificant, formatSignificant, valueOfWeight } from "@/lib/metal-units"
import { ptUtcTime, ptDateShort, ptMoney } from "@/lib/format-pt"
import type { ExchangeRate } from "@/lib/types"
import { MetalUnitConverter } from "@/components/MetalUnitConverter"
import { PT_METAL_CONVERTER } from "@/lib/ui-pt"
import { PV, MONO } from "@/components/pilot/palette"
import { PtStaleNote } from "./PtStaleNote"

interface PtGoldPageProps {
  initialOzPriceUsd: number | null
  initialPriceTime: string | null
  initialUsdBrlRate: number | null
  initialFxDate: string | null
  resultNote?: React.ReactNode // shown right under the result
}

// Gold price on the Portuguese pilot page (task C7-2): the English metal
// page's model for /gold-vs-brl/ (gold-api.com spot price per troy ounce in
// USD × the ECB USD→BRL rate), with the build-time price in the static HTML;
// the converter in grams by default, troy ounces one click away. No karat
// calculation.
export function PtGoldPage({ initialOzPriceUsd, initialPriceTime, initialUsdBrlRate, initialFxDate, resultNote }: PtGoldPageProps) {
  const initialFx: ExchangeRate | null =
    initialUsdBrlRate !== null && initialFxDate !== null ? { base: "USD", date: initialFxDate, rates: { BRL: initialUsdBrlRate } } : null
  const inputs = useConversionInputs("XAU", "BRL", {
    initialFx,
    initialMetalUsd: { XAU: initialOzPriceUsd },
    initialMetalTime: { XAU: initialPriceTime },
  })
  const perOz = computeConversion({ ...inputs, metalUnit: "oz" })
  const significant = perOz.significant ?? metalPriceSignificant("XAU", initialOzPriceUsd ?? 0)
  // the page's two units side by side, as the converter shows each
  const per = (unit: "ozt" | "g") => (perOz.rate !== null ? ptMoney(formatSignificant(valueOfWeight(1, unit, perOz.rate), significant), "BRL") : "—")

  return (
    <>
      <MetalUnitConverter
        metalName="Ouro"
        quote={{ kind: "money", code: "BRL" }}
        pricePerTroyOunce={perOz.rate}
        significant={significant}
        status={perOz.status === "loading" ? "Carregando o preço…" : perOz.rate === null ? "O preço não está disponível no momento." : null}
        text={PT_METAL_CONVERTER}
        initialUnit="g"
        resultNote={
          <>
            {resultNote}
            {perOz.status === "stale" && <PtStaleNote />}
          </>
        }
      />
      <ul className="flex flex-col gap-1 text-[15px]" style={{ ...MONO, color: PV.text }} aria-label="Preço por unidade">
        <li>1 grama de ouro = {per("g")}</li>
        <li>1 onça troy de ouro = {per("ozt")}</li>
      </ul>
      <div className="flex flex-col gap-1 text-xs" style={{ ...MONO, color: PV.faint }}>
        <p>Horário do preço (informado pelo fornecedor): {ptUtcTime(perOz.metalPriceTime) ?? "—"} · Fonte: gold-api.com</p>
        {perOz.fxDate && <p>Conversão de dólar para real: taxa de referência do BCE, {ptDateShort(perOz.fxDate)}</p>}
      </div>
    </>
  )
}
