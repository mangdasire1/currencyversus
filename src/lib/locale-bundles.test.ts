// A language's words load only on its own pages (task C7-0). The browser code
// of the English pages starts at the client components ("use client") outside
// the language folders; nothing they import, directly or not, may be a
// module of another language or one holding Turkish text. The built pages
// are checked too, after every build (scripts/verify-i18n.mjs); this test
// names the import that would bring the words in.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..")
const SRC = path.join(ROOT, "src")

const all: string[] = []
const walk = (d: string) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.tsx?$/.test(e.name) && !e.name.endsWith(".test.ts")) all.push(p) } }
walk(SRC)
const rel = (f: string) => path.relative(SRC, f).replace(/\\/g, "/")
const code = (f: string) => fs.readFileSync(f, "utf8")

// Folders whose components belong to one language (they may load its text).
export const LANGUAGE_FOLDERS: Record<string, RegExp> = {
  tr: /^(components\/tr\/|app\/\(tr\)\/)/,
  es: /^(components\/es\/|app\/\(es\)\/)/,
  pt: /^(components\/pt\/|app\/\(pt\)\/)/,
  fr: /^(components\/fr\/|app\/\(fr\)\/)/,
}
// A module of one language, by its name: format-es.ts, es-pages.ts, ui-es.ts.
const moduleOf = (lang: string) => new RegExp("(^|/)([a-z-]+-" + lang + "|" + lang + "-[a-z-]+|ui-" + lang + ")\\.tsx?$")
// Modules with another language's words, or with every language's page lists.
const LANGUAGE_MODULE = /(^|\/)([a-z-]+-(tr|es|pt|fr)|(tr|es|pt|fr)-[a-z-]+|ui-(tr|es|pt|fr))\.tsx?$|^lib\/(i18n-pages|by-year|by-year-text|yearly|og-card|share-image|locale-metadata)\.tsx?$/
const TURKISH_LETTERS = /["'`][^"'`\n]*[ğışİĞŞ][^"'`\n]*["'`]/

