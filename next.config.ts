import type { NextConfig } from "next";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  // One 404 for the whole site now that the pages live in route groups, each
  // group with its own root layout: src/app/global-not-found.tsx.
  experimental: { globalNotFound: true },
};

export default function config(phase: string): NextConfig {
  // Generate public/sitemap.xml at the start of every production build so it
  // is copied into out/ regardless of how the build was started. An npm
  // "postbuild" hook only runs for `npm run build`, not `npx next build`
  // (which is what Cloudflare Pages was running). The env flag keeps build
  // workers that reload this config from regenerating it.
  if (phase === PHASE_PRODUCTION_BUILD && !process.env.CV_SITEMAP_GENERATED) {
    execFileSync(process.execPath, [path.join(process.cwd(), "scripts", "generate-sitemap.js")], {
      stdio: "inherit",
    });
    process.env.CV_SITEMAP_GENERATED = "1";
  }
  // Each currency's first ECB publication day, once per build (task D1b-3):
  // the pair pages' first selectable day (src/lib/first-days.ts). Computed
  // here, in the build's main process, before any page; the build workers
  // inherit it in the environment, as they inherit CV_SITEMAP_GENERATED, so
  // no worker downloads the full ECB series for it. If it cannot be
  // computed, the build stops here, before any page is rendered.
  // Stamped with this process (task D2-0): a worker reloading this config
  // sees its parent's stamp and keeps the value; a value already set in the
  // shell has no such stamp and is computed again, never used.
  const owner = process.env.CV_FIRST_DAYS_OWNER;
  const fromThisBuild = !!owner && (owner === String(process.pid) || owner === String(process.ppid));
  if ((phase === PHASE_PRODUCTION_BUILD || phase === PHASE_DEVELOPMENT_SERVER) && !fromThisBuild) {
    delete process.env.CV_CURRENCY_FIRST_DAYS;
    delete process.env.CV_FIRST_DAYS_OWNER;
    const script = path.join(process.cwd(), "scripts", "currency-first-days.mjs");
    const flags = ["--experimental-strip-types", "--disable-warning=ExperimentalWarning", "--disable-warning=MODULE_TYPELESS_PACKAGE_JSON"];
    try {
      process.env.CV_CURRENCY_FIRST_DAYS = execFileSync(process.execPath, [...flags, script], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "inherit"],
      }).trim();
      process.env.CV_FIRST_DAYS_OWNER = String(process.pid);
    } catch {
      const message = "ECB first publication days could not be computed (scripts/currency-first-days.mjs, see above)";
      // a build stops; `next dev` starts, and a pair page says why it cannot render
      if (phase === PHASE_PRODUCTION_BUILD) throw new Error(`${message}: the build stops rather than publish pair pages without them.`);
      console.warn(`${message}.`);
    }
  }
  return nextConfig;
}
