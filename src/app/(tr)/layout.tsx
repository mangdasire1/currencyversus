import type { Metadata } from "next";
import { SiteDocument } from "../site-document";
import { localeLayoutMetadata } from "@/lib/locale-metadata";

// Root layout of the Turkish pilot pages (task C3): <html lang="tr">, the same
// document as the English site (fonts, styles, CacheJanitor) without the
// English WebApplication JSON-LD. Each page sets its own title, description,
// canonical and hreflang (src/lib/locale-metadata.ts). Every language other
// than English has a route group and a root layout like this one (task C7-0).
export const metadata: Metadata = localeLayoutMetadata("tr");

export default function TurkishRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SiteDocument lang="tr" webAppSchema={false}>
      {children}
    </SiteDocument>
  );
}
