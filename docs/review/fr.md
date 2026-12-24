# French review packet (task C7-3)

**Status: not reviewed.** No French text on the site is marked
`EDITORIAL_REVIEWED`. The site owner does not read French. Every French text
below needs a review by a native editor before the pages are promoted. The
French is written for France, and should also read naturally in Belgium and
Switzerland.

**How to use this packet**

1. Read the glossary first. Each idea uses one term on every page.
2. Then read **Warnings and notes**. These sentences limit what the figures
   claim, so a wrong word there does the most harm. The Swiss franc sentences
   come first.
3. Then go through the pages. Each table gives the French text, its English
   meaning, and where it appears.

**Reading the tables**
- Placeholders in `{braces}` are filled in when the page is built or in the
  browser.
- The figures come from the data and are shown in French format.
- On the pages, every space before `: ; ? ! %` and `€`, and inside a number
  (`1 234,56`), is a no-break space (see Formats). This packet shows them as
  plain spaces.

**Pages:**

| Page | English equivalent |
|---|---|
| `/fr/` | `/` |
| `/fr/euro-dollar/` | `/eur-vs-usd/` |
| `/fr/euro-franc-suisse/` | `/eur-vs-chf/` |
| `/fr/cours-de-l-or/` | `/gold-vs-eur/` (troy ounce and gram, in euros) |
| `/fr/euro-dollar/par-annee/` | `/eur-vs-usd/by-year/` |
| `/fr/methode/` | `/method/` |

**Source files:**
- `src/lib/format-fr.ts`
- `src/lib/amount-fr.ts`
- `src/lib/pilot-format-fr.ts`
- `src/lib/ui-fr.ts`
- `src/lib/history-table-fr.ts`
- `src/lib/fr-pages.ts`
- `src/lib/by-year-text.ts` (French branch)
- the French cards in `src/lib/og-card.ts`
- `src/components/LocalePageShell.tsx` (`fr` entry)
- `src/components/fr/*`
- `src/app/(fr)/**`

---

## 1. Glossary

