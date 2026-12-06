// Metadata of a Portuguese pilot page (task C7-2): title, description,
// canonical and hreflang, and its own Portuguese share image
// (/pt/<page>/share.png) for Open Graph and X (locale-metadata.ts).
import type { Metadata } from "next"
import { localePageMetadata } from "./locale-metadata"
import { ptCardFor } from "./share-image"

export async function ptPageMetadata(path: string, title: string, description: string): Promise<Metadata> {
  const card = await ptCardFor(path)
  return localePageMetadata("pt", path, title, description, card.alt)
}
