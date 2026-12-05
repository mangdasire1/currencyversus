import { LocalePageShell } from "@/components/LocalePageShell"
import type { HeaderWidth } from "@/components/Header"

// Frame of every Spanish pilot page (task C7-1): the shared frame of the pages
// in other languages (LocalePageShell) with the Spanish menu, trail, page list
// and footer.
export function EsPageShell(props: { path: string; title: React.ReactNode; width?: HeaderWidth; children?: React.ReactNode }) {
  return <LocalePageShell lang="es" {...props} />
}
