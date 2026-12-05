// Metadata of a Turkish pilot page (task C3): title, description, canonical
// and hreflang, and its own Turkish share image (/tr/<page>/share.png) for
// Open Graph and X (locale-metadata.ts).
import type { Metadata } from "next"
import { localePageMetadata } from "./locale-metadata"
import { trCardFor } from "./share-image"

export async function trPageMetadata(path: string, title: string, description: string): Promise<Metadata> {
  const card = await trCardFor(path)
  return localePageMetadata("tr", path, title, description, card.alt)
}
