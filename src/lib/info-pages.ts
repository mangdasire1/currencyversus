// About and Privacy (task E1, Görev 3): in English and Turkish, in every page's
// footer, not in the menu. Pure.
//
// Apart from TR_PAGES on purpose: that list is printed on every Turkish page
// ("Türkçe sayfalar"), whose content these two pages must not change.
export const INFO_PAGES = [
  { en: "/about/", tr: "/tr/hakkinda/", crumb: "Hakkında" },
  { en: "/privacy/", tr: "/tr/gizlilik/", crumb: "Gizlilik" },
] as const
