// The by-year pages' list for narrow screens, in out/ (task D2-3). Fails the
// build on any problem.
//
// Below 640 px a by-year page hides its table and shows the same figures as a
// list of years, one <details> each (src/components/yearly/YearlyView.tsx).
// The table itself is checked by scripts/verify-by-year.mjs, figure by figure
// against the ECB; this script checks that the list says exactly what the
// table says, so the list needs no figures of its own:
// - every by-year page in out/ has both, the table hidden and the list shown
//   below 640 px (sm:), and all thirteen pages are found;
// - the same years in the same order, newest first;
// - per year, as text: the partial-year label, the year-end rate and its date,
//   the change in the summary; the average, low and high with their dates in
//   the opened part; the column names from the table's header.
import fs from "node:fs"
import path from "node:path"

const outDir = path.resolve(process.cwd(), process.argv[2] ?? "out")
const problems = []
let checks = 0
const ok = (cond, page, what) => { checks++; if (!cond) problems.push(`${page}: ${what}`) }

const decode = (s) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&")
const text = (h) => decode(h.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim()
// a cell's figure and the block line under it (a date or the partial-year label)
const main = (c) => text(c.replace(/<span\b[^>]*class="block[^"]*"[^>]*>[\s\S]*?<\/span>/g, "").replace(/<span class="sr-only">[\s\S]*?<\/span>/g, ""))
const sub = (c) => text(c.match(/<span\b[^>]*class="block[^"]*"[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? "")

function walk(dir, found = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, found)
    else if (e.name === "index.html") {
      const h = fs.readFileSync(p, "utf8")
      if (h.includes('<section aria-labelledby="yearly-table-heading"')) found.push(["/" + path.relative(outDir, path.dirname(p)).split(path.sep).join("/") + "/", h])
    }
  }
  return found
}

const pages = walk(outDir)
ok(pages.length === 13, "out/", `${pages.length} by-year pages, not 13`) // as verify-by-year.mjs counts them

for (const [page, h] of pages) {
  const sec = h.match(/<section aria-labelledby="yearly-table-heading"[\s\S]*?<\/section>/)[0]
  // the table: hidden below 640 px, shown from it
  const region = sec.match(/<div class="([^"]*)"[^>]*role="region"/)?.[1].split(" ") ?? []
  ok(region.includes("hidden") && region.includes("sm:block"), page, `table box class "${region.join(" ")}" is not hidden below 640 px`)
  const head = [...(sec.match(/<thead>([\s\S]*?)<\/thead>/)?.[1] ?? "").matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)].map((m) => text(m[1]))
  const table = [...(sec.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? "").matchAll(/<tr\b[\s\S]*?<\/tr>/g)].map(([row]) => {
    const c = [...row.matchAll(/<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => m[2])
    return { year: main(c[0]), label: sub(c[0]), end: main(c[1]), endDate: sub(c[1]), average: main(c[2]), low: main(c[3]), lowDate: sub(c[3]), high: main(c[4]), highDate: sub(c[4]), change: text(c[5]) }
  })
  ok(table.length > 0 && head.length === 6, page, `table: ${table.length} rows, ${head.length} columns`)

  // the list: shown below 640 px only
  const list = sec.match(/<div data-yearly-list="" class="([^"]*)"[\s\S]*$/)
  ok(!!list && list[1].split(" ").includes("sm:hidden"), page, "no list of years for narrow screens, or not hidden from 640 px")
  if (!list) continue
  const names = [...list[0].match(/<div aria-hidden="true"[^>]*>([\s\S]*?)<\/div>/)?.[1].matchAll(/<span\b[^>]*>([\s\S]*?)<\/span>/g) ?? []].map((m) => text(m[1])).filter(Boolean)
  ok(JSON.stringify(names) === JSON.stringify([head[0], head[1], head[5]]), page, `list column names ${JSON.stringify(names)} ≠ the table's ${JSON.stringify([head[0], head[1], head[5]])}`)
  const items = [...list[0].matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/g)].map(([, d]) => {
    const summary = d.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/)?.[1] ?? ""
    const cell = (name) => {
      const m = d.match(new RegExp(`<(span|dd) data-cell="${name}"[^>]*>([\\s\\S]*?)</\\1>(?=\\s*(<span data-cell|<svg|<dt|</dl>|$))`))
      return m?.[2] ?? ""
    }
    const dts = [...d.matchAll(/<dt\b[^>]*>([\s\S]*?)<\/dt>/g)].map((m) => text(m[1]))
    const srEnd = summary.match(/data-cell="end"[^>]*>\s*<span class="sr-only">([\s\S]*?)<\/span>/)?.[1]
    const srChange = summary.match(/data-cell="change"[^>]*>\s*<span class="sr-only">([\s\S]*?)<\/span>/)?.[1]
    return {
      year: main(cell("year")), label: sub(cell("year")), end: main(cell("end")), endDate: sub(cell("end")),
      average: main(cell("average")), low: main(cell("low")), lowDate: sub(cell("low")), high: main(cell("high")), highDate: sub(cell("high")),
      change: text(cell("change").replace(/^\s*<span class="sr-only">[\s\S]*?<\/span>/, "")),
      dts, sr: [srEnd && text(srEnd), srChange && text(srChange)],
    }
  })
  ok(items.length === table.length, page, `list ${items.length} years, table ${table.length}`)
  for (let i = 0; i < Math.min(items.length, table.length); i++) {
    const a = table[i], b = items[i]
    const diff = Object.keys(a).filter((k) => a[k] !== b[k])
    ok(diff.length === 0, page, `${a.year}: list ≠ table in ${diff.map((k) => `${k} "${b[k]}" vs "${a[k]}"`).join(", ")}`)
    ok(JSON.stringify(b.dts) === JSON.stringify([head[2], head[3], head[4]]), page, `${a.year}: opened part names ${JSON.stringify(b.dts)}`)
    ok(JSON.stringify(b.sr) === JSON.stringify([`${head[1]}:`, `${head[5]}:`]), page, `${a.year}: summary names its figures ${JSON.stringify(b.sr)} for screen readers`)
  }
}

console.log(`verify-yearly-list: ${pages.length} by-year pages, ${checks} checks, ${problems.length} problem(s)`)
for (const p of problems.slice(0, 40)) console.log(`  ${p}`)
if (problems.length) process.exit(1)
