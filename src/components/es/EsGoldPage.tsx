"use client"

import { useConversionInputs } from "@/hooks/useConversion"
import { computeConversion } from "@/lib/conversion"
import { metalPriceSignificant, formatSignificant, valueOfWeight } from "@/lib/metal-units"
import { esUtcTime, esMoney } from "@/lib/format-es"
import { MetalUnitConverter } from "@/components/MetalUnitConverter"
import { ES_METAL_CONVERTER } from "@/lib/ui-es"
import { PV, MONO } from "@/components/pilot/palette"
import { EsStaleNote } from "./EsStaleNote"

interface EsGoldPageProps {
  initialOzPriceUsd: number | null
  initialPriceTime: string | null
  resultNote?: React.ReactNode // shown right under the result
}

// Gold price on the Spanish pilot page (task C7-1): the English metal page's
// model (gold-api.com spot price per troy ounce in USD), with the build-time
// price in the static HTML; the converter in troy ounces by default, grams
// one click away. No karat calculation.
export function EsGoldPage({ initialOzPriceUsd, initialPriceTime, resultNote }: EsGoldPageProps) {
  const inputs = useConversionInputs("XAU", "USD", {
    initialFx: null,
    initialMetalUsd: { XAU: initialOzPriceUsd },
    initialMetalTime: { XAU: initialPriceTime },
  })
  const perOz = computeConversion({ ...inputs, metalUnit: "oz" })
  const significant = perOz.significant ?? metalPriceSignificant("XAU", initialOzPriceUsd ?? 0)
  // the page's two units side by side, as the converter shows each
  const per = (unit: "ozt" | "g") => (perOz.rate !== null ? esMoney(formatSignificant(valueOfWeight(1, unit, perOz.rate), significant), "USD") : "—")

  return (
    <>
      <MetalUnitConverter
        metalName="Oro"
        quote={{ kind: "money", code: "USD" }}
        pricePerTroyOunce={perOz.rate}
        significant={significant}
        status={perOz.status === "loading" ? "Cargando el precio…" : perOz.rate === null ? "El precio no está disponible en este momento." : null}
        text={ES_METAL_CONVERTER}
        initialUnit="ozt"
        resultNote={
          <>
            {resultNote}
            {perOz.status === "stale" && <EsStaleNote />}
          </>
        }
      />
      <ul className="flex flex-col gap-1 text-[15px]" style={{ ...MONO, color: PV.text }} aria-label="Precio por unidad">
        <li>1 onza troy de oro = {per("ozt")}</li>
        <li>1 gramo de oro = {per("g")}</li>
      </ul>
      <p className="text-xs" style={{ ...MONO, color: PV.faint }}>
        Hora del precio (según el proveedor): {esUtcTime(perOz.metalPriceTime) ?? "—"} · Fuente: gold-api.com
      </p>
    </>
  )
}
