// Turkish text of the shared components (task C7-0): src/lib/ui-tr.ts. The
// words are task C3's, moved out of the components; the same sentences come out.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { TR_CHART, TR_TWO_DATES, TR_DIRECTION, TR_METAL_CONVERTER } from "./ui-tr.ts"
import { trHistoryTableText } from "./history-table-tr.ts"

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (...p: string[]) => fs.readFileSync(path.join(SRC, ...p), "utf8")

test("direction: Turkish percent and the word read by screen readers; the component uses both", () => {
  assert.equal(TR_DIRECTION.percent("+60.07%"), "+%60,07")
  assert.deepEqual(TR_DIRECTION.kind, { up: "yükseliş", down: "düşüş", unchanged: "değişmedi" })
  const d = read("components", "pilot", "Direction.tsx")
  assert.match(d, /<span>\{text \? text\.percent\(d\.text\) : d\.text\}<\/span>/)
  assert.match(d, /<span className="sr-only">\{text \? text\.kind\[d\.kind\] : d\.kind\}<\/span>/)
  assert.equal(trHistoryTableText("USD", "TRY").change, TR_DIRECTION)
  assert.equal(TR_CHART.direction, TR_DIRECTION)
})

test("chart and two dates: the sentences of the Turkish pages", () => {
  assert.equal(TR_CHART.heading("USD", "TRY"), "Dolar/TL kurunun seyri")
  assert.equal(TR_CHART.period("10y"), "10 yıl")
  assert.equal(TR_CHART.coverage(TR_CHART.day("2005-01-03")), "Veri yalnızca 03.01.2005 tarihinden itibaren")
  assert.equal(TR_TWO_DATES.range("1999-01-04", "2026-12-05"), "4 Ocak 1999 ile 5 Aralık 2026 arasında bir tarih seçin.")
  assert.equal(TR_TWO_DATES.today("04.12.2026"), "Bugün (ECB 04.12.2026)")
  assert.equal(TR_TWO_DATES.today(null), "Bugün")
  assert.equal(TR_TWO_DATES.money("4,962.80", "TRY"), "4.962,80 TL")
  assert.deepEqual(TR_TWO_DATES.parseAmount("1.000,5"), { ok: true, value: 1000.5, canonical: "1000.5", alternative: null })
  assert.deepEqual(TR_TWO_DATES.parseAmount("1.5"), { ok: false, error: "Ondalık için virgül (,) kullanın, ör. 1,5" })
  assert.deepEqual(TR_TWO_DATES.parseAmount(""), { ok: false, error: null })
})

test("metal converter: Turkish units, sentence and notes", () => {
  assert.equal(TR_METAL_CONVERTER.sentence("1", 1, "g", "Altın", "5.754,2", "TRY"), "1 gram altın = 5.754,2 TL")
  assert.equal(TR_METAL_CONVERTER.sentence("2", 2, "ozt", "Altın", "7.590,30", "USD"), "2 troy ons altın = 7.590,30 $")
  assert.equal(TR_METAL_CONVERTER.unitLabel("oz"), "ons (28,35 g)")
  assert.equal(TR_METAL_CONVERTER.weightLabel("kg"), "Ağırlık (kg)")
  assert.equal(TR_METAL_CONVERTER.heading("Altın", "TL"), "Ağırlığa göre altın değeri (TL)")
  assert.match(TR_METAL_CONVERTER.troyNote, /^Troy ons \(31,1035 g\)/)
  assert.equal(TR_METAL_CONVERTER.spotNote, null)
})
