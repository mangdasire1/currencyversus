import { LocalePageShell } from "@/components/LocalePageShell"
import type { HeaderWidth } from "@/components/Header"

// Frame of every Portuguese pilot page (task C7-2): the shared frame of the
// pages in other languages (LocalePageShell) with the Portuguese menu, trail,
// page list and footer.
export function PtPageShell(props: { path: string; title: React.ReactNode; width?: HeaderWidth; children?: React.ReactNode }) {
  return <LocalePageShell lang="pt" {...props} />
}
