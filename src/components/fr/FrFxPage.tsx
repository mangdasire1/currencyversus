"use client"

import Link from "next/link"
import { FR_FX } from "@/lib/ui-fr"
import { LocaleFxPage } from "@/components/pilot/LocaleFxPage"
import type { LocaleFxPageProps } from "@/components/pilot/LocaleFxPage"
import { PV } from "@/components/pilot/palette"

// French pilot currency page (task C7-3): Euro/dollar, Euro/franc suisse. The
// shared one-pair page (LocaleFxPage) with the French text (ui-fr.ts), which
// only the French pages load.
// `note`: a paragraph of the page's own after what the rate is (the Swiss
// note on Euro/franc suisse); `yearly`: its by-year page.
export function FrFxPage({ note, yearly, ...props }: LocaleFxPageProps & { note?: React.ReactNode; yearly?: { href: string; label: string } | null }) {
  return (
    <LocaleFxPage
      {...props}
      text={FR_FX}
      about={
        <>
          <p>
            C’est le cours de change de référence quotidien de la Banque centrale européenne (BCE), obtenu via Frankfurter API. La
            BCE le publie une fois par jour ouvré, vers 16 h (heure d’Europe centrale).{" "}
            <strong style={{ color: PV.text }}>Ce n’est ni un cours de marché en temps réel ni le cours d’achat ou de vente d’une
            banque ou d’un bureau de change.</strong>
          </p>
          <p>
            Le cours que vous verrez dans une banque ou un bureau de change sera différent, et c’est normal{" "}: ils ajoutent
            leur propre marge entre l’achat et la vente et mettent leurs cours à jour au fil de la journée. Cette page affiche la valeur
            de référence publiée une fois par jour.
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
