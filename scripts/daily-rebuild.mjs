// The backup of the Cloudflare Worker (task E1, Görev 1), run by
// .github/workflows/daily-rebuild.yml: the same check, from the same file. Exits 1
// when a day could not be read or the hook failed; GitHub then sends its mail.
//
//   DEPLOY_HOOK_URL=… node scripts/daily-rebuild.mjs

import worker from "../workers/daily-rebuild/worker.mjs"

try {
  await worker.scheduled({}, { DEPLOY_HOOK_URL: process.env.DEPLOY_HOOK_URL })
} catch {
  process.exitCode = 1 // the reason is already in the log
}