| French (as used) | English | Note for the editor |
|---|---|---|
| cours de change | exchange rate | The general term. "taux de change" is not used. Is "cours" right everywhere? |
| cours de référence de la BCE | ECB reference rate | Always this form. |
| BCE (Banque centrale européenne) | ECB (European Central Bank) | Spelled out on first use on each page. |
| cours croisé | cross rate | Method page. |
| cours de marché en temps réel | live market rate | Used only in "ce n'est pas…" sentences. |
| cours d'achat ou de vente | buy or sell rate | A bank's or exchange office's rate. |
| marge (entre l'achat et la vente) | buy/sell margin | Used for banks, exchange offices, jewellers and dealers. |
| écart entre achat et vente | spread | Once, on the method page, in brackets. |
| bureau de change | exchange office | |
| cours au comptant | spot price | Used for gold. "prix spot" is not used. |
| valeur théorique | theoretical value | Of pure gold, derived from the spot price. |
| or pur | pure gold | |
| once troy | troy ounce (31,1035 g) | Plural "onces troy". |
| once avoirdupois | avoirdupois ounce (28,3495 g) | The ounce used for food. |
| gramme, kilogramme (kg) | gram, kilogram | |
| carat / titre | karat / fineness | Used only to say the site gives no karat figures. |
| bijoutier | jeweller | Also "négociant en métaux précieux" (bullion dealer) and "banque". |
| façon | workmanship (labour) | The jeweller's labour in a piece of jewellery. |
| variation | change (as a percentage) | Chart, tables, share cards. |
| hausse · baisse · inchangé | up · down · unchanged | Read out after each percentage. |
| plus bas / plus haut | low / high | |
| clôture (cours de clôture de l'année) | year-end rate | By-year page. |
| moyenne (annuelle) | (yearly) average | |
| jour ouvré / jour de publication | business day / publication day | |
| jour férié | (public) holiday | |
| niveau atteint en cours de séance | intraday level | Used only in "ce ne sont pas…" sentences. |
| rendement d'investissement | investment return | Used only in "ce n'est pas un rendement d'investissement". |
| ne constitue pas un conseil en investissement | not investment advice | Footer. |
| convertisseur | converter | |
| Devises · Or · Méthode | Currencies · Gold · Method | Menu. |
| Accueil | Home | First breadcrumb step. |

### Formats (deliberate choices: please confirm)

**Decimal comma, thousands separated by a space:** `1 234,56`, `1,0801`,
`3 513,7 €`.
- Four-digit numbers are grouped too (`1 234`).
- The space is a no-break space (U+00A0), not the narrow no-break space
  (U+202F) that French typography often prefers. The site's fonts and the
  share-image font have no U+202F glyph: it would be drawn from another font,
  at another width. The build checks every page for a character the fonts
  lack.

**The euro sign after the figure**, joined by a no-break space: `1 €`,
`116,34 €`.
- The dollar and the Swiss franc keep their ISO code after the figure:
  `116,34 USD`, `93,12 CHF`.
- Rate lines: `1 € = 1,0801 USD` and `1 € = 0,9223 CHF`.
- Headings and codes keep the ISO codes (`EUR/USD`, "Montant (EUR)").

**Percent** with a no-break space before the sign: `+0,62 %`, `-14,86 %`.

**Punctuation:** a no-break space before `: ; ? !` and inside `« »`. The
build checks every French page for a plain space in those places.

**Apostrophe:** the typographic `’` throughout (`l’or`, `d’achat`).

**Dates**
- In running text: `5 décembre 2026`
- The first day of a month: `1er août 2026`
- In tables and compact places: `05/12/2026`
- In chart ranges: `décembre 2016`

**Form of address: "vous"** (for example "Saisissez", "Choisissez", "vous
verrez").

**Provider times in UTC:** `06/12/2026 09:35 UTC`.

**Amounts typed in the converters:** `1,5` and `1 000,5` are read as numbers.
So are `1.000,5` and `1'000,5`. `1.5` is refused, with a hint to use the
comma.

**The gold page opens in troy ounces**, as the English page does. The gram is
one tap away, and the page also lists the gram price.

---

## 2. Warnings and notes (read these first)

### The Swiss franc sentences

The pages show only the ECB's reference rate for the Swiss franc. They name
no Swiss institution or rule. They only say that another rate may apply to
official transactions in Switzerland. Each sentence must say "may apply / may
differ", never "is the same" or "is required".

| French | English meaning | Where |
|---|---|---|
| C'est le cours de référence de la BCE. **En Suisse, un autre cours peut s'appliquer aux opérations officielles et différer de celui-ci ; cette page ne l'affiche pas.** | This is the ECB reference rate. **In Switzerland, another rate may apply to official transactions and differ from this one; this page does not show it.** | `/fr/euro-franc-suisse/`. The bold sentence (about Switzerland) is shown under the result, after the warning, never folded; "C'est le cours de référence de la BCE." is the first paragraph of the box "Qu'est-ce que ce cours ?", closed by default. Until task D2-4 the first sentence was the bold one; the words are unchanged (written by Claude, not reviewed: does the Swiss sentence stand on its own?) |
| Franc suisse. L'euro/franc suisse de ce site est le cours de référence que la BCE publie pour le franc suisse. En Suisse, un autre cours peut s'appliquer aux opérations officielles et différer de celui-ci ; le site ne l'affiche pas. | Swiss franc. The site's euro/Swiss franc is the reference rate the ECB publishes for the Swiss franc. In Switzerland, another rate may apply to official transactions and differ from it; the site does not show it. | `/fr/methode/`, anchor `#franc-suisse` |

### Other notes

| French | English meaning | Where |
|---|---|---|
| C'est le cours de change de référence quotidien de la Banque centrale européenne (BCE), obtenu via Frankfurter API. La BCE le publie une fois par jour ouvré, vers 16 h (heure d'Europe centrale). **Ce n'est ni un cours de marché en temps réel ni le cours d'achat ou de vente d'une banque ou d'un bureau de change.** | It is the ECB's daily reference exchange rate, via the Frankfurter API. The ECB publishes it once each business day, around 16:00 CET. **It is not a live market rate, nor a bank's or exchange office's buy or sell rate.** | Both currency pages. The bold sentence is shown under the result, never folded; the rest is in the box "Qu'est-ce que ce cours ?", closed by default (task D2-4) |
| Le cours que vous verrez dans une banque ou un bureau de change sera différent, et c'est normal : ils ajoutent leur propre marge entre l'achat et la vente et mettent leurs cours à jour au fil de la journée. Cette page affiche la valeur de référence publiée une fois par jour. | The rate you will see at a bank or exchange office will differ, and that is normal: they add their own buy/sell margin and update their rates during the day. This page shows the reference value published once a day. | Same box (folded) |
| Cours de référence de la BCE, {date}. Ce n'est ni un cours de marché en temps réel ni le cours d'une banque. | ECB reference rate, {date}. Not a live market rate or a bank's rate. | `/fr/`, under the currency list (when both rates have the same date) |
| Cours de référence de la BCE : euro/dollar {date}, euro/franc suisse {date}. … | The same, when the two dates differ | `/fr/` |
| Ce chiffre est la **valeur théorique** de l'or pur d'après le cours au comptant. Ce n'est pas le prix d'achat ou de vente d'un bijoutier, d'une banque ni d'un négociant en métaux précieux : ils ajoutent leur propre marge et, pour les bijoux, la façon et les taxes éventuelles. | This figure is the **theoretical value** of pure gold from the spot price. It is not a jeweller's, bank's or bullion dealer's buy or sell price: they add their own margin and, for jewellery, workmanship and any taxes. | `/fr/cours-de-l-or/`, right under the converter result |
| Valeur théorique de l'or pur d'après le cours au comptant, convertie en euros au cours de référence de la BCE ; ce n'est pas le prix d'un bijoutier, d'une banque ni d'un négociant en métaux précieux. | Theoretical value of pure gold from the spot price, converted to euros at the ECB reference rate; not a jeweller's, bank's or bullion dealer's price. | `/fr/`, gold section |
| Valeur théorique ; ni prix de bijouterie ni prix bancaire | Theoretical value; neither a jeweller's nor a bank's price | Gold share image |
| Pourquoi pas de prix par carat ? / Nous ne donnons pas de chiffres pour l'or 18, 14 ou 9 carats, ni pour les pièces ou les bijoux. Leur valeur dépend du titre (la proportion d'or pur) et de la façon ; ils n'ont pas une valeur unique et exacte. | Why no prices by karat? / We give no figures for 18, 14 or 9 karat gold, coins or jewellery. Their value depends on the fineness (the share of pure gold) and the workmanship; they have no single exact value. | `/fr/cours-de-l-or/`, anchor `#carats` |
| Cette comparaison porte sur les cours de change de deux dates. Ce n'est pas un rendement d'investissement : elle ne tient compte ni de l'inflation, ni des intérêts, ni d'aucun frais. | This compares the exchange rates of two dates. It is not an investment return: it leaves out inflation, interest and any cost. | Two-dates tool, both currency pages |
| La variation annuelle compare deux cours de référence ; ce n'est pas un rendement d'investissement : elle ne tient compte ni de l'inflation, ni des intérêts, ni des frais. | The yearly change compares two reference rates; it is not an investment return: it leaves out inflation, interest and costs. | `/fr/euro-dollar/par-annee/` |
| Quand le chiffre monte, 1 {EUR} s'échange contre davantage de {USD} : cela avantage qui détient des {EUR}, pas qui est payé en {USD}. | When the figure rises, 1 {EUR} buys more {USD}: this helps whoever holds {EUR}, not whoever is paid in {USD}. | History table, both currency pages |
| CurrencyVersus · Données : BCE (via Frankfurter API) et gold-api.com · À titre d'information uniquement ; ne constitue pas un conseil en investissement | CurrencyVersus · Data: ECB (via Frankfurter API) and gold-api.com · For information only; not investment advice | Footer, every French page |
| Impossible d'obtenir des données récentes ; les valeurs enregistrées sont affichées. | Newer data could not be fetched; saved values are shown. | Any page, when a data check fails |

---

## 3. Shared parts (on several pages)

### Header, trail, footer

| French | English | Where |
|---|---|---|
| Devises · Or · Méthode | Currencies · Gold · Method | Menu. Devises → `/fr/#devises`, Or → `/fr/#or` |
| English · Türkçe · Español · Português | Links to the other versions, each named in its own language | In the language button at the end of the menu (task D2-1), only where an equivalent exists |
| Langue FR | Language FR: the language button, last in the menu; the word shows from 640 px, the code always | Every page with a version in another language (task D2-1; written by Claude, not reviewed) |
| CurrencyVersus, page d’accueil | CurrencyVersus, home page | Screen-reader name of the logo, which leads to `/fr/` (task D2-1; written by Claude, not reviewed) |
| Menu | Menu: the menu button below 430 px; it holds the menu links and the language versions | Every page, on screens narrower than 430 px (task C1-2, threshold from task C1 ek-4; written by Claude, not reviewed) |
| Français | Link to the French version | On the English, Turkish, Spanish and Portuguese pages that have one |
| Menu principal | Main menu | Name of the menu for screen readers |
| Fil d'Ariane | Breadcrumb | Name of the trail for screen readers |
| Accueil › {page} | Home › {page} | Trail. By-year page: Accueil › Euro/dollar › Par année |
| Pages en français | Pages in French | Heading of the list of the other French pages, at the bottom of every page except `/fr/` |
| Euro/dollar · Euro/franc suisse · Cours de l'or · Méthode | Page names in that list and in the trail | |
| D'où viennent les chiffres et comment ils sont calculés | Where the figures come from and how they are calculated | Footer link to `/fr/methode/` |

### Converter (both currency pages)

| French | English | Where |
|---|---|---|
| Convertisseur | Converter | Name of the section for screen readers |
| Montant ({EUR}) | Amount ({EUR}) | Input label |
| Inverser le sens : {USD} → {EUR} | Swap direction | Swap button, for screen readers |
| {1} € = / {1,08 USD} | Result | Result |
| 1 € = 1,0801 USD · 1 USD = 0,92584 € | Rate line, both directions | Under the result |
| Qu'est-ce que ce cours ? | What is this rate? | Box heading (texts in section 2) |
| Cours de référence de la BCE · {18 décembre 2026} | ECB daily reference rate · {date} | One line right under the result, both currency pages: where the figure comes from and its date. Kept short so it fits one line at 390 px with the longest month (task D2-4; written by Claude, not reviewed) |
| Comparer deux dates | Compare two dates | Link under the warning, down to the two-dates tool on the same page, both currency pages (task D2-4; written by Claude, not reviewed) |
| Date du cours : {04/12/2026} | Rate date | End of that box |
| Saisissez un montant positif. | Enter a positive amount. | Input error |
| Utilisez la virgule (,) pour les décimales, par exemple 1,5 | Use the comma for decimals, e.g. 1,5 | Input error when "1.5" is typed |
| Saisissez un nombre, par exemple 100 ou 1,5 | Enter a number, e.g. 100 or 1,5 | Input error |
| Le montant est trop élevé (maximum 1 000 000 000 000 000). | The amount is too large (at most …). | Input error |
| = {1 000 €} | = {€1,000}: the amount as the page read it | Under the amount field (task D1-2; written by Claude, not reviewed) |
| Quel montant vouliez-vous saisir ? · {1 €} · {1 000 €} | Which amount did you mean? and the two choices | When "1,000" or "1.000" is typed (task D1-2; not reviewed) |
| Sur cette page, écrivez-le ainsi : {1 000,5} | On this page, write it like this: … | Input error when a number is written in another format, e.g. Swiss "1'000.50" or "1,234.56" (task D1-2; not reviewed) |
| = {1 000} grammes · = {1} gramme · = {1,5} once troy · = {1 000 €} · Quel montant vouliez-vous saisir ? · {1} gramme · {1 000} grammes | = 1,000 grams …: the weight or value as the page read it, and the same question; singular below 2 as in the converter sentence | Gold page converter `/fr/cours-de-l-or/`, under the field typed in (task D1b-2; written by Claude, not reviewed) |

### Chart (both currency pages)

| French | English | Where |
|---|---|---|
| Évolution du cours {EUR}/{USD} | {EUR}/{USD} rate over time | Chart heading |
| Période du graphique | Chart period | Name of the tab list |
| 1 mois · 3 mois · 6 mois · 1 an · 3 ans · 5 ans · 10 ans | 1 month … 10 years | Tabs |
| Variation · Plus bas · Plus haut | Change · Low · High | Under the chart |
| hausse · baisse · inchangé | up · down · unchanged | Read by screen readers after each percentage |
| Données disponibles seulement depuis le {date} | Data only from {date} | When the period starts before the data |
| La courbe utilise {122} observations quotidiennes / hebdomadaires / mensuelles / {n} observations, une tous les deux (trois) jours ouvrés. Le plus bas et le plus haut sont les extrêmes des cours de référence quotidiens de la période, pas des niveaux atteints en cours de séance. | The line uses {n} daily / weekly / monthly observations / one every two (three) business days. Low and high are the extremes of the period's daily reference rates, not intraday levels. | Under the chart |
| {EUR/USD} est monté de / est descendu de {1,0600} à {1,1600} / est resté à {…} entre {décembre 2016} et {décembre 2026} ; variation de {+9,43 %} | {pair} rose / fell from … to … / stayed at … between … and …; change of … | Chart description for screen readers |
| {EUR/USD} : pas de données pour cette période | No data for this period | Same, without data |
| Graphique jusqu’au {16/12/2026} · Cours actuel : {18/12/2026} | Chart to {date} · Current rate {date} | Under the chart, only when the current rate is newer than the chart's last day and could not be added to it (task D1-1; written by Claude, not reviewed) |

### Two-dates tool (both currency pages)

| French | English | Where |
|---|---|---|
| Le même montant à deux dates | The same amount on two dates | Heading |
| Montant ({EUR}) | Amount | Input |
| Première date · Deuxième date | First date · Second date | Date fields |
| Choisissez une date entre le {4 janvier 1999} et le {5 décembre 2026}. | Pick a date between … and … | Under the date fields |
| Aujourd'hui : le cours de référence de la BCE le plus récent. | Today: the latest ECB reference rate. | Hint for the second date |
| Revenir à aujourd'hui | Back to today | Button |
| Aujourd'hui (BCE {04/12/2026}) | Today (ECB {date}) | Card label |
| Impossible de charger le cours de cette date. Veuillez réessayer. | The rate for this date could not be loaded. Please try again. | Error |
| Le {21 novembre 2026} tombait un samedi ; c'est donc la dernière publication antérieure, celle du {20 novembre 2026}, qui est utilisée. | {date} fell on a Saturday; so the last publication before it, of {date}, is used. | Weekend note (also "dimanche") |
| Le {25 décembre 2026} était un jour sans publication de la BCE (jour férié) ; c'est donc la dernière publication antérieure, celle du {24 décembre 2026}, qui est utilisée. | {date} was a day without an ECB publication (holiday); so … | Holiday note |
| {100 €} valaient {117,89 USD} le {4 janvier 1999} et {116,34 USD} le {4 décembre 2026} (cours de référence de la BCE). | {100 €} were worth … on … and … on … (ECB reference rates). | The comparison sentence |
| Copier la phrase · Copié. · Impossible de copier ; vous pouvez sélectionner la phrase et la copier. | Copy the sentence · Copied. · Could not copy; you can select the sentence and copy it. | Copy button and its messages |
| Partager cette comparaison | Share this comparison | Share button |
| Lien copié. Il ne contient pas de dates : il s'ouvrira avec les dates par défaut de la page, qui changent avec la date du jour. | Link copied. It carries no dates: it opens with the page's default dates, which move with today. | After sharing, when neither date was changed (task D1-3; written by Claude, not reviewed) |
| Lien copié. Les deux dates sont fixées dans le lien. | Link copied. Both dates are fixed in the link. | After sharing, with two fixed dates |
| Impossible de copier ; le lien figure dans la barre d'adresse. | Could not copy; the link is in the address bar. | Share error |
| Ouvert depuis un lien partagé. Le lien ne fixe pas la deuxième date : c'est celle de la page par défaut, le cours de référence de la BCE du jour ; la deuxième valeur peut donc différer de celle qu'a vue la personne qui a envoyé le lien. | Opened from a shared link. The link does not fix the second date: it is the page's default, today's ECB reference rate, so the second value can differ from what the sender saw. | Opened from a link that fixes only the first date (task D1-3; written by Claude, not reviewed) |
| Ouvert depuis un lien partagé. Le lien ne fixe pas la première date : c'est celle de la page par défaut, qui change avec la date du jour ; la première valeur peut donc différer de celle qu'a vue la personne qui a envoyé le lien. | Opened from a shared link. The link does not fix the first date: it is the page's default, which moves with today, so the first value can differ from what the sender saw. | Opened from a link that fixes only the second date (task D1-3; written by Claude, not reviewed) |
| Ouvert depuis un lien partagé sans dates : les deux dates sont celles de la page par défaut et changent avec la date du jour ; les valeurs peuvent donc différer de celles qu'a vues la personne qui a envoyé le lien. | Opened from a shared link without dates: both dates are the page's defaults, which move with today, so the values can differ from what the sender saw. | Opened from a link without dates (task D1-3; written by Claude, not reviewed) |
| Par défaut (change avec la date du jour) | Default (moves with today) | Under a date the opened link did not fix (task D1-3; written by Claude, not reviewed) |
| Inclure le montant | Include the amount | Checkbox next to the share button, off by default: the link carries the amount only when ticked (task D1-5; written by Claude, not reviewed) |
| Les données de cette paire commencent le {13 janvier 2000}. La date antérieure du lien n'a pas été utilisée. | This pair's data starts on {date}. The link's earlier date was not used. | Opened from a link with a date before the pair's first ECB rate (task D1-4; written by Claude, not reviewed) |
| Les données de la livre turque couvrent la période qui suit le changement de monnaie du 1er janvier 2005. | Turkish lira data covers the period after the currency change of 1 January 2005. | Only on TRY pairs (none in this language yet): under a first date before 2005, and in the shared-link note (task D1-4; written by Claude, not reviewed) |
| Ouvert depuis un lien partagé : les deux dates sont fixées ; les deux valeurs sont les cours de référence de la BCE de ces jours-là et ne changent pas. | Opened from a shared link: both dates fixed; both values are those days' ECB reference rates and do not change. | Same, with two fixed dates |
| Les parties non valides du lien ont été ignorées ({montant, période, première date, deuxième date}). | The invalid parts of the link were ignored ({…}). | Added when needed |
| Les réglages de ce lien n'étaient pas valides ; la page s'est ouverte avec les réglages par défaut. | This link's settings were not valid; the page opened with its default settings. | Shared link entirely invalid |

### History table (both currency pages)

| French | English | Where |
|---|---|---|
| {EUR}/{USD} : comparaison avec des dates antérieures | {pair}: comparison with earlier dates | Heading |
| Période · À l'époque · Jour retenu · Variation | Period · Then · Used day · Change | Columns |
| Aujourd'hui : 1 € = 1,0801 USD (cours de référence de la BCE, {04/12/2026}) | Now: … (ECB reference rate, {date}) | Above the table |
| demandé : {jj/mm/aaaa} | requested: {date} | Under the used day, when another date was asked for |
| données disponibles seulement depuis le {jj/mm/aaaa} | data only from {date} | Row without full data |
| « À l'époque » est le cours de référence quotidien de la BCE publié le jour où la période commence ou le dernier jour ouvré précédent (ce n'est pas un niveau atteint en cours de séance). « demandé » indique la date choisie quand elle tombait un week-end ou un jour férié, sans cours publié. | "Then" is the ECB daily reference rate published on the day the period starts, or on the last business day before it (not an intraday level). "requested" shows the date asked for when it fell on a weekend or holiday and had no rate. | Footnote |

