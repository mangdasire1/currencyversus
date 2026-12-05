// The shared locale formatter (task C7-0): src/lib/locale-format.ts. The
// Turkish spec's output is tested in format-tr.test.ts; here, the helper with
// the other styles the planned languages need, on made-up specs.
import { test } from "node:test"
import assert from "node:assert/strict"
import { makeLocaleFormat } from "./locale-format.ts"
import type { LocaleFormatSpec } from "./locale-format.ts"
import { TR_FORMAT } from "./format-tr.ts"

const MONTHS = ["m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8", "m9", "m10", "m11", "m12"]
const base: LocaleFormatSpec = {
  name: "xx",
  group: ".",
  decimal: ",",
  months: MONTHS,
  percent: (sign, n) => `${sign}${n} %`,
  dateLong: (d, m, y) => `${d} de ${m} de ${y}`,
  dateShort: (dd, mm, yyyy) => `${dd}/${mm}/${yyyy}`,
  monthYear: (m, y) => `${m} de ${y}`,
  symbols: { EUR: "€", BRL: "R$" },
  moneyBefore: ["BRL"],
  space: " ",
}

test("separators only: the English formatter's rounding and decimals are kept", () => {
  const f = makeLocaleFormat(base)
  assert.equal(f.number("4,962.80"), "4.962,80")
  assert.equal(f.number("49.6280"), "49,6280") // trailing zero kept
  assert.equal(f.number("<0.0001"), "<0,0001")
  assert.equal(f.number("1,234,567"), "1.234.567")
  assert.equal(f.number("—"), "—")
  const thin = makeLocaleFormat({ ...base, group: " " })
  assert.equal(thin.number("1,234.56"), "1 234,56")
  for (const bad of ["4.962,80", "1 USD", "", "12%"]) assert.throws(() => f.number(bad), /xxNumber/, bad)
})

test("money: currency after the number, or before it for the codes listed; ISO code when there is no symbol", () => {
  const f = makeLocaleFormat(base)
  assert.equal(f.money("1,234.56", "EUR"), "1.234,56 €")
  assert.equal(f.money("5.43", "BRL"), "R$ 5,43")
  assert.equal(f.money("18.12", "MXN"), "18,12 MXN")
  assert.equal(f.money("—", "EUR"), "—")
})

test("percent: the language's placement, grouped, same sign and ~0 rule as the English text", () => {
  const f = makeLocaleFormat(base)
  assert.equal(f.percent("+60.07%"), "+60,07 %")
  assert.equal(f.percent("-5.10%"), "-5,10 %")
  assert.equal(f.percent("~0%"), "~0 %")
  assert.equal(f.percent("+1403.57%"), "+1.403,57 %")
  assert.equal(f.percent("—"), "—")
  assert.throws(() => f.percent("60,07%"), /xxPercent/)
  assert.equal(TR_FORMAT.percent("+1403.57%"), "+%1.403,57") // Turkish: sign, then %
})

test("dates: long, short, month and year, UTC time — from the spec", () => {
  const f = makeLocaleFormat(base)
  assert.equal(f.dateLong("2026-12-05"), "5 de m12 de 2026")
  assert.equal(f.dateShort("2026-01-09"), "09/01/2026")
  assert.equal(f.monthYear("2016-11"), "m11 de 2016")
  assert.equal(f.utcTime("2026-11-21T13:59:11Z"), "21/11/2026 13:59 UTC")
  for (const bad of [null, undefined, "", "2026-13-01", "soon"]) {
    assert.equal(f.dateLong(bad), null)
    assert.equal(f.dateShort(bad), null)
  }
  assert.equal(f.utcTime("not a time"), null)
  assert.equal(f.monthYear("2026-00"), null)
})
