"use client"

import Link from "next/link"
import { ES_FX, ES_MX_FX } from "@/lib/ui-es"
import { LocaleFxPage } from "@/components/pilot/LocaleFxPage"
import type { LocaleFxPageProps } from "@/components/pilot/LocaleFxPage"
import { PV } from "@/components/pilot/palette"

// Spanish pilot currency page (task C7-1): Euro/dólar, Dólar/peso mexicano.
// The shared one-pair page (LocaleFxPage) with the Spanish text (ui-es.ts),
// which only the Spanish pages load.
// `note`: the page's own warning, always shown after what the rate is (the
// Banco de México FIX note on the peso page); `noteMore`: its explanation,
// folded with the rest (task D2-4); `yearly`: its by-year page.
// `numberLocale`: the page's number format, not the language's (task D1-2):
// "es-MX" writes and reads 1,234.56; every other Spanish page 1.234,56.
export function EsFxPage({ note, noteMore, yearly, numberLocale = "es-ES", ...props }: LocaleFxPageProps & { note?: React.ReactNode; noteMore?: React.ReactNode; yearly?: { href: string; label: string } | null; numberLocale?: "es-ES" | "es-MX" }) {
  return (
    <LocaleFxPage
      {...props}
      text={numberLocale === "es-MX" ? ES_MX_FX : ES_FX}
      warning={
        <>
          <p>
            <strong style={{ color: PV.text }}>No es un tipo de mercado en tiempo real ni el tipo de compra o venta de un banco o
            una casa de cambio.</strong>
          </p>
          {note}
        </>
      }
      about={
        <>
          {noteMore}
          <p>
            Es el tipo de cambio de referencia diario del Banco Central Europeo (BCE), obtenido a través de Frankfurter API. El
            BCE lo publica una vez cada día hábil, hacia las 16:00 CET.
          </p>
          <p>
            El tipo que verá en un banco o una casa de cambio será distinto, y es normal: añaden su propio margen de compra y venta
            y actualizan sus tipos durante el día. Esta página muestra el valor de referencia que se publica una vez al día.
          </p>
        </>
      }
      after={
        yearly && (
          <p className="text-[15px] -mt-4">
            <Link href={yearly.href} className="inline-flex items-center min-h-[44px] underline underline-offset-4" style={{ color: PV.accentText }}>
              {yearly.label}
            </Link>
          </p>
        )
      }
    />
  )
}