---

## 4. Page by page

### `/fr/` (home)

| French | English | Where |
|---|---|---|
| Euro, dollar, franc suisse et cours de l'or \| CurrencyVersus | Euro, dollar, Swiss franc and gold price | `<title>` |
| L'euro en dollars et en francs suisses au cours de référence de la Banque centrale européenne, et le cours de l'or au comptant en euros, par once troy et par gramme. Ce ne sont ni des cours de marché en temps réel, ni des cours bancaires, ni des prix de bijouterie. | The euro in dollars and Swiss francs at the ECB reference rate, and the spot gold price in euros, per troy ounce and per gram. Not live market rates, bank rates or jewellers' prices. | Meta description |
| Euro, dollar, franc suisse et or | Euro, dollar, Swiss franc and gold | H1 |
| L'euro en dollars américains et en francs suisses au cours de référence quotidien de la Banque centrale européenne ; l'or au cours au comptant, converti en euros. | The euro in US dollars and Swiss francs at the ECB's daily reference rate; gold at the spot price, converted to euros. | Intro |
| Devises · Or | Currencies · Gold | Section headings (menu targets) |
| Euro/dollar 1 € = {1,0801 USD} · Euro/franc suisse 1 € = {0,9223 CHF} | Cards with the current values | Currencies section |
| Cours de l'or 1 once troy d'or = {3 513,7 €} | Gold card | Gold section |
| Heure du cours (indiquée par le fournisseur) : {06/12/2026 09:35 UTC} · Source : gold-api.com | Price time (given by the provider) · Source | Gold section |
| Par année · Le cours euro/dollar par année : clôture, moyenne, plus bas et plus haut | By year · The euro/dollar rate by year: close, average, low and high | Link to the by-year page |
| Méthode : d'où viennent les chiffres et comment ils sont calculés | Method: where the figures come from and how they are calculated | Link |

