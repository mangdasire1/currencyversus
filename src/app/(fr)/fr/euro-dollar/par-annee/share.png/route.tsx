import { frShareImage } from "@/lib/share-image"

// This page's French share image, written to out/ at build time (task C7-3).
export const dynamic = "force-static"

export async function GET() {
  return frShareImage("/fr/euro-dollar/par-annee/")
}
