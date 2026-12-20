"use client"

import Link from "next/link"
import { useConversion, useConversionInputs } from "@/hooks/useConversion"
import { computeConversion } from "@/lib/conversion"
import { formatSignificant, valueOfWeight } from "@/lib/metal-units"
import { frMoney, frDateShort, frUtcTime } from "@/lib/format-fr"
import { frRateLabel } from "@/lib/pilot-format-fr"
import type { ExchangeRate } from "@/lib/types"
import { PV, MONO } from "@/components/pilot/palette"
import { FrStaleNote } from "./FrStaleNote"

type Rate = { rate: number; date: string } | null

interface FrHomeListProps {
  eurUsd: Rate // ECB EUR→USD at build time
  eurChf: Rate // ECB EUR→CHF at build time
  usdEur: Rate // ECB USD→EUR at build time (gold in euros)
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

// The values on the French home (/fr/): each is the figure its own page shows,
// from the same hooks and caches (build-time data in the static HTML, then
// the browser's check for newer data), so a list value and its page cannot
// differ.
export function FrHomeList({ eurUsd, eurChf, usdEur, gold }: FrHomeListProps) {
  const usd = useConversion("EUR", "USD", { initialFx: seed("EUR", "USD", eurUsd) })
  const chf = useConversion("EUR", "CHF", { initialFx: seed("EUR", "CHF", eurChf) })
  const metal = { initialFx: seed("USD", "EUR", usdEur), initialMetalUsd: { XAU: gold?.price ?? null }, initialMetalTime: { XAU: gold?.priceTime ?? null } }
  const inEur = computeConversion({ ...useConversionInputs("XAU", "EUR", metal), metalUnit: "oz" })
  const ounce = inEur.rate !== null && inEur.significant !== null ? frMoney(formatSignificant(valueOfWeight(1, "ozt", inEur.rate), inEur.significant), "EUR") : "—"

  const usdDay = frDateShort(usd.fxDate)
  const chfDay = frDateShort(chf.fxDate)
  const stale = [usd, chf, inEur].some((c) => c.status === "stale")

  return (
    <>
      <section id="devises" aria-labelledby="devises-titre" className="scroll-mt-4 flex flex-col gap-3">
        <h2 id="devises-titre" className="text-lg font-semibold">Devises</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Card href="/fr/euro-dollar/" name="Euro/dollar" value={usd.rate !== null ? frRateLabel("EUR", "USD", usd.rate) : "—"} />
          <Card href="/fr/euro-franc-suisse/" name="Euro/franc suisse" value={chf.rate !== null ? frRateLabel("EUR", "CHF", chf.rate) : "—"} />
        </ul>
        <p className="text-sm" style={{ color: PV.dim }}>
          {usdDay === chfDay
            ? `Cours de référence de la BCE, ${usdDay ?? "—"}.`
            : `Cours de référence de la BCE : euro/dollar ${usdDay ?? "—"}, euro/franc suisse ${chfDay ?? "—"}.`}{" "}
          Ce n’est ni un cours de marché en temps réel ni le cours d’une banque.
        </p>
      </section>

      <section id="or" aria-labelledby="or-titre" className="scroll-mt-4 flex flex-col gap-3">
        <h2 id="or-titre" className="text-lg font-semibold">Or</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Card href="/fr/cours-de-l-or/" name="Cours de l’or" value={`1 once troy d’or = ${ounce}`} />
        </ul>
        <p className="text-sm" style={{ color: PV.dim }}>
          Valeur théorique de l’or pur d’après le cours au comptant, convertie en euros au cours de référence de la BCE{" "}; ce
          n’est pas le prix d’un bijoutier, d’une banque ni d’un négociant en métaux précieux.
        </p>
        <p className="text-xs" style={{ ...MONO, color: PV.faint }}>
          Heure du cours (indiquée par le fournisseur){" "}: {frUtcTime(inEur.metalPriceTime) ?? "—"} · Source{" "}: gold-api.com
        </p>
      </section>

      {stale && <FrStaleNote />}
    </>
  )
}