### `/fr/euro-dollar/`

| French | English | Where |
|---|---|---|
| Cours euro dollar : cours de référence de la BCE \| CurrencyVersus | Euro dollar rate: ECB reference rate | `<title>` |
| Combien de dollars américains vaut 1 euro selon le cours de référence quotidien de la Banque centrale européenne (BCE) ; graphique de 1 mois à 10 ans et comparaison entre deux dates. Ce n'est ni un cours de marché en temps réel ni le cours d'une banque. | How many US dollars 1 euro is worth at the ECB daily reference rate; chart from 1 month to 10 years and comparison between two dates. Not a live market rate or a bank's rate. | Meta description |
| Euro / dollar : cours de référence | Euro / dollar: reference rate | H1 |
| Combien de dollars américains vaut 1 euro, selon le cours de référence quotidien de la Banque centrale européenne. | How many US dollars 1 euro is worth, at the ECB's daily reference rate. | Intro |
| Le cours euro/dollar par année : clôture de chaque année, moyenne, plus bas et plus haut | The euro/dollar rate by year: each year's close, average, low and high | Link to the by-year page |

The converter, chart, two-dates tool and history table: section 3.

### `/fr/euro-franc-suisse/`

| French | English | Where |
|---|---|---|
| Cours euro franc suisse : cours de référence de la BCE \| CurrencyVersus | Euro Swiss franc rate: ECB reference rate | `<title>` |
| Combien de francs suisses vaut 1 euro selon le cours de référence quotidien de la Banque centrale européenne (BCE) ; graphique de 1 mois à 10 ans et comparaison entre deux dates. Ce n'est ni un cours de marché en temps réel ni le cours d'une banque. | How many Swiss francs 1 euro is worth at the ECB daily reference rate; … Not a live market rate or a bank's rate. | Meta description |
| Euro / franc suisse : cours de référence | Euro / Swiss franc: reference rate | H1 |
| Combien de francs suisses vaut 1 euro, selon le cours de référence quotidien de la Banque centrale européenne. | How many Swiss francs 1 euro is worth, at the ECB's daily reference rate. | Intro |
| The Swiss franc sentence | | Section 2 |

