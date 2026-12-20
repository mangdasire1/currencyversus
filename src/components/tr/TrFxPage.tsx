"use client"

import Link from "next/link"
import { yearlyPairByTrPath } from "@/lib/by-year"
import { TR_FX } from "@/lib/ui-tr"
import { LocaleFxPage } from "@/components/pilot/LocaleFxPage"
import type { LocaleFxPageProps } from "@/components/pilot/LocaleFxPage"
import { PV } from "@/components/pilot/palette"
import { TR_TCMB_NOTE } from "@/lib/tr-official"

// Turkish pilot currency page (task C3-3): Dolar/TL, Euro/TL. The shared
// one-pair page (LocaleFxPage, task C7-1) with the Turkish text (ui-tr.ts),
// which only the Turkish pages load. Under the result, never folded: what the
// rate is not, and that official transactions use TCMB's rate (task D2b-2).
export function TrFxPage(props: LocaleFxPageProps & { base: "USD" | "EUR"; target: "TRY" }) {
  const yearly = yearlyPairByTrPath(`${props.path}yillara-gore/`)
  return (
    <LocaleFxPage
      {...props}
      text={TR_FX}
      warning={
        <>
          <p>
            <strong style={{ color: PV.text }}>Canlı piyasa kuru değildir; bir bankanın ya da döviz bürosunun alış/satış kuru da
            değildir.</strong>
          </p>
          {/* the counterpart of the FIX and PTAX notes (task D2b-2): the official rate in
              Türkiye is another one; named, never shown as a figure; the same sentence as
              the by-year pages' note (task D2b ek-1) */}
          <p>
            <strong style={{ color: PV.text }}>{TR_TCMB_NOTE}</strong>
          </p>
        </>
      }
      about={
        <>
          <p>
            Avrupa Merkez Bankası&apos;nın (ECB) günlük referans kurudur (Frankfurter API üzerinden). ECB bu kurları iş günlerinde
            yaklaşık 16:00 CET&apos;te bir kez yayımlar.
          </p>
          <p>
            Bankada ya da büroda göreceğiniz kur bundan farklı olur ve bu doğaldır: onlar kendi alış/satış marjlarını ekler ve
            kurlarını gün içinde günceller. Bu sayfa günde bir kez yayımlanan referans değeri gösterir.
          </p>
        </>
      }
      after={
        /* the pair's by-year page (task C2), under the two-dates tool */
        yearly && (
          <p className="text-[15px] -mt-4">
            <Link href={`${props.path}yillara-gore/`} className="inline-flex items-center min-h-[44px] underline underline-offset-4" style={{ color: PV.accentText }}>
              Yıllara göre {yearly.tr!.name}: her yılın yıl sonu kuru, ortalaması, en düşük ve en yüksek kuru
            </Link>
          </p>
        )
      }
    />
  )
}
