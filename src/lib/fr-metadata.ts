// Metadata of a French pilot page (task C7-3): title, description, canonical
// and hreflang, and its own French share image (/fr/<page>/share.png) for
// Open Graph and X (locale-metadata.ts).
import type { Metadata } from "next"
import { localePageMetadata } from "./locale-metadata"
import { frCardFor } from "./share-image"

export async function frPageMetadata(path: string, title: string, description: string): Promise<Metadata> {
  const card = await frCardFor(path)
  return localePageMetadata("fr", path, title, description, card.alt)
}
