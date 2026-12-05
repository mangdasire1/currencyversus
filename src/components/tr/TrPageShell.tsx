import { LocalePageShell } from "@/components/LocalePageShell"
import type { HeaderWidth } from "@/components/Header"

// Frame of every Turkish pilot page (task C3): the shared frame of the pages
// in other languages (LocalePageShell, task C7-1) with the Turkish menu,
// trail, page list and footer.
export function TrPageShell(props: { path: string; title: React.ReactNode; width?: HeaderWidth; children?: React.ReactNode }) {
  return <LocalePageShell lang="tr" {...props} />
}
