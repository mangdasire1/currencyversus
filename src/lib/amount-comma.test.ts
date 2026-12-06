// Amount input with a decimal comma (amount-comma.ts): the policy every comma
// language shares, and French space and apostrophe groups (task C7-3).
import { test } from "node:test"
import assert from "node:assert/strict"
import { parseCommaAmount, parseSpaceGroupedAmount } from "./amount-comma.ts"

test("space groups: well-formed groups of three read as thousands; the comma policy otherwise", () => {
  const [nbsp, narrow] = [String.fromCharCode(0xa0), String.fromCharCode(0x202f)]
  for (const raw of ["1 000,5", `1${nbsp}000,5`, `1${narrow}000,5`, "1'000,5", "1’000,5", " 1 000,5 ", "1.000,5", "1000,5"]) {
    assert.deepEqual(parseSpaceGroupedAmount(raw), { ok: true, value: 1000.5, canonical: "1000.5" }, JSON.stringify(raw))
  }
  assert.deepEqual(parseSpaceGroupedAmount("12 345 678"), { ok: true, value: 12345678, canonical: "12345678" })
  for (const raw of ["1 00", "10 0000", "1 000.5", "1 0 00", "1  000"]) assert.equal(parseSpaceGroupedAmount(raw).ok, false, JSON.stringify(raw))
  assert.deepEqual(parseSpaceGroupedAmount("1.5"), { ok: false, reason: "dot" })
  assert.deepEqual(parseSpaceGroupedAmount(""), parseCommaAmount(""))
  assert.deepEqual(parseSpaceGroupedAmount("-1 000"), { ok: false, reason: "negative" })
  // the other comma languages keep their policy: no space groups there
  assert.equal(parseCommaAmount("1 000,5").ok, false)
})
