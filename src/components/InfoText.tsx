import { PV, SANS } from "@/components/pilot/palette"
import { CONTACT_EMAIL } from "@/lib/site-owner"

// Building blocks of the About and Privacy pages (task E1, Görev 3). Server side.

export function InfoSection({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="text-xl font-semibold" style={{ ...SANS, color: PV.text }}>
        {title}
      </h2>
      <div className="flex flex-col gap-3 text-[15px] leading-relaxed" style={{ color: PV.dim }}>
        {children}
      </div>
    </section>
  )
}

export function InfoList({ children }: { children: React.ReactNode }) {
  return <ul className="flex flex-col gap-2 pl-5 list-disc">{children}</ul>
}

export function OutLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="underline underline-offset-4 [overflow-wrap:anywhere]" style={{ color: PV.accentText }}>
      {children}
    </a>
  )
}

// The contact address as a mailto link. Cloudflare's Email Address Obfuscation
// rewrites addresses it finds in a page ("[email protected]" without script);
// its documented <!--email_off--> comments keep this one as it is, and React
// can write a comment only as raw HTML. The address is our own constant.
export function ContactEmail() {
  const html = `<!--email_off--><a href="mailto:${CONTACT_EMAIL}" class="underline underline-offset-4 [overflow-wrap:anywhere]" style="color:${PV.accentText}">${CONTACT_EMAIL}</a><!--/email_off-->`
  return <span dangerouslySetInnerHTML={{ __html: html }} />
}
