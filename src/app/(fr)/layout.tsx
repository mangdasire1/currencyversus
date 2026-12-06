import type { Metadata } from "next";
import { SiteDocument } from "../site-document";
import { localeLayoutMetadata } from "@/lib/locale-metadata";

// Root layout of the French pilot pages (task C7-3): <html lang="fr">, the
// same document as the English site (fonts, styles, CacheJanitor) without the
// English WebApplication JSON-LD. Each page sets its own title, description,
// canonical and hreflang (src/lib/locale-metadata.ts).
export const metadata: Metadata = localeLayoutMetadata("fr");

export default function FrenchRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SiteDocument lang="fr" webAppSchema={false}>
      {children}
    </SiteDocument>
  );
}
