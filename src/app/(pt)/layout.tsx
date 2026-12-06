import type { Metadata } from "next";
import { SiteDocument } from "../site-document";
import { localeLayoutMetadata } from "@/lib/locale-metadata";

// Root layout of the Portuguese pilot pages (task C7-2): <html lang="pt">, the
// same document as the English site (fonts, styles, CacheJanitor) without the
// English WebApplication JSON-LD. Each page sets its own title, description,
// canonical and hreflang (src/lib/locale-metadata.ts).
export const metadata: Metadata = localeLayoutMetadata("pt");

export default function PortugueseRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SiteDocument lang="pt" webAppSchema={false}>
      {children}
    </SiteDocument>
  );
}