### `/fr/cours-de-l-or/`

| French | English | Where |
|---|---|---|
| Cours de l'or aujourd'hui en euros : once troy et gramme \| CurrencyVersus | Gold price today in euros: troy ounce and gram | `<title>` |
| Cours de l'or au comptant en euros par once troy et par gramme : cours de gold-api.com en dollars, converti au cours de référence de la BCE. Valeur théorique de l'or pur : ce n'est pas le prix d'un bijoutier, d'une banque ni d'un négociant en métaux précieux. | Spot gold price in euros per troy ounce and per gram: gold-api.com's dollar price, converted at the ECB reference rate. Theoretical value of pure gold: not a jeweller's, bank's or bullion dealer's price. | Meta description |
| Cours de l'or en euros : once troy et gramme | Gold price in euros: troy ounce and gram | H1 |
| Le cours de l'or au comptant converti en euros (€). 1 once troy = 31,1035 grammes. La conversion des dollars en euros utilise le cours de référence de la BCE. | The spot gold price converted to euros (€). 1 troy ounce = 31.1035 grams. The dollar-to-euro conversion uses the ECB reference rate. | Intro |
| Valeur de l'or selon le poids (€) | Value of gold by weight (€) | Converter heading |
| Unité · once troy · gramme · kg · once (28,35 g) | Unit · troy ounce · gram · kg · ounce (28.35 g) | Unit choice |
| Poids ({once troy}) · Valeur ({€}) | Weight · Value | Input and output labels |
| {1} once troy d'or = {3 513,7 €} · {2} grammes d'or = … · {1,5} gramme d'or = … · kilogramme(s) · once(s) avoirdupois | The converter sentence; singular below 2 | Converter result |
| L'once troy (31,1035 g) est l'unité de référence des métaux précieux ; ce n'est pas l'once de 28,35 g utilisée pour les denrées alimentaires. | The troy ounce is the reference unit for precious metals; not the 28.35 g food ounce. | Converter note |
| Vous avez choisi l'once avoirdupois (28,3495 g), celle des denrées alimentaires. | You chose the avoirdupois ounce, the food ounce. | When that unit is chosen |
| Chargement du cours… · Le cours n'est pas disponible pour le moment. | Loading the price… · The price is not available right now. | Status |
| The theoretical-value note | | Section 2 |
| 1 once troy d'or = {…} · 1 gramme d'or = {…} | Per-unit list | Under the converter |
| Heure du cours (indiquée par le fournisseur) : {…} · Source : gold-api.com | Price time (given by the provider) · Source | Under the list |
| Conversion du dollar en euro : cours de référence de la BCE, {04/12/2026} | Dollar-to-euro conversion: ECB reference rate of {date} | Same |
| The karat paragraph | | Section 2 |

### `/fr/euro-dollar/par-annee/`

