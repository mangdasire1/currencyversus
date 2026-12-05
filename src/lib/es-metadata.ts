// Metadata of a Spanish pilot page (task C7-1): title, description, canonical
// and hreflang, and its own Spanish share image (/es/<page>/share.png) for
// Open Graph and X (locale-metadata.ts).
import type { Metadata } from "next"
import { localePageMetadata } from "./locale-metadata"
import { esCardFor } from "./share-image"

export async function esPageMetadata(path: string, title: string, description: string): Promise<Metadata> {
  const card = await esCardFor(path)
  return localePageMetadata("es", path, title, description, card.alt)
}
