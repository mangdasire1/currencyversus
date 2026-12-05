import { esShareImage } from "@/lib/share-image"

// This page's Spanish share image, written to out/ at build time (task C7-1).
export const dynamic = "force-static"

export async function GET() {
  return esShareImage("/es/dolar-peso-mexicano/")
}
