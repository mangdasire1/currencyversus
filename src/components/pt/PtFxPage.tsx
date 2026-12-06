"use client"

import Link from "next/link"
import { PT_FX } from "@/lib/ui-pt"
import { LocaleFxPage } from "@/components/pilot/LocaleFxPage"
import type { LocaleFxPageProps } from "@/components/pilot/LocaleFxPage"
import { PV } from "@/components/pilot/palette"

// Portuguese pilot currency page (task C7-2): Dólar/real, Euro/real. The
// shared one-pair page (LocaleFxPage) with the Portuguese text (ui-pt.ts),
// which only the Portuguese pages load.
// `note`: a paragraph of the page's own after what the rate is (the PTAX
// note); `yearly`: its by-year page.
export function PtFxPage({ note, yearly, ...props }: LocaleFxPageProps & { note?: React.ReactNode; yearly?: { href: string; label: string } | null }) {
  return (
    <LocaleFxPage
      {...props}
      text={PT_FX}
      about={
        <>
          <p>
            É a taxa de câmbio de referência diária do Banco Central Europeu (BCE), obtida por meio da Frankfurter API. O BCE a
            publica uma vez por dia útil, por volta das 16h (horário da Europa Central).{" "}
            <strong style={{ color: PV.text }}>Não é uma cotação de mercado em tempo real nem a taxa de compra ou venda de um
            banco ou de uma casa de câmbio.</strong>
          </p>
          <p>
            A cotação que você verá em um banco ou em uma casa de câmbio será diferente, e isso é normal: eles acrescentam a
            própria margem de compra e venda e atualizam as taxas ao longo do dia. Esta página mostra o valor de referência
            publicado uma vez por dia.
          </p>
          {note}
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
