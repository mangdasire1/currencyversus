// A pair's first ECB publication day from its currencies' first days. In a file
// of its own, with no imports: the home page's browser code uses it (task E1),
// and first-days.ts, where the days are computed, brings the yearly module along.

export type FirstDays = Record<string, string>

// The later of its two currencies' first days.
export function pairFirstDayOf(days: FirstDays, base: string, target: string): string | null {
  const a = days[base]
  const b = days[target]
  if (!a || !b) return null
  return a > b ? a : b
}
