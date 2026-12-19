import "./fonts/fonts.css";
import "./globals.css";
import { getWebApplicationSchema } from "@/lib/structured-data";
import { CacheJanitor } from "@/components/CacheJanitor";
import { LANGUAGE_MENU_SCRIPT } from "@/components/Header";
import { spaceGrotesk, jetbrainsMono, dmSans } from "./site-fonts";

// The <html> document every page is rendered in: the root layout's markup
// before the split into route groups, unchanged. Used by the English root
// layout (src/app/(en)/layout.tsx) and the global 404
// (src/app/global-not-found.tsx), and the Turkish root layout
// (src/app/(tr)/layout.tsx), which leaves out the English WebApplication
// JSON-LD (webAppSchema={false}).
export function SiteDocument({
  lang,
  webAppSchema = true,
  children,
}: Readonly<{
  lang: string;
  webAppSchema?: boolean;
  children: React.ReactNode;
}>) {
  const schema = webAppSchema ? getWebApplicationSchema() : null
  return (
    <html
      lang={lang}
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} ${dmSans.variable} dark`}
    >
      <head>
        {schema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
          />
        )}
      </head>
      <body className="min-h-full antialiased">
        <CacheJanitor />
        {children}
        {/* Escape and a click outside close the header's language button (task D2-1) */}
        <script dangerouslySetInnerHTML={{ __html: LANGUAGE_MENU_SCRIPT }} />
      </body>
    </html>
  );
}