| French | English | Where |
|---|---|---|
| Cours euro/dollar par année ({1999–2026}) : clôture, moyenne, plus bas et plus haut \| CurrencyVersus | Euro/dollar rate by year: close, average, low and high | `<title>` |
| Le cours euro/dollar de chaque année depuis {1999}, d'après les cours de référence quotidiens de la Banque centrale européenne : cours de clôture, moyenne annuelle, plus bas et plus haut avec leurs dates, et variation par rapport à la clôture de l'année précédente. Également en fichier CSV. | The euro/dollar rate for each year since {1999}, from the ECB's daily reference rates: year-end rate, yearly average, low and high with their dates, and the change from the previous year-end. Also as a CSV file. | Meta description |
| Euro/dollar par année | Euro/dollar by year | H1 |
| Cours de clôture de chaque année, moyenne annuelle, plus bas et plus haut du cours euro/dollar depuis {1999}, d'après les cours de référence quotidiens de la Banque centrale européenne (BCE). L'année en cours va jusqu'au dernier jour de publication. | Each year's close, yearly average, low and high of the euro/dollar rate since {1999}, from the ECB's daily reference rates. The current year runs to the latest publication day. | Intro |
| Cours de fin d'année ({1999–2026}) | Year-end rates | Chart heading |
| Cours euro/dollar de fin d'année, {1999}–{2026} : de {1,0046} à {1,0801} | Year-end rates, … from … to … | Chart description for screen readers |
| Chaque point est le cours du dernier jour de publication de la BCE de l'année ; le dernier point est le cours le plus récent, celui du {04/12/2026}. | Each point is the rate on the ECB's last publication day of the year; the last point is the latest rate, of {date}. | Under the chart |
| Année par année | Year by year | Table heading |
| Les chiffres donnent 1 EUR en USD (cours de référence de la BCE). La variation se calcule par rapport à la clôture de l'année précédente. | Figures are 1 EUR in USD (ECB reference rate). The change is from the previous year-end. | Above the table |
| Année · Clôture · Moyenne · Plus bas · Plus haut · Variation | Year · Year-end · Average · Low · High · Change | Columns |
| {2026} (jusqu'au {04/12/2026}) · {1999} (depuis le {04/01/1999}) | 2026 (to {date}) · 1999 (from {date}) | Year labels of a partial year |
| Télécharger le tableau au format CSV (point comme séparateur décimal, dates AAAA-MM-JJ) | Download the table as CSV (decimal point, dates YYYY-MM-DD) | Link |
| Mode de calcul : à partir des cours de référence quotidiens de l'euro que la BCE publie les jours ouvrés ; ce ne sont pas des niveaux de marché en cours de séance. Le cours euro/dollar d'un jour est le rapport entre les cours des deux monnaies contre l'euro. Le cours de clôture est celui du dernier jour de publication de l'année (le dernier avant le 31 décembre si ce jour tombe un week-end ou un jour férié). La moyenne est la moyenne arithmétique des cours quotidiens de l'année. Le plus bas et le plus haut sont le cours quotidien le plus bas et le plus haut de l'année. Les week-ends et les jours fériés de la BCE, il n'y a pas de publication, et ces jours ne sont pas comptés. Les chiffres ne sont arrondis qu'à l'affichage, sans plus de chiffres significatifs que la BCE n'en a publié cette année-là. | How the figures are calculated (same content as the English page) | Under the table, with a link "Méthode" |
| The yearly-change warning | | Section 2 |
| Source : Banque centrale européenne (via Frankfurter API) · Dernier cours : {04/12/2026} | Source · Latest rate | Under the table |
| Le cours euro/dollar aujourd'hui : convertisseur, graphique et comparaison avec des dates antérieures | The euro/dollar rate today: converter, chart and comparison with earlier dates | Link back to `/fr/euro-dollar/` |

### `/fr/methode/`

| French | English | Where |
|---|---|---|
| Méthode : d'où viennent les cours et les prix \| CurrencyVersus | Method: where the rates and prices come from | `<title>` |
| D'où viennent et comment sont calculés les cours de change (cours de référence de la BCE, cours croisés) et les cours de l'or (cours au comptant, once troy) de CurrencyVersus ; pourquoi le cours de la banque et le prix du bijoutier diffèrent ; comment signaler une erreur. | Where CurrencyVersus's exchange rates and gold prices come from and how they are calculated; why a bank's rate and a jeweller's price differ; how to report an error. | Meta description |
| D'où viennent les cours et les prix ? | Where do the rates and prices come from? | H1 |
| Ce que représente chaque chiffre de CurrencyVersus, d'où il vient et comment il est calculé. | What each figure means, where it comes from and how it is calculated. | Intro |
| **Cours de change** (`#cours`): Les cours sont les cours de référence de l'euro de la Banque centrale européenne (BCE), obtenus via Frankfurter API. La BCE les publie une fois par jour ouvré, vers 16 h (heure d'Europe centrale). Les week-ends et les jours fériés de la BCE, ils ne changent pas ; la page affiche alors le dernier cours publié, avec sa date. | Exchange rates: the ECB's euro reference rates via the Frankfurter API, published once per business day around 16:00 CET; unchanged on weekends and ECB holidays, when the page shows the last published rate with its date. | Section |
| Ce sont des cours de référence, pas des cours de marché en temps réel : ils ne bougent pas au cours de la journée, et une banque ou un émetteur de cartes qui opère au même moment peut indiquer un autre chiffre. | Reference rates, not live market rates: they do not move during the day, and a bank or card issuer dealing at the same time may show another figure. | Same section |
| **Cours croisé.** La BCE publie chaque monnaie uniquement contre l'euro. Pour une autre paire, comme le dollar/franc suisse, le site divise les deux cours contre l'euro du même jour (francs suisses par euro ÷ dollars par euro). Les deux sens d'une paire viennent des deux mêmes chiffres publiés, si bien que le dollar/franc suisse et le franc suisse/dollar sont exactement inverses. Les résultats ne sont arrondis qu'à l'affichage, sans plus de chiffres significatifs que les cours de la BCE dont ils viennent. | Cross rate: the ECB publishes each currency only against the euro; for another pair the site divides the two euro rates of the same day; both directions come from the same two figures and are exact inverses; rounded only for display. | Same section |
| **Valeur médiane.** Les chiffres se situent entre le prix d'achat et le prix de vente. Ils n'incluent ni la marge de la banque ni les frais de virement ou de carte ; le cours qu'on vous proposera sera différent. | Mid value: between buy and sell; no bank margin, transfer or card fees; the rate you are offered will differ. | Same section |
| The Swiss franc paragraph (`#franc-suisse`) | | Section 2 |
| **L'or et les autres métaux précieux** (`#or`): Les cours des métaux précieux sont des cours au comptant de gold-api.com, en dollars américains par once troy. Le fournisseur utilise les codes XAU (or), XAG (argent), XPT (platine) et XPD (palladium) ; la norme ISO 4217 définit ces codes comme une once troy du métal. Chaque page affiche l'heure de mise à jour indiquée par le fournisseur ; il peut s'agir du moment où le fournisseur a vérifié le cours pour la dernière fois, et non de celui de la dernière transaction. | Gold and other precious metals: spot prices from gold-api.com in US dollars per troy ounce; the XAU/XAG/XPT/XPD codes, which ISO 4217 defines as one troy ounce; the provider's update time may be when it last checked, not the last trade. | Section |
| **En euros.** Le cours en euros est le cours en dollars converti au cours de référence de la BCE du dollar en euro, dont la date est indiquée sur la page. | In euros: the dollar price converted at the ECB's dollar-to-euro reference rate, dated on the page. | Same section |
| **Unités.** Les métaux précieux sont cotés à l'once troy (31,1034768 g). L'once utilisée pour les denrées alimentaires est l'once avoirdupois (28,349523125 g), plus légère. Les convertisseurs des pages de métaux fonctionnent aussi en grammes et en kilogrammes ; les deux onces sont des définitions exactes. | Units: troy ounce (31.1034768 g); the lighter avoirdupois food ounce (28.349523125 g); the converters also work in grams and kilograms; both ounces are exact definitions. | Same section |
| **Valeur au comptant, pas prix en magasin.** Les chiffres sont la valeur théorique du métal pur d'après le cours au comptant. Le site ne calcule pas de valeurs par carat (titre). | Spot value, not a shop price: theoretical value of the pure metal; no karat (fineness) values. | Same section |
| Le site n'a pas d'historique des cours des métaux ; les pages de métaux n'affichent que le cours actuel. | No metal price history; the metal pages show only the current price. | Same section |
| **Données historiques** (`#historique`): Les cours historiques sont les mêmes cours de référence quotidiens de la BCE. L'outil à deux dates des pages avec graphique accepte toute date depuis le 4 janvier 1999, premier cours de référence de la BCE. | Historical data: the same ECB daily reference rates; the two-dates tool accepts any date from 4 January 1999, the first ECB reference rate. | Section |
| Si la date demandée tombe un week-end ou un jour férié, c'est le cours du dernier jour ouvré précédent qui est utilisé, et ce jour s'affiche à côté de la date demandée. | Weekend or holiday: the previous business day's rate is used and shown next to the date asked for. | Same section |
| Sur les pages avec graphique, la courbe est tracée à partir d'un échantillon des cours quotidiens : · 1 mois : tous les jours ouvrés · 3 mois : un jour ouvré sur deux · 6 mois : un jour ouvré sur trois · 1 an : un cours par semaine · 3 ans, 5 ans, 10 ans : un cours par mois | Chart sampling per period (from the site's code) | Same section (list) |
| Le plus bas et le plus haut sont le cours de référence quotidien le plus bas et le plus haut de la période. Ils peuvent tomber un jour que la courbe échantillonnée ne trace pas, et donc se situer un peu en dehors de la courbe. Ce ne sont pas des niveaux atteints en cours de séance. | Low and high are the period's lowest and highest daily rates; they may fall on a day the sampled line skips and sit slightly outside it; not intraday levels. | Same section |
| La variation en pourcentage compare deux cours de référence. Ce n'est pas un rendement d'investissement : elle ne tient compte ni de l'inflation, ni des intérêts, ni d'aucun frais. | The percentage change compares two reference rates; not an investment return. | Same section |
| `#par-annee`: Les pages par année donnent, pour chaque année depuis le premier cours de la BCE d'une paire, le cours de clôture (celui du dernier jour de publication de l'année), la moyenne annuelle (la moyenne arithmétique des cours quotidiens de l'année ; le cours de chaque jour est le rapport entre les cours des deux monnaies contre l'euro) et le cours quotidien le plus bas et le plus haut de l'année, avec leurs dates. La variation annuelle compare le cours de clôture à celui de la clôture de l'année précédente. L'année en cours va du 1er janvier au dernier jour de publication et est signalée comme telle. Les chiffres ne sont arrondis qu'à l'affichage, sans plus de chiffres significatifs que la BCE n'en a publié cette année-là ; les mêmes chiffres peuvent être téléchargés dans un fichier CSV. | The by-year pages: year-end, yearly average, daily low and high with dates; change from the previous year-end; the current year marked; rounded only for display; also as CSV. | Same section (the by-year pages link here) |
| **Pourquoi le cours de la banque et le prix de l'or chez le bijoutier diffèrent-ils ?** (`#differences`) | Why do the bank's rate and the jeweller's gold price differ? | Section heading |
| **Banques et bureaux de change.** Une banque ou un bureau de change achète une devise à un prix et la revend à un autre, plus élevé ; la différence (l'écart entre achat et vente) est sa rémunération. Ils mettent leurs cours à jour au fil de la journée selon le marché, alors que le cours de référence de la BCE est fixé une fois par jour. Les virements et les paiements par carte peuvent s'accompagner de frais. C'est pourquoi les cours d'achat et de vente de votre banque diffèrent de la valeur de référence de ce site. | Banks and exchange offices buy at one price and sell at a higher one; the difference (the spread) is their pay; they update during the day, the ECB rate once a day; transfers and card payments may carry fees. | Same section |
| **Bijoutiers, banques et négociants en métaux précieux.** Le cours au comptant est la valeur de l'or pur sur le marché de gros. Les bijoutiers, les banques et les négociants ajoutent leur propre marge entre l'achat et la vente. Pour les bijoux s'ajoute la façon ; la plupart ne sont pas en or pur mais en alliage, et contiennent donc moins d'or pur que leur poids. Le cas échéant, des taxes s'y ajoutent aussi. | Jewellers, banks and dealers: spot is the wholesale value of pure gold; they add their margin; jewellery adds workmanship; most jewellery is an alloy with less pure gold than its weight; taxes where they apply. | Same section |
| Ces écarts sont normaux. Ce site affiche des valeurs de référence ; il n'affiche pas le prix d'une banque ni d'un bijoutier. | These differences are normal. The site shows reference values, not a bank's or jeweller's price. | Same section |
| **Signaler une erreur** (`#erreurs`): Si un chiffre vous semble faux, ouvrez une issue sur github.com/mangdasire1/currencyversus/issues. Il est utile d'indiquer l'adresse de la page, le chiffre que vous avez vu, ce que vous attendiez et d'où vient ce chiffre, ainsi que la date et l'heure de votre consultation (avec le fuseau horaire). | Report an error: open an issue on GitHub; give the page address, the figure seen, what you expected and where that figure comes from, and the date and time (with time zone). | Section |
| Toutes les paires de devises se trouvent sur la page des devises en anglais, et toutes les pages de métaux sur la page des métaux en anglais. | All currency pairs are on the English currencies page, and all metal pages on the English metals page. | Same section (links to `/currencies/`, `/metals/`) |

---

## 5. Share images (1200×630, one per page)

The share images use the image font (Geist). It has the no-break space
(U+00A0) but not the narrow one (U+202F). So the images use U+00A0, like the
pages (`src/lib/tr-share.test.ts` checks it).

| French | English | Image |
|---|---|---|
| Cours de change · Euro / dollar · EUR / USD · 1 € = {1,0801 USD} | Exchange rate · title · codes · figure | `/fr/euro-dollar/share.png` |
| Cours de change · Euro / franc suisse · EUR / CHF · 1 € = {0,9223 CHF} | Same | `/fr/euro-franc-suisse/share.png` |
| Variation EUR/USD sur 10 ans : {+0,62 %} | Change of {pair} over 10 years | Both currency images |
| {décembre 2016} – {décembre 2026} | Range of the 10-year line | Both currency images |
| Cours de référence de la BCE, {04/12/2026} | ECB reference rate, {date} | Both currency images |
| Source : Banque centrale européenne (via Frankfurter API) | Source | Currency and by-year images |
| Cours de l'or (€) · Cours de l'or · XAU / EUR · 1 once troy d'or = {3 513,7 €} | Gold price (€) · title · codes · figure | `/fr/cours-de-l-or/share.png` |
| Heure du cours {06/12/2026 09:35 UTC} (fournisseur) · Cours au comptant | Price time (provider) · Spot price (when there is no time) | Gold image |
| Converti au cours de référence de la BCE du {04/12/2026} | Converted at the ECB reference rate of {date} | Gold image |
| Valeur théorique ; ni prix de bijouterie ni prix bancaire | Theoretical value; neither a jeweller's nor a bank's price | Gold image |
| Sources : gold-api.com, Banque centrale européenne | Sources | Gold image |
| Français · Euro, dollar, franc suisse et or · Euro/dollar · Euro/franc suisse · Cours de l'or · Ni cours bancaires ni prix de bijouterie · Sources : Banque centrale européenne, gold-api.com | Home image: label, title, list, note, sources | `/fr/share.png` |
| Méthode · D'où viennent les cours et les prix ? · Cours de référence de la BCE · cours au comptant de gold-api.com · Cours croisés, once troy, données historiques, signaler une erreur · Pourquoi le cours de la banque et le prix du bijoutier diffèrent-ils ? | Method image | `/fr/methode/share.png` |
| Cours de change par année · Euro/dollar par année · EUR / USD · 1999 – 2026 · Cours de référence de la BCE en fin d'année ; dernier cours {04/12/2026} | By-year image | `/fr/euro-dollar/par-annee/share.png` |

Alt texts of the images (`og:image:alt`):
- Currency images: "{Titre} ({paire}) : {chiffre}, {variation} sur 10 ans,
  cours de référence de la BCE du {date}. CurrencyVersus"
- Gold image: "Cours de l'or : {chiffre}, heure du fournisseur {heure}. Valeur
  théorique d'après le cours au comptant ; ce n'est pas le prix d'un
  bijoutier, d'une banque ni d'un négociant en métaux précieux. CurrencyVersus"
- Home image: "Euro/dollar, euro/franc suisse et cours de l'or : pages en
  français avec les cours de référence et les cours au comptant.
  CurrencyVersus"
- Method image: "Méthode : d'où viennent et comment sont calculés les cours de
  change et les cours de l'or de CurrencyVersus. CurrencyVersus"
- By-year image: "Euro/dollar par année (EUR/USD) : cours de référence de la
  BCE en fin d'année, 1999–2026, dernier cours {date}. CurrencyVersus"

---

## 6. Questions for the editor

1. **The Swiss franc sentences** (section 2). Do they say clearly that another
   rate *may* apply to official transactions in Switzerland, without
   suggesting which rate, or that one is required?
2. **No-break space (U+00A0) instead of the narrow one (U+202F)** in numbers
   and before `: ; ? ! %`. The fonts have no U+202F. Is the wider space
   acceptable?
3. **The euro sign after the figure, and ISO codes for the dollar and the
   franc** (`1 € = 1,0801 USD`, `116,34 USD`). Would "$" or "dollars" read
   better than "USD" in running text?
4. **"cours" throughout**, never "taux" (as in "cours de change", "cours de
   référence"). Is that right for the ECB rate, which the ECB itself calls
   "taux de change de référence"?
5. **"vous"** throughout, with imperatives like "Saisissez", "Choisissez".
6. **The gold page opens in troy ounces**, as the English page does. Would
   French readers expect the gram first?
7. **"Fil d'Ariane"** as the screen-reader name of the breadcrumb.
8. **"négociant en métaux précieux"** for "bullion dealer", and **"façon"**
   for the jeweller's labour.
9. **"1er"** for the first day of a month in running text (`1er août 2026`);
   other days without a suffix.
10. **"cours au comptant"** for "spot price": natural, or is "prix spot" more
    common?

## Added on 2026-12-24 (task E1): footer links — not reviewed

Two links in every French page's footer, to the English About and Privacy pages
(no French version of those pages yet): “À propos (en anglais)”, “Confidentialité (en anglais)”; the list's name for screen readers: “À propos de ce site”.
