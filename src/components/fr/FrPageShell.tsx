import { LocalePageShell } from "@/components/LocalePageShell"
import type { HeaderWidth } from "@/components/Header"

// Frame of every French pilot page (task C7-3): the shared frame of the pages
// in other languages (LocalePageShell) with the French menu, trail, page list
// and footer.
export function FrPageShell(props: { path: string; title: React.ReactNode; width?: HeaderWidth; children?: React.ReactNode }) {
  return <LocalePageShell lang="fr" {...props} />
}
