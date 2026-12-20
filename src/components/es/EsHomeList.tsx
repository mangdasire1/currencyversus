"use client"

import Link from "next/link"
import { useConversion, useConversionInputs } from "@/hooks/useConversion"
import { computeConversion } from "@/lib/conversion"
import { formatSignificant, valueOfWeight } from "@/lib/metal-units"
import { esMoney, esDateShort, esUtcTime } from "@/lib/format-es"
import { esPairRateLabel } from "@/lib/pilot-format-es"
import type { ExchangeRate } from "@/lib/types"
import { PV, MONO } from "@/components/pilot/palette"
import { EsStaleNote } from "./EsStaleNote"

type Rate = { rate: number; date: string } | null

interface EsHomeListProps {
  eurUsd: Rate // ECB EUR→USD at build time
  usdMxn: Rate // ECB USD→MXN at build time
  gold: { price: number; priceTime: string | null } | null // USD per troy ounce at build time
}

const seed = (base: string, target: string, d: Rate): ExchangeRate | null =>
  d && { base, date: d.date, rates: { [target]: d.rate } }

function Card({ href, name, value }: { href: string; name: string; value: string }) {
  const [unit, amount] = value.split(" = ") // the amount keeps its currency on its line
  return (
    <li className="min-w-0">
      <Link href={href} className="@container flex flex-col gap-1 min-h-[44px] rounded-xl p-4" style={{ background: PV.surface, border: `1px solid ${PV.border}` }}>
        <span className="text-sm underline underline-offset-4" style={{ color: PV.dim }}>{name}</span>{" "}
        {/* text-lg where the amount fits; smaller (13% of the card) only when it would not, never below 18 px (task D2b-3) */}
        <span className="text-[length:max(18px,min(1.125rem,13cqi))] leading-[1.5556] font-semibold break-words" style={{ ...MONO, color: PV.text }}>
          {`${unit} = `}
          <span className="whitespace-nowrap">{amount}</span>
        </span>
      </Link>
    </li>
  )
}

// The values on the Spanish home (/es/): each is the figure its own page shows,
// in its pair's number format ("1 USD = 19.989 MXN" next to "1 EUR = 1,0704
// USD", task D2-5), from the same hooks and caches (build-time data in the
// static HTML, then the browser's check for newer data), so a list value and
// its page cannot differ.
export function EsHomeList({ eurUsd, usdMxn, gold }: EsHomeListProps) {
  const eur = useConversion("EUR", "USD", { initialFx: seed("EUR", "USD", eurUsd) })
  const mxn = useConversion("USD", "MXN", { initialFx: seed("USD", "MXN", usdMxn) })
  const metal = { initialMetalUsd: { XAU: gold?.price ?? null }, initialMetalTime: { XAU: gold?.priceTime ?? null } }
  const inUsd = computeConversion({ ...useConversionInputs("XAU", "USD", metal), metalUnit: "oz" })
  const ounce = inUsd.rate !== null && inUsd.significant !== null ? esMoney(formatSignificant(valueOfWeight(1, "ozt", inUsd.rate), inUsd.significant), "USD") : "—"

  const eurDay = esDateShort(eur.fxDate)
  const mxnDay = esDateShort(mxn.fxDate)
  const stale = [eur, mxn, inUsd].some((c) => c.status === "stale")

  return (
    <>
      <section id="divisas" aria-labelledby="divisas-titulo" className="scroll-mt-4 flex flex-col gap-3">
        <h2 id="divisas-titulo" className="text-lg font-semibold">Divisas</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Card href="/es/euro-dolar/" name="Euro/dólar" value={eur.rate !== null ? esPairRateLabel("EUR", "USD", eur.rate) : "—"} />
          <Card href="/es/dolar-peso-mexicano/" name="Dólar/peso mexicano" value={mxn.rate !== null ? esPairRateLabel("USD", "MXN", mxn.rate) : "—"} />
        </ul>
        <p className="text-sm" style={{ color: PV.dim }}>
          {eurDay === mxnDay
            ? `Tipo de referencia del BCE, ${eurDay ?? "—"}. No es un tipo de mercado en tiempo real ni el tipo de un banco.`
            : `Tipo de referencia del BCE: euro/dólar ${eurDay ?? "—"}, dólar/peso ${mxnDay ?? "—"}. No es un tipo de mercado en tiempo real ni el tipo de un banco.`}{" "}
          El dólar/peso mexicano no es el tipo FIX del Banco de México.
        </p>
      </section>

      <section id="oro" aria-labelledby="oro-titulo" className="scroll-mt-4 flex flex-col gap-3">
        <h2 id="oro-titulo" className="text-lg font-semibold">Oro</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Card href="/es/precio-del-oro/" name="Precio del oro" value={`1 onza troy de oro = ${ounce}`} />
        </ul>
        <p className="text-sm" style={{ color: PV.dim }}>
          Valor teórico del oro puro a partir del precio al contado; no es el precio de una joyería, un banco ni un comerciante
          de metales.
        </p>
        <p className="text-xs" style={{ ...MONO, color: PV.faint }}>
          Hora del precio (según el proveedor): {esUtcTime(inUsd.metalPriceTime) ?? "—"} · Fuente: gold-api.com
        </p>
      </section>

      {stale && <EsStaleNote />}
    </>
  )
}
