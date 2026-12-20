"use client"

import Link from "next/link"
import { useConversion, useConversionInputs } from "@/hooks/useConversion"
import { computeConversion } from "@/lib/conversion"
import { formatSignificant, valueOfWeight } from "@/lib/metal-units"
import { ptMoney, ptDateShort, ptUtcTime } from "@/lib/format-pt"
import { ptRateLabel } from "@/lib/pilot-format-pt"
import type { ExchangeRate } from "@/lib/types"
import { PV, MONO } from "@/components/pilot/palette"
import { PtStaleNote } from "./PtStaleNote"

type Rate = { rate: number; date: string } | null

interface PtHomeListProps {
  usdBrl: Rate // ECB USD→BRL at build time
  eurBrl: Rate // ECB EUR→BRL at build time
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

// The values on the Portuguese home (/pt/): each is the figure its own page
// shows, from the same hooks and caches (build-time data in the static HTML,
// then the browser's check for newer data), so a list value and its page
// cannot differ.
export function PtHomeList({ usdBrl, eurBrl, gold }: PtHomeListProps) {
  const usd = useConversion("USD", "BRL", { initialFx: seed("USD", "BRL", usdBrl) })
  const eur = useConversion("EUR", "BRL", { initialFx: seed("EUR", "BRL", eurBrl) })
  const metal = { initialFx: seed("USD", "BRL", usdBrl), initialMetalUsd: { XAU: gold?.price ?? null }, initialMetalTime: { XAU: gold?.priceTime ?? null } }
  const inBrl = computeConversion({ ...useConversionInputs("XAU", "BRL", metal), metalUnit: "oz" })
  const gram = inBrl.rate !== null && inBrl.significant !== null ? ptMoney(formatSignificant(valueOfWeight(1, "g", inBrl.rate), inBrl.significant), "BRL") : "—"

  const usdDay = ptDateShort(usd.fxDate)
  const eurDay = ptDateShort(eur.fxDate)
  const stale = [usd, eur, inBrl].some((c) => c.status === "stale")

  return (
    <>
      <section id="moedas" aria-labelledby="moedas-titulo" className="scroll-mt-4 flex flex-col gap-3">
        <h2 id="moedas-titulo" className="text-lg font-semibold">Moedas</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Card href="/pt/dolar-real/" name="Dólar/real" value={usd.rate !== null ? ptRateLabel("USD", "BRL", usd.rate) : "—"} />
          <Card href="/pt/euro-real/" name="Euro/real" value={eur.rate !== null ? ptRateLabel("EUR", "BRL", eur.rate) : "—"} />
        </ul>
        <p className="text-sm" style={{ color: PV.dim }}>
          {usdDay === eurDay
            ? `Taxa de referência do BCE, ${usdDay ?? "—"}. Não é uma cotação de mercado em tempo real nem a taxa de um banco.`
            : `Taxa de referência do BCE: dólar/real ${usdDay ?? "—"}, euro/real ${eurDay ?? "—"}. Não é uma cotação de mercado em tempo real nem a taxa de um banco.`}{" "}
          Não é a PTAX do Banco Central do Brasil.
        </p>
      </section>

      <section id="ouro" aria-labelledby="ouro-titulo" className="scroll-mt-4 flex flex-col gap-3">
        <h2 id="ouro-titulo" className="text-lg font-semibold">Ouro</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Card href="/pt/preco-do-ouro/" name="Preço do ouro" value={`1 grama de ouro = ${gram}`} />
        </ul>
        <p className="text-sm" style={{ color: PV.dim }}>
          Valor teórico do ouro puro a partir do preço à vista, convertido em reais pela taxa de referência do BCE; não é o preço de
          uma joalheria, de um banco nem de um comerciante de metais.
        </p>
        <p className="text-xs" style={{ ...MONO, color: PV.faint }}>
          Horário do preço (informado pelo fornecedor): {ptUtcTime(inBrl.metalPriceTime) ?? "—"} · Fonte: gold-api.com
        </p>
      </section>

      {stale && <PtStaleNote />}
    </>
  )
}
