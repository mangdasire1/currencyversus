// Daily rebuild (task E1, Görev 1): rebuilds the site when the ECB has published
// a day the live pages do not have yet.
//
// Runs as a Cloudflare Worker on a Cron Trigger (wrangler.jsonc, next to this
// file) and, as a backup, from .github/workflows/daily-rebuild.yml through
// scripts/daily-rebuild.mjs: one decision, written once.
//
//   Frankfurter's latest day > the live build's rate day → call the deploy hook
//   same day, or an older one                            → nothing to do
//   either day cannot be read                            → no call, the run fails
//
// Why no call when the live build-info.json cannot be read: without it every run
// would rebuild, up to four times a day, whether or not there is anything new; a
// new build does not repair an unreachable site either. The run ends as failed,
// the next one is an hour later, and production-monitor.yml reads the same file
// daily and sends a mail when it cannot.
//
// A build already under way is not visible here (that would take a Cloudflare API
// token, a second and stronger secret). The runs are an hour apart instead and a
// build takes minutes, so a build started by one run is live before the next one
// looks. A build that fails is tried again an hour later, at most four calls a day.
//
// The hook address is a secret (DEPLOY_HOOK_URL): whoever has it can start
// builds. It is never logged — nor is any error text or answer that could carry it.
//
// No `fetch` handler on purpose: nothing on the internet can start this. Only the
// default export: the Workers runtime reads other exports as entry points.

const RATES_URL = "https://api.frankfurter.dev/v1/latest?symbols=USD"
const LIVE_URL = "https://currencyversus.com/build-info.json"
const HOOK_PREFIX = "https://api.cloudflare.com/"
const TIMEOUT_MS = 20_000

function isDay(x) {
  return typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x) && Number.isFinite(Date.parse(x))
}

// The day `pick` finds in the JSON at `url`; throws with a plain reason.
async function readDay(name, url, pick) {
  let res
  try {
    res = await fetch(url, { headers: { "cache-control": "no-cache" }, signal: AbortSignal.timeout(TIMEOUT_MS) })
  } catch {
    throw new Error(`${name} did not answer`)
  }
  if (!res.ok) throw new Error(`${name} answered HTTP ${res.status}`)
  const day = pick(await res.json().catch(() => null))
  if (!isDay(day)) throw new Error(`${name} gave no valid day`)
  return day
}

async function callHook(url) {
  let res
  try {
    res = await fetch(url, { method: "POST", signal: AbortSignal.timeout(TIMEOUT_MS) })
  } catch {
    // the error is dropped: its text can contain the address
    throw new Error("the deploy hook did not answer")
  }
  if (!res.ok) throw new Error(`the deploy hook answered HTTP ${res.status}`)
}

async function run(env) {
  const hook = typeof env?.DEPLOY_HOOK_URL === "string" ? env.DEPLOY_HOOK_URL.trim() : ""
  if (!hook) throw new Error("the secret DEPLOY_HOOK_URL is not set")
  if (!hook.startsWith(HOOK_PREFIX) || /\s/.test(hook)) throw new Error("the secret DEPLOY_HOOK_URL is not a Cloudflare deploy hook address")

  const [published, live] = await Promise.all([
    readDay("Frankfurter", RATES_URL, (j) => j?.date),
    readDay("build-info.json", `${LIVE_URL}?check=${Date.now()}`, (j) => j?.fx?.date),
  ])
  if (published <= live) {
    console.log(`daily-rebuild: nothing to do. Latest ECB day ${published}, live site ${live}.`)
    return
  }
  await callHook(hook)
  console.log(`daily-rebuild: build started. Latest ECB day ${published}, live site ${live}.`)
}

const worker = {
  async scheduled(_controller, env) {
    try {
      await run(env)
    } catch (err) {
      // thrown on, so that the run shows as failed; only messages written above get here
      console.error(`daily-rebuild: no build started: ${err.message}.`)
      throw err
    }
  },
}

export default worker
