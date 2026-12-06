import { ptShareImage } from "@/lib/share-image"

// This page's Portuguese share image, written to out/ at build time (task C7-2).
export const dynamic = "force-static"

export async function GET() {
  return ptShareImage("/pt/dolar-real/por-ano/")
}
