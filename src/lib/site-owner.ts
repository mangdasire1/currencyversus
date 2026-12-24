// Who runs the site and how to reach them (task E1, Görev 3): the only place
// either is written. Pure; read by the About, Privacy and Method pages and by
// security-txt.ts.

// The site owner's name, for the About pages. null: they say nothing about it
// and read as complete. Only the site owner fills it in; never take it from
// the commit history or anywhere else.
export const SITE_OWNER_NAME: string | null = null

export const CONTACT_EMAIL = "contact@currencyversus.com"

export const REPO_URL = "https://github.com/mangdasire1/currencyversus"
export const ISSUES_URL = `${REPO_URL}/issues`
// GitHub's private report form (Private vulnerability reporting is on): only the owner sees it
export const ADVISORY_URL = `${REPO_URL}/security/advisories/new`
