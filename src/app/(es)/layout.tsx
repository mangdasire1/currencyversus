import type { Metadata } from "next";
import { SiteDocument } from "../site-document";
import { localeLayoutMetadata } from "@/lib/locale-metadata";

// Root layout of the Spanish pilot pages (task C7-1): <html lang="es">, the
// same document as the English site (fonts, styles, CacheJanitor) without the
// English WebApplication JSON-LD. Each page sets its own title, description,
// canonical and hreflang (src/lib/locale-metadata.ts).
export const metadata: Metadata = localeLayoutMetadata("es");

export default function SpanishRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SiteDocument lang="es" webAppSchema={false}>
      {children}
    </SiteDocument>
  );
}
