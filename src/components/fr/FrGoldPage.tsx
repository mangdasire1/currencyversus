"use client"

import { useConversionInputs } from "@/hooks/useConversion"
import { computeConversion } from "@/lib/conversion"
import { metalPriceSignificant, formatSignificant, valueOfWeight } from "@/lib/metal-units"
import { frUtcTime, frDateShort, frMoney } from "@/lib/format-fr"
import type { ExchangeRate } from "@/lib/types"
import { MetalUnitConverter } from "@/components/MetalUnitConverter"
import { FR_METAL_CONVERTER } from "@/lib/ui-fr"
import { PV, MONO } from "@/components/pilot/palette"
import { FrStaleNote } from "./FrStaleNote"

interface FrGoldPageProps {
  initialOzPriceUsd: number | null
  initialPriceTime: string | null
  initialUsdEurRate: number | null
  initialFxDate: string | null
  resultNote?: React.ReactNode // shown right under the result
}

// Gold price on the French pilot page (task C7-3): the English metal page's
// model for /gold-vs-eur/ (gold-api.com spot price per troy ounce in USD ×
// the ECB USD→EUR rate), with the build-time price in the static HTML; the
// converter in troy ounces by default, as on the English page, grams one
// click away. No karat calculation.
export function FrGoldPage({ initialOzPriceUsd, initialPriceTime, initialUsdEurRate, initialFxDate, resultNote }: FrGoldPageProps) {
  const initialFx: ExchangeRate | null =
    initialUsdEurRate !== null && initialFxDate !== null ? { base: "USD", date: initialFxDate, rates: { EUR: initialUsdEurRate } } : null
  const inputs = useConversionInputs("XAU", "EUR", {
    initialFx,
    initialMetalUsd: { XAU: initialOzPriceUsd },
    initialMetalTime: { XAU: initialPriceTime },
  })
  const perOz = computeConversion({ ...inputs, metalUnit: "oz" })
  const significant = perOz.significant ?? metalPriceSignificant("XAU", initialOzPriceUsd ?? 0)
  // the page's two units side by side, as the converter shows each
  const per = (unit: "ozt" | "g") => (perOz.rate !== null ? frMoney(formatSignificant(valueOfWeight(1, unit, perOz.rate), significant), "EUR") : "—")

  return (
    <>
      <MetalUnitConverter
        metalName="Or"
        quote={{ kind: "money", code: "EUR" }}
        pricePerTroyOunce={perOz.rate}
        significant={significant}
        status={perOz.status === "loading" ? "Chargement du cours…" : perOz.rate === null ? "Le cours n’est pas disponible pour le moment." : null}
        text={FR_METAL_CONVERTER}
        initialUnit="ozt"
        resultNote={
          <>
            {resultNote}
            {perOz.status === "stale" && <FrStaleNote />}
          </>
        }
      />
      <ul className="flex flex-col gap-1 text-[15px]" style={{ ...MONO, color: PV.text }} aria-label="Cours par unité">
        <li>1 once troy d’or = {per("ozt")}</li>
        <li>1 gramme d’or = {per("g")}</li>
      </ul>
      <div className="flex flex-col gap-1 text-xs" style={{ ...MONO, color: PV.faint }}>
        <p>Heure du cours (indiquée par le fournisseur){" "}: {frUtcTime(perOz.metalPriceTime) ?? "—"} · Source{" "}: gold-api.com</p>
        {perOz.fxDate && <p>Conversion du dollar en euro{" "}: cours de référence de la BCE, {frDateShort(perOz.fxDate)}</p>}
      </div>
    </>
  )
}