function resolve(from: string, spec: string): string | null {
  let base: string
  if (spec.startsWith("@/")) base = path.join(SRC, spec.slice(2))
  else if (spec.startsWith(".")) base = path.join(path.dirname(from), spec)
  else return null // a package
  for (const c of [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts"), path.join(base, "index.tsx")]) if (fs.existsSync(c) && fs.statSync(c).isFile()) return c
  return null
}
// Imports that load code in the browser: not `import type`, not type-only exports.
function imports(f: string): string[] {
  const s = code(f)
  const specs = [...s.matchAll(/^\s*(?:import|export)\s+(?!type\s)(?:[^"';]*?\s+from\s+)?["']([^"']+)["']/gm)].map((m) => m[1])
  return specs.map((x) => resolve(f, x)).filter((x): x is string => x !== null)
}

// Every module an entry loads, with the import chain that reaches it.
function reach(entry: string): Map<string, string[]> {
  const seen = new Map<string, string[]>([[entry, [rel(entry)]]])
  const queue = [entry]
  while (queue.length) {
    const f = queue.shift()!
    for (const g of imports(f)) if (!seen.has(g)) { seen.set(g, [...seen.get(f)!, rel(g)]); queue.push(g) }
  }
  return seen
}

const isClient = (f: string) => /^\s*["']use client["']/.test(code(f))
const folderLanguage = (f: string) => Object.entries(LANGUAGE_FOLDERS).find(([, re]) => re.test(rel(f)))?.[0] ?? null
const shared = all.filter((f) => isClient(f) && folderLanguage(f) === null)

test("the English pages' browser code reaches no other language's module and no Turkish text", () => {
  assert.ok(shared.length >= 15, `only ${shared.length} shared client components found`)
  for (const name of ["components/pilot/PairChart.tsx", "components/pilot/TwoDatesTool.tsx", "components/MetalUnitConverter.tsx", "app/(en)/[pair]/PilotPairPageClient.tsx", "app/(en)/HomeClient.tsx"]) {
    assert.ok(shared.some((f) => rel(f) === name), `${name} is not seen as a shared client component`)
  }
  const problems: string[] = []
  for (const entry of shared) {
    for (const [f, chain] of reach(entry)) {
      if (LANGUAGE_MODULE.test(rel(f))) problems.push(`${chain.join(" → ")}: a language's module`)
      else if (TURKISH_LETTERS.test(code(f).replace(/^\s*\/\/.*$/gm, ""))) problems.push(`${chain.join(" → ")}: holds Turkish text`)
    }
  }
  assert.deepEqual([...new Set(problems)], [])
})

test("the Turkish components load the Turkish text; the import scan sees it (it would see a leak)", () => {
  const fx = all.find((f) => rel(f) === "components/tr/TrFxPage.tsx")!
  const reached = [...reach(fx).keys()].map(rel)
  for (const m of ["lib/ui-tr.ts", "lib/format-tr.ts", "lib/pilot-format-tr.ts", "lib/history-table-tr.ts", "components/pilot/PairChart.tsx"]) assert.ok(reached.includes(m), m)
  assert.ok(LANGUAGE_MODULE.test("lib/ui-tr.ts") && LANGUAGE_MODULE.test("lib/format-es.ts") && LANGUAGE_MODULE.test("lib/tr-pages.ts") && !LANGUAGE_MODULE.test("lib/format.ts"))
  assert.ok(TURKISH_LETTERS.test(code(path.join(SRC, "lib", "ui-tr.ts"))))
})

test("each language's components reach no other language's module (task C7-1)", () => {
  const langs = Object.keys(LANGUAGE_FOLDERS)
  assert.deepEqual(langs, ["tr", "es", "pt", "fr"])
  const problems: string[] = []
  let entries = 0
  for (const f of all.filter(isClient)) {
    const lang = folderLanguage(f)
    if (!lang) continue
    entries++
    for (const [g, chain] of reach(f)) for (const other of langs) if (other !== lang && moduleOf(other).test(rel(g))) problems.push(`${chain.join(" → ")}: a ${other} module`)
  }
  assert.ok(entries >= 5, `only ${entries} language client components found`)
  assert.deepEqual(problems, [])
  // the Spanish components load the Spanish text, and the scan sees it
  const es = [...reach(all.find((f) => rel(f) === "components/es/EsFxPage.tsx")!).keys()].map(rel)
  for (const m of ["lib/ui-es.ts", "lib/format-es.ts", "lib/pilot-format-es.ts", "lib/history-table-es.ts", "components/pilot/LocaleFxPage.tsx"]) assert.ok(es.includes(m), m)
  assert.ok(moduleOf("es").test("lib/ui-es.ts") && moduleOf("es").test("lib/es-pages.ts") && !moduleOf("es").test("lib/ui-tr.ts") && !moduleOf("tr").test("lib/format.ts"))
  // and the Portuguese ones (task C7-2)
  const pt = [...reach(all.find((f) => rel(f) === "components/pt/PtFxPage.tsx")!).keys()].map(rel)
  for (const m of ["lib/ui-pt.ts", "lib/format-pt.ts", "lib/pilot-format-pt.ts", "lib/history-table-pt.ts", "components/pilot/LocaleFxPage.tsx"]) assert.ok(pt.includes(m), m)
  assert.ok(moduleOf("pt").test("lib/ui-pt.ts") && moduleOf("pt").test("lib/pt-pages.ts") && !moduleOf("pt").test("lib/ui-es.ts") && LANGUAGE_MODULE.test("lib/format-pt.ts"))
  // and the French ones (task C7-3)
  const fr = [...reach(all.find((f) => rel(f) === "components/fr/FrFxPage.tsx")!).keys()].map(rel)
  for (const m of ["lib/ui-fr.ts", "lib/format-fr.ts", "lib/pilot-format-fr.ts", "lib/history-table-fr.ts", "lib/amount-fr.ts", "components/pilot/LocaleFxPage.tsx"]) assert.ok(fr.includes(m), m)
  assert.ok(moduleOf("fr").test("lib/ui-fr.ts") && moduleOf("fr").test("lib/fr-pages.ts") && !moduleOf("fr").test("lib/ui-pt.ts") && LANGUAGE_MODULE.test("lib/format-fr.ts"))
})
