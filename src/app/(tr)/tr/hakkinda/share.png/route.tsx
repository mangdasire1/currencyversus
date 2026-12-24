import { trShareImage } from "@/lib/share-image"

// This page's Turkish share image, written to out/ at build time (task E1).
export const dynamic = "force-static"

export async function GET() {
  return trShareImage("/tr/hakkinda/")
}
