# Spanish review packet (task C7-1)

**Status: not reviewed.** No Spanish text on the site is marked `EDITORIAL_REVIEWED`.
The site owner does not read Spanish. Every Spanish text below needs a native
editor's review before the pages are promoted.

**How to use this packet**

1. Read the glossary first. One term is used for each idea on every page.
2. Then read **Warnings and notes**. These sentences limit what the figures
   claim, so a wrong word there matters most.
3. Then go through the pages. Each table gives the Spanish text, its English
   meaning, and where it appears.

Placeholders in `{braces}` are filled in when the page is built or in the
browser. The figures come from the data and are shown in Spanish format.

**Pages:**

| Page | English equivalent |
|---|---|
| `/es/` | `/` |
| `/es/euro-dolar/` | `/eur-vs-usd/` |
| `/es/dolar-peso-mexicano/` | `/usd-vs-mxn/` |
| `/es/precio-del-oro/` | `/gold-vs-usd/` |
| `/es/euro-dolar/por-ano/` | `/eur-vs-usd/by-year/` |
| `/es/metodo/` | `/method/` |

**Source files:**
- `src/lib/format-es.ts`
- `src/lib/amount-es.ts`
- `src/lib/pilot-format-es.ts`
- `src/lib/ui-es.ts`
- `src/lib/history-table-es.ts`
- `src/lib/es-pages.ts`
- `src/lib/by-year-text.ts` (Spanish branch)
- the Spanish cards in `src/lib/og-card.ts`
- `src/components/LocalePageShell.tsx` (`es` entry)
- `src/components/es/*`
- `src/app/(es)/**`

---

## 1. Glossary

| Spanish (as used) | English | Note for the editor |
|---|---|---|
| tipo de cambio | exchange rate | Chosen over "tasa de cambio". It is the usual term in Spain and Mexico (Banxico says "tipo de cambio"). Some other Latin American countries say "tasa". |
| tipo de cambio de referencia / tipo de referencia del BCE | (ECB) reference rate | "el tipo" alone is used once the context is clear. |
| BCE (Banco Central Europeo) | ECB (European Central Bank) | Spelled out on first use on each page. |
| tipo cruzado | cross rate | Method page. |
| tipo de mercado en tiempo real | live market rate | Used in "no es…". |
| tipo de compra o venta | buy or sell rate | Bank or exchange-office rate. |
| margen (de compra y venta) | spread / margin | For banks, exchange offices, jewellers and dealers. |
| casa de cambio | exchange office | |
| precio al contado | spot price | "spot" is not used. |
| valor teórico | theoretical value | Of pure gold, derived from the spot price. |
| oro puro | pure gold | |
| onza troy | troy ounce (31,1035 g) | Plural "onzas troy". |
| onza avoirdupois | avoirdupois ounce (28,3495 g) | The food ounce. |
| gramo, kilogramo (kg) | gram, kilogram | |
| quilates / ley | karats / fineness | Only to say the site gives no karat figures. |
| joyería | jeweller | Also "comerciante de metales" (bullion dealer) and "banco". |
| tipo FIX del Banco de México | Banco de México's FIX rate | Only in "no es…" sentences. The FIX itself is never shown. |
| variación | change (percentage) | Chart, tables, share cards. |
| mínimo / máximo | low / high | |
| cierre (tipo de cierre de año) | year-end rate | By-year page. |
| media (anual) | (yearly) average | By-year page. |
| día hábil / día de publicación | business day / publication day | |
| festivo | (public) holiday | |
| nivel intradía | intraday level | Used in "no son…". |
| rentabilidad de inversión | investment return | Used in "no es una rentabilidad de inversión". |
| no es asesoramiento de inversión | not investment advice | Footer. |
| conversor | converter | |
| Divisas · Oro · Método | Currencies · Gold · Method | Menu. |
| Inicio | Home | First breadcrumb step. |

### Formats (deliberate choices: please confirm)

**Decimal comma on every Spanish page but one**, thousands with ".": `1.234,56`, `18,235`.
- **Changed in task D1-2 (19 Dec 2026):** the Mexico page `/es/dolar-peso-mexicano/` now writes Mexico's format, `1,234.56` and `18.235`, in what it shows (rate, chart, table, sentences, share image) and in what it reads from the amount fields. The number format belongs to the page, not to the language. Reason: the Astra review (18 Dec 2026) found that "1,000" typed there was read as one dollar.
- **Changed in task D2-5 (19 Dec 2026):** the format belongs to the pair, not to the page. The dollar/peso figure is in Mexico's format wherever it appears: its page, its share image, and the card on `/es/`, which said `1 USD = 19,989 MXN` (read in Mexico as nineteen thousand) and now says `1 USD = 19.989 MXN`. So `/es/` shows two formats side by side: `1 EUR = 1,0704 USD` and `1 USD = 19.989 MXN` (question 7 below).
- Every other Spanish figure keeps `1.234,56`. The words of the Mexico page do not change.
- Four-digit numbers are also grouped (`4.215,3`; on the Mexico page `4,215.3`). The RAE prefers no
  separator for four digits; tell us if that matters here.
- On every page, an amount like `1,000` or `1.000` (one separator, then three digits) is read the page's way and the page asks which amount was meant (texts in section 3, Converter).

**Percent** after the number with a no-break space: `+60,07 %`, `-5,10 %`.

**Dates**
- In running text: `5 de diciembre de 2026`
- In tables and compact places: `05/12/2026`
- In chart ranges: `diciembre de 2016`

**Currencies by ISO code after the number:** `18,23 MXN`, `1,16 USD`, `3,50 EUR`.
- "$" is not used, because it means pesos in Mexico and dollars elsewhere.
- "€" is not used either, to keep one rule.

**Form of address: "usted"** (for example "Introduzca", "Elija", "verá"),
used for every country.

**Provider times in UTC:** `05/12/2026 13:59 UTC`.

---

## 2. Warnings and notes (read these first)

| Spanish | English meaning | Where |
|---|---|---|
| Es el tipo de cambio de referencia diario del Banco Central Europeo (BCE), obtenido a través de Frankfurter API. El BCE lo publica una vez cada día hábil, hacia las 16:00 CET. **No es un tipo de mercado en tiempo real ni el tipo de compra o venta de un banco o una casa de cambio.** | It is the ECB's daily reference rate, via the Frankfurter API. The ECB publishes it once each business day, around 16:00 CET. **It is not a live market rate, nor a bank's or exchange office's buy or sell rate.** | Both currency pages. The bold sentence is shown under the result, never folded; the rest is in the box "¿Qué es este tipo de cambio?", closed by default (task D2-4) |
| El tipo que verá en un banco o una casa de cambio será distinto, y es normal: añaden su propio margen de compra y venta y actualizan sus tipos durante el día. Esta página muestra el valor de referencia que se publica una vez al día. | The rate you will see at a bank or exchange office will differ, and that is normal: they add their own buy/sell margin and update their rates during the day. This page shows the reference value published once a day. | Same box (folded) |
| **No es el tipo de cambio FIX del Banco de México.** Este tipo se calcula a partir de los tipos de referencia del BCE (el dólar y el peso frente al euro) y puede diferir del FIX. Si necesita el tipo oficial en México, consulte el que publica el Banco de México; esta página no lo muestra. | **This is not Banco de México's FIX rate.** This rate is computed from ECB reference rates (dollar and peso against the euro) and may differ from the FIX. If you need the official rate in Mexico, look at the one Banco de México publishes; this page does not show it. | `/es/dolar-peso-mexicano/`. The bold sentence is shown under the result, after the one above, never folded; the rest is the first paragraph of the box (task D2-4) |
| El dólar/peso mexicano no es el tipo FIX del Banco de México. | The dollar/Mexican peso is not Banco de México's FIX rate. | `/es/`, under the currency list |
| No es el tipo FIX del Banco de México | Not Banco de México's FIX rate | Share image of `/es/dolar-peso-mexicano/` |
| Tipo de referencia del BCE, {fecha}. No es un tipo de mercado en tiempo real ni el tipo de un banco. | ECB reference rate, {date}. Not a live market rate or a bank's rate. | `/es/`, under the currency list (when both rates have the same date) |
| Tipo de referencia del BCE: euro/dólar {fecha}, dólar/peso {fecha}. No es un tipo de mercado en tiempo real ni el tipo de un banco. | The same, when the two dates differ | `/es/` |
| Esta cifra es el **valor teórico** del oro puro a partir del precio al contado. No es el precio de compra o venta de una joyería, un banco ni un comerciante de metales: ellos añaden su margen y, en las joyas, la mano de obra y los impuestos que correspondan. | This figure is the **theoretical value** of pure gold from the spot price. It is not a jeweller's, bank's or bullion dealer's buy or sell price: they add their margin and, for jewellery, labour and any applicable taxes. | `/es/precio-del-oro/`, right under the converter result |
| Valor teórico del oro puro a partir del precio al contado; no es el precio de una joyería, un banco ni un comerciante de metales. | Theoretical value of pure gold from the spot price; not a jeweller's, bank's or bullion dealer's price. | `/es/`, gold section |
| Valor teórico; no es precio de joyería ni de banco | Theoretical value; not a jeweller's or bank's price | Gold share image |
| ¿Por qué no hay precios por quilates? / No se dan cifras para el oro de 18, 14 o 10 quilates, ni para monedas o joyas. Su valor depende de la ley (la proporción de oro puro) y de la mano de obra; no tienen un único valor correcto. | Why are there no prices by karat? / No figures for 18, 14 or 10 karat gold, coins or jewellery. Their value depends on fineness (share of pure gold) and labour; they have no single correct value. | `/es/precio-del-oro/` |
| Esto compara los tipos de cambio de dos fechas. No es una rentabilidad de inversión: no tiene en cuenta la inflación, los intereses ni ningún coste. | This compares the exchange rates of two dates. It is not an investment return: it leaves out inflation, interest and any cost. | Two-dates tool, both currency pages |
| La variación anual compara dos tipos de referencia; no es una rentabilidad de inversión: no tiene en cuenta la inflación, los intereses ni los costes. | The yearly change compares two reference rates; it is not an investment return: it leaves out inflation, interest and costs. | `/es/euro-dolar/por-ano/` |
| Si la cifra sube, 1 {USD} equivale a más {MXN}: favorece a quien tiene {USD}, no a quien cobra en {MXN}. | If the figure rises, 1 {USD} is worth more {MXN}: it helps whoever holds {USD}, not whoever is paid in {MXN}. | History table, both currency pages |
| CurrencyVersus · Datos: BCE (a través de Frankfurter API) y gold-api.com · Solo con fines informativos; no es asesoramiento de inversión | CurrencyVersus · Data: ECB (via Frankfurter API) and gold-api.com · For information only; not investment advice | Footer, every Spanish page |
| No se pudieron obtener datos nuevos; se muestran los valores guardados. | Newer data could not be fetched; saved values are shown. | Any page, when a data check fails |

---

## 3. Shared parts (on several pages)

### Header, trail, footer

| Spanish | English | Where |
|---|---|---|
| Divisas · Oro · Método | Currencies · Gold · Method | Menu. Divisas → `/es/#divisas`, Oro → `/es/#oro` |
| English · Türkçe | Links to the other versions, each named in its own language | In the language button at the end of the menu (task D2-1), only where an equivalent exists |
| Idioma ES | Language ES: the language button, last in the menu; the word shows from 640 px, the code always | Every page with a version in another language (task D2-1; written by Claude, not reviewed) |
| CurrencyVersus, página de inicio | CurrencyVersus, home page | Screen-reader name of the logo, which leads to `/es/` (task D2-1; written by Claude, not reviewed) |
| Menú | Menu: the menu button below 430 px; it holds the menu links and the language versions | Every page, on screens narrower than 430 px (task C1-2, threshold from task C1 ek-4; written by Claude, not reviewed) |
| Menú principal | Main menu | Name of the menu for screen readers |
| Ruta de navegación | Breadcrumb | Name of the trail for screen readers |
| Inicio › {página} | Home › {page} | Trail. By-year page: Inicio › Euro/dólar › Por año |
| Páginas en español | Pages in Spanish | Heading of the list of the other Spanish pages, bottom of every page except `/es/` |
| Euro/dólar · Dólar/peso mexicano · Precio del oro · Método | Page names in that list and in the trail | |
| De dónde salen las cifras y cómo se calculan | Where the figures come from and how they are calculated | Footer link to `/es/metodo/` |

### Converter (both currency pages)

| Spanish | English | Where |
|---|---|---|
| Conversor | Converter | Name of the section for screen readers |
| Cantidad ({EUR}) | Amount ({EUR}) | Input label |
| Invertir la dirección: {USD} → {EUR} | Swap direction: {USD} → {EUR} | Swap button, for screen readers |
| {1} {EUR} = / {1,08 USD} | {1} {EUR} = / result | Result |
| 1 EUR = 1,0801 USD · 1 USD = 0,92585 EUR | Rate line, both directions | Under the result |
| ¿Qué es este tipo de cambio? | What is this rate? | Box heading (texts in section 2) |
| Referencia diaria del BCE · {18 de diciembre de 2026} | ECB daily reference rate · {date} | One line right under the result, both currency pages: where the figure comes from and its date. Kept short so it fits one line at 390 px with the longest month (task D2-4; written by Claude, not reviewed) |
| Comparar dos fechas | Compare two dates | Link under the warning, down to the two-dates tool on the same page, both currency pages (task D2-4; written by Claude, not reviewed) |
| Fecha del tipo: {05/12/2026} | Rate date | End of that box |
| Introduzca una cantidad positiva. | Enter a positive amount. | Input error |
| Use la coma (,) para los decimales, p. ej. 1,5 | Use the comma for decimals, e.g. 1,5 | Input error when "1.5" is typed |
| Introduzca un número, p. ej. 100 o 1,5 | Enter a number, e.g. 100 or 1,5 | Input error |
| La cantidad es demasiado grande (máximo 1.000.000.000.000.000). | The amount is too large (at most …). | Input error |
| = {1.000} {USD} | = {1,000} {USD}: the amount as the page read it | Under the amount field, both currency pages and the two-dates tool (task D1-2; written by Claude, not reviewed) |
| ¿Qué cantidad quiso escribir? · {1} {USD} · {1.000} {USD} | Which amount did you mean? and the two choices | Under the amount field, when "1,000" or "1.000" is typed (task D1-2; not reviewed) |
| En esta página, escríbalo así: {1.234,56} | On this page, write it like this: … | Input error when a number is written in another format, e.g. "1,234.56" (task D1-2; not reviewed) |
| Use el punto (.) para los decimales, p. ej. 1.5 · Introduzca un número, p. ej. 100 o 1.5 | Use the point for decimals, e.g. 1.5 · Enter a number, e.g. 100 or 1.5 | Input errors on `/es/dolar-peso-mexicano/` only, which writes 1,234.56 (task D1-2; not reviewed) |
| = {1.000} gramos · = {1} gramo · = {1.000 EUR} · ¿Qué cantidad quiso escribir? · {1} gramo · {1.000} gramos | = 1,000 grams …: the weight or value as the page read it, and the same question | Gold page converter `/es/precio-del-oro/`, under the field typed in; unit names as in the converter (task D1b-2; written by Claude, not reviewed) |

### Chart (both currency pages)

| Spanish | English | Where |
|---|---|---|
| Evolución del tipo {EUR}/{USD} | {EUR}/{USD} rate over time | Chart heading |
| Periodo del gráfico | Chart period | Tab list name |
| 1 mes · 3 meses · 6 meses · 1 año · 3 años · 5 años · 10 años | 1 month … 10 years | Tabs |
| Variación · Mínimo · Máximo | Change · Low · High | Under the chart |
| subida · bajada · sin cambios | up · down · unchanged | Read by screen readers after each percentage |
| Datos disponibles solo desde el {05/01/2005} | Data only from {date} | When the period starts before the data |
| La línea usa {1.234} observaciones diarias / semanales / mensuales / {n} observaciones, una cada dos (tres) días hábiles. El mínimo y el máximo son los valores extremos de los tipos de referencia diarios del periodo, no niveles intradía. | The line uses {n} daily / weekly / monthly observations / one every two (three) business days. Low and high are the extremes of the period's daily reference rates, not intraday levels. | Under the chart |
| {USD/MXN} subió / bajó / no cambió de {20,500} a {18,250} entre {diciembre de 2016} y {diciembre de 2026}; variación {-10,97 %} | {pair} rose / fell / did not change from … to … between … and …; change … | Chart description for screen readers |
| {USD/MXN}: no hay datos para este periodo | No data for this period | Same, without data |
| Gráfico hasta el {16/12/2026} · Tipo actual: {18/12/2026} | Chart to {date} · Current rate {date} | Under the chart, only when the current rate is newer than the chart's last day and could not be added to it (task D1-1; written by Claude, not reviewed) |

### Two dates tool (both currency pages)

| Spanish | English | Where |
|---|---|---|
| La misma cantidad en dos fechas | The same amount on two dates | Heading |
| Cantidad ({USD}) | Amount | Input |
| Primera fecha · Segunda fecha | First date · Second date | Date fields |
| Elija una fecha entre el {4 de enero de 1999} y el {5 de diciembre de 2026}. | Pick a date between … and … | Under the date fields |
| Hoy: el tipo de referencia del BCE más reciente. | Today: the latest ECB reference rate. | Second date hint |
| Volver a hoy | Back to today | Button |
| Hoy (BCE {04/12/2026}) | Today (ECB {date}) | Card label |
| No se pudo cargar el tipo de esta fecha. Inténtelo de nuevo. | The rate for this date could not be loaded. Please try again. | Error |
| El {21 de noviembre de 2026} fue sábado; por eso se usa la última publicación anterior, del {20 de noviembre de 2026}. | {date} was a Saturday; so the last publication before it, of {date}, is used. | Weekend note (also "domingo") |
| El {25 de diciembre de 2026} fue un día sin publicación del BCE (festivo); por eso se usa la última publicación anterior, del {24 de diciembre de 2026}. | {date} was a day without an ECB publication (holiday); so … | Holiday note |
| {100} {USD} equivalían a {935,70 MXN} el {4 de enero de 1999} y a {1.823,45 MXN} el {5 de diciembre de 2026} (tipos de referencia del BCE). | {100} {USD} were worth … on … and … on … (ECB reference rates). | The comparison sentence |
| Copiar la frase · Copiado. · No se pudo copiar; puede seleccionar la frase y copiarla. | Copy the sentence · Copied. · Could not copy; you can select the sentence and copy it. | Copy button and its messages |
| Compartir esta comparación | Share this comparison | Share button |
| Enlace copiado. No lleva fechas: se abrirá con las fechas predeterminadas de la página, que cambian con la fecha de hoy. | Link copied. It carries no dates: it opens with the page's default dates, which move with today. | After sharing, when neither date was changed (task D1-3; written by Claude, not reviewed) |
| Enlace copiado. Las dos fechas quedan fijas en el enlace. | Link copied. Both dates are fixed in the link. | After sharing, two fixed dates |
| No se pudo copiar; el enlace está en la barra de direcciones. | Could not copy; the link is in the address bar. | Share error |
| Abierto desde un enlace compartido. El enlace no fija la segunda fecha: es la predeterminada de la página, el tipo de referencia del BCE de hoy, así que el segundo valor puede diferir del que vio quien lo envió. | Opened from a shared link. The link does not fix the second date: it is the page's default, today's ECB reference rate, so the second value can differ from what the sender saw. | Opened from a link that fixes only the first date (task D1-3; written by Claude, not reviewed) |
| Abierto desde un enlace compartido. El enlace no fija la primera fecha: es la predeterminada de la página y cambia con la fecha de hoy, así que el primer valor puede diferir del que vio quien lo envió. | Opened from a shared link. The link does not fix the first date: it is the page's default, which moves with today, so the first value can differ from what the sender saw. | Opened from a link that fixes only the second date (task D1-3; written by Claude, not reviewed) |
| Abierto desde un enlace compartido sin fechas: las dos fechas son las predeterminadas de la página y cambian con la fecha de hoy, así que los valores pueden diferir de los que vio quien lo envió. | Opened from a shared link without dates: both dates are the page's defaults, which move with today, so the values can differ from what the sender saw. | Opened from a link without dates (task D1-3; written by Claude, not reviewed) |
| Predeterminada (cambia con la fecha de hoy) | Default (moves with today) | Under a date the opened link did not fix (task D1-3; written by Claude, not reviewed) |
| Incluir la cantidad | Include the amount | Checkbox next to the share button, off by default: the link carries the amount only when ticked (task D1-5; written by Claude, not reviewed) |
| Los datos de este par empiezan el {13 de enero de 2000}. No se usó la fecha anterior del enlace. | This pair's data starts on {date}. The link's earlier date was not used. | Opened from a link with a date before the pair's first ECB rate (task D1-4; written by Claude, not reviewed) |
| Los datos de la lira turca cubren el periodo posterior al cambio de moneda del 1 de enero de 2005. | Turkish lira data covers the period after the currency change of 1 January 2005. | Only on TRY pairs (none in this language yet): under a first date before 2005, and in the shared-link note (task D1-4; written by Claude, not reviewed) |
| Abierto desde un enlace compartido: las dos fechas son fijas; los dos valores son los tipos de referencia del BCE de esos días y no cambian. | Opened from a shared link: both dates fixed; both values are those days' ECB reference rates and do not change. | Same, two fixed dates |
| Se ignoraron las partes no válidas del enlace ({cantidad, periodo, primera fecha, segunda fecha}). | The invalid parts of the link were ignored ({…}). | Appended when needed |
| Los ajustes de este enlace no eran válidos; la página se abrió con sus ajustes predeterminados. | This link's settings were not valid; the page opened with its default settings. | Shared link entirely invalid |

### History table (both currency pages)

| Spanish | English | Where |
|---|---|---|
| {EUR}/{USD}: comparación con fechas anteriores | {pair}: comparison with earlier dates | Heading |
| Periodo · Entonces · Día usado · Variación | Period · Then · Used day · Change | Columns |
| Ahora: 1 EUR = 1,0801 USD (tipo de referencia del BCE, {04/12/2026}) | Now: … (ECB reference rate, {date}) | Above the table |
| solicitado: {dd/mm/aaaa} | requested: {date} | Under the used day, when another was asked for |
| datos solo desde el {dd/mm/aaaa} | data only from {date} | Row without full data |
| «Entonces» es el tipo de referencia diario del BCE publicado el día en que empieza el periodo o el último día hábil anterior (no es un nivel intradía). «solicitado» indica la fecha pedida cuando cayó en fin de semana o festivo y no tuvo tipo. | "Then" is the ECB daily reference rate published on the day the period starts or the last business day before (not an intraday level). "requested" shows the date asked for when it fell on a weekend or holiday and had no rate. | Footnote |

---

## 4. Page by page

### `/es/` (home)

| Spanish | English | Where |
|---|---|---|
| Euro/dólar, dólar/peso mexicano y precio del oro \| CurrencyVersus | Euro/dollar, dollar/Mexican peso and gold price | `<title>` |
| Euro/dólar y dólar/peso mexicano con el tipo de referencia del Banco Central Europeo, y el precio del oro al contado por onza troy y por gramo. No son tipos de mercado en tiempo real, de bancos ni precios de joyerías. | Euro/dollar and dollar/Mexican peso at the ECB reference rate, and the spot gold price per troy ounce and per gram. Not live market rates, bank rates or jewellers' prices. | Meta description |
| Euro, dólar y oro | Euro, dollar and gold | H1 |
| El euro/dólar y el dólar/peso mexicano con el tipo de referencia diario del Banco Central Europeo; el oro con su precio al contado. | The euro/dollar and dollar/peso at the ECB daily reference rate; gold at its spot price. | Intro |
| Divisas | Currencies | Section heading |
| Euro/dólar — 1 EUR = {1,0801} USD | Card | |
| Dólar/peso mexicano — 1 USD = {19,804} MXN | Card | |
| Oro | Gold | Section heading |
| Precio del oro — 1 onza troy de oro = {3.795,15} USD | Card | |
| Hora del precio (según el proveedor): {05/12/2026 13:59 UTC} · Fuente: gold-api.com | Price time (as reported by the provider) · Source | Under the gold card |
| Por año | By year | Heading |
| El euro/dólar por año: cierre, media, mínimo y máximo | The euro/dollar by year: year-end, average, low and high | Link |
| Método: de dónde salen las cifras y cómo se calculan | Method: where the figures come from and how they are calculated | Link |

Notes and warnings on this page: section 2.

### `/es/euro-dolar/`

| Spanish | English | Where |
|---|---|---|
| Euro a dólar: tipo de referencia del BCE \| CurrencyVersus | Euro to dollar: ECB reference rate | `<title>` |
| Cuántos dólares estadounidenses vale 1 euro según el tipo de referencia diario del Banco Central Europeo (BCE); gráfico de 1 mes a 10 años y comparación entre dos fechas. No es un tipo de mercado en tiempo real ni el tipo de un banco. | How many US dollars 1 euro is worth at the ECB daily reference rate; chart from 1 month to 10 years and a two-date comparison. Not a live market rate or a bank's rate. | Meta description |
| Euro / dólar: tipo de referencia | Euro / dollar: reference rate | H1 |
| Cuántos dólares estadounidenses vale 1 euro, según el tipo de referencia diario del Banco Central Europeo. | How many US dollars 1 euro is worth, at the ECB daily reference rate. | Intro |
| El euro/dólar por año: tipo de cierre de cada año, media, mínimo y máximo | The euro/dollar by year: each year's year-end rate, average, low and high | Link under the history table |

Converter, box, chart, two dates and table: section 3.

### `/es/dolar-peso-mexicano/`

| Spanish | English | Where |
|---|---|---|
| Dólar a peso mexicano: tipo de referencia del BCE \| CurrencyVersus | Dollar to Mexican peso: ECB reference rate | `<title>` |
| Cuántos pesos mexicanos vale 1 dólar estadounidense, calculado a partir de los tipos de referencia diarios del Banco Central Europeo (BCE). No es el tipo de cambio FIX del Banco de México ni el tipo de un banco. | How many Mexican pesos 1 US dollar is worth, computed from the ECB daily reference rates. Not Banco de México's FIX rate or a bank's rate. | Meta description |
| Dólar / peso mexicano: tipo de referencia | Dollar / Mexican peso: reference rate | H1 |
| Cuántos pesos mexicanos vale 1 dólar estadounidense, calculado a partir de los tipos de referencia diarios del Banco Central Europeo. | How many Mexican pesos 1 US dollar is worth, computed from the ECB daily reference rates. | Intro |

The FIX note is in section 2. Converter, box, chart, two dates and table are in
section 3. This page has no by-year link.

### `/es/precio-del-oro/`

| Spanish | English | Where |
|---|---|---|
| Precio del oro hoy en dólares: onza troy y gramo \| CurrencyVersus | Gold price today in dollars: troy ounce and gram | `<title>` |
| Precio al contado del oro en dólares estadounidenses por onza troy y por gramo, de gold-api.com. Valor teórico del oro puro: no es el precio de una joyería, un banco ni un comerciante de metales. | Spot price of gold in US dollars per troy ounce and per gram, from gold-api.com. Theoretical value of pure gold: not a jeweller's, bank's or bullion dealer's price. | Meta description |
| Precio del oro: onza troy y gramo en dólares | Gold price: troy ounce and gram in dollars | H1 |
| El precio al contado del oro en dólares estadounidenses (USD). 1 onza troy = 31,1035 gramos. | The spot price of gold in US dollars. 1 troy ounce = 31.1035 grams. | Intro |
| Valor del oro según el peso (USD) | Value of gold by weight (USD) | Converter heading |
| Unidad · onza troy · gramo · kg · onza (28,35 g) | Unit · troy ounce · gram · kg · ounce (28.35 g) | Unit choice |
| Peso ({onza troy}) · Valor (USD) | Weight ({unit}) · Value (USD) | Fields |
| {1} onza troy de oro = {3.795,15} USD · {2,5} gramos de oro = … · 1 kilogramo de oro = … · {n} onzas avoirdupois de oro = … | Result sentence, singular for exactly 1 | Converter result |
| La onza troy (31,1035 g) es la unidad estándar de los metales preciosos; no es la onza de 28,35 g que se usa para los alimentos. | The troy ounce is the standard unit for precious metals; not the 28.35 g food ounce. | Under the converter |
| Ha elegido la onza avoirdupois (28,3495 g), la que se usa para los alimentos. | You chose the avoirdupois ounce, the one used for food. | When that unit is chosen |
| Cargando el precio… · El precio no está disponible en este momento. | Loading the price… · The price is not available right now. | Converter status |
| Precio por unidad: 1 onza troy de oro = {…} USD · 1 gramo de oro = {…} USD | Price per unit (list) | Under the converter |
| Hora del precio (según el proveedor): {…} · Fuente: gold-api.com | Price time (as reported by the provider) · Source | Under the list |

The theoretical-value note and the karat section are in section 2.

### `/es/euro-dolar/por-ano/`

| Spanish | English | Where |
|---|---|---|
| Euro/dólar por año (1999–2026): cierre, media, mínimo y máximo | Euro/dollar by year (1999–2026): year-end, average, low and high | `<title>` |
| El euro/dólar de cada año desde 1999, a partir de los tipos de referencia diarios del Banco Central Europeo: tipo de cierre, media anual, mínimo y máximo con sus fechas, y variación respecto al cierre del año anterior. También en archivo CSV. | The euro/dollar for every year since 1999, from the ECB daily reference rates: year-end rate, yearly average, low and high with their dates, and the change from the previous year-end. Also as a CSV file. | Meta description |
| Euro/dólar por año | Euro/dollar by year | H1 |
| Tipo de cierre de cada año, media anual, mínimo y máximo del euro/dólar desde 1999, a partir de los tipos de referencia diarios del Banco Central Europeo (BCE). El año en curso llega hasta el último día de publicación. | Year-end rate, yearly average, low and high of the euro/dollar since 1999, from the ECB daily reference rates. The current year runs to the latest publication day. | Intro |
| Tipos de cierre de año (1999–2026) | Year-end rates (1999–2026) | Chart heading |
| Tipos de cierre de año del euro/dólar, 1999–2026: de {1,0046} a {1,0801} | Year-end rates …: from … to … | Chart description for screen readers |
| Cada punto es el tipo del último día de publicación del BCE de ese año; el último punto es el tipo más reciente, del {4 de diciembre de 2026}. | Each point is the rate on the year's last ECB publication day; the last point is the latest rate, of {date}. | Under the chart |
| Año por año | Year by year | Table heading |
| Las cifras son 1 EUR en USD (tipo de referencia del BCE). La variación es respecto al cierre del año anterior. | Figures are 1 EUR in USD (ECB reference rate). The change is from the previous year-end. | Above the table |
| Año · Cierre · Media · Mínimo · Máximo · Variación | Year · Year-end · Average · Low · High · Change | Columns |
| hasta el {04/12/2026} · desde el {04/01/1999} | to {date} (current year) · from {date} (first year) | Under the year |
| Descargar la tabla en CSV (punto como separador decimal, fechas AAAA-MM-DD) | Download the table as CSV (dot as decimal separator, YYYY-MM-DD dates) | Link |
| Cómo se calculan: a partir de los tipos de referencia diarios del euro que el BCE publica los días hábiles; no son niveles de mercado intradía. El tipo euro/dólar de un día es el cociente de los tipos de las dos monedas frente al euro. El tipo de cierre es el del último día de publicación del año (el último anterior al 31 de diciembre si ese día es fin de semana o festivo). La media es la media aritmética de los tipos diarios del año. El mínimo y el máximo son el tipo diario más bajo y más alto del año. Los fines de semana y festivos del BCE no hay publicación y no se cuentan. Las cifras solo se redondean al mostrarlas, sin más cifras significativas de las que publicó el BCE ese año. | How they are calculated (same content as the English page's method note) | Under the table |
| Método | Method | Link to `/es/metodo/#por-ano` |
| Fuente: Banco Central Europeo (a través de Frankfurter API) · Último tipo: {04/12/2026} | Source … · Latest rate: {date} | Bottom |
| El euro/dólar hoy: conversor, gráfico y comparación con fechas anteriores | The euro/dollar today: converter, chart and comparison with earlier dates | Link back to `/es/euro-dolar/` |

The warning sentence is in section 2.

### `/es/metodo/`

| Spanish | English | Where |
|---|---|---|
| Método: de dónde salen los tipos y los precios \| CurrencyVersus | Method: where the rates and prices come from | `<title>` |
| De dónde salen y cómo se calculan los tipos de cambio (tipos de referencia del BCE, tipos cruzados) y los precios del oro (precio al contado, onza troy) de CurrencyVersus; por qué difieren el tipo del banco y el precio de la joyería; cómo avisar de un error. | Where CurrencyVersus' rates and gold prices come from and how they are calculated; why the bank's rate and the jeweller's price differ; how to report an error. | Meta description |
| ¿De dónde salen los tipos y los precios? | Where do the rates and prices come from? | H1 |
| Qué es cada cifra de CurrencyVersus, de dónde sale y cómo se calcula. | What each figure is, where it comes from, how it is calculated. | Intro |
| **Tipos de cambio** | Exchange rates | Section |
| Los tipos son los tipos de referencia del euro del Banco Central Europeo (BCE), obtenidos a través de Frankfurter API. El BCE los publica una vez cada día hábil, hacia las 16:00 CET. Los fines de semana y los festivos del BCE no cambian; la página muestra entonces el último tipo publicado, con su fecha. | The rates are the ECB's euro reference rates via the Frankfurter API, published once each business day around 16:00 CET. They do not change on weekends and ECB holidays; the page then shows the last published rate with its date. | |
| Son tipos de referencia, no precios de mercado en tiempo real: no se mueven durante el día, y un banco o una empresa de tarjetas que opere en ese mismo momento puede dar otra cifra. | Reference rates, not live market prices: they do not move during the day; a bank or card company dealing at the same moment may give another figure. | |
| Tipo cruzado. El BCE publica cada moneda solo frente al euro. Para otro par, como el dólar/peso mexicano, el sitio divide los dos tipos frente al euro del mismo día (pesos por euro ÷ dólares por euro). Las dos direcciones de un par salen de los mismos dos números publicados, así que el dólar/peso y el peso/dólar son exactamente inversos. Los resultados solo se redondean al mostrarlos, sin más cifras significativas que los tipos del BCE de los que salen. | Cross rate (the English page's paragraph, with dollar/peso as the example) | |
| Valor medio. Las cifras están entre los precios de compra y de venta. No incluyen el margen del banco ni las comisiones de transferencias o tarjetas; el tipo que le ofrezcan será distinto. | Mid value. Between buy and sell prices; no bank margin, transfer or card fees; the rate you are offered will differ. | |
| Peso mexicano y FIX. El dólar/peso mexicano de este sitio es un tipo cruzado de los tipos de referencia del BCE. No es el tipo de cambio FIX que publica el Banco de México y puede diferir de él. El sitio no muestra el FIX. | Mexican peso and FIX. The site's dollar/peso is a cross rate of ECB reference rates; not Banco de México's FIX, may differ from it; the site does not show the FIX. | Anchor `#fix` |
| **Oro y otros metales preciosos** | Gold and other precious metals | Section |
| Los precios de los metales preciosos son precios al contado de gold-api.com, en dólares estadounidenses por onza troy. El proveedor usa los códigos XAU (oro), XAG (plata), XPT (platino) y XPD (paladio); la norma ISO 4217 define estos códigos como una onza troy del metal. Cada página muestra la hora de actualización que da el proveedor; puede ser el momento en que el proveedor comprobó el precio por última vez, no el de la última operación. | Spot prices from gold-api.com, USD per troy ounce; codes XAU, XAG, XPT, XPD (ISO 4217: one troy ounce of the metal); the provider's update time may be its last check, not the last trade. | |
| Unidades. Los metales preciosos se cotizan por onza troy (31,1034768 g). La onza que se usa para los alimentos es la onza avoirdupois (28,349523125 g), más ligera. Los conversores de las páginas de metales también funcionan en gramos y kilogramos; las dos onzas son definiciones exactas. | Units (the English page's paragraph) | |
| Valor al contado, no precio de tienda. Las cifras son el valor teórico del metal puro a partir del precio al contado. El sitio no calcula valores por quilates (ley). | Spot value, not a shop price. Theoretical value of the pure metal; no karat values. | |
| El sitio no tiene precios históricos de ningún metal; las páginas de metales solo muestran el precio actual. | No historical metal prices; only the current price. | |
| **Datos históricos** | Historical data | Section |
| Los tipos históricos son los mismos tipos de referencia diarios del BCE. La herramienta de dos fechas de las páginas con gráfico acepta cualquier fecha desde el 4 de enero de 1999, el primer tipo de referencia del BCE. | Historical rates are the same ECB daily reference rates; the two-dates tool accepts any date from 4 January 1999, the first ECB reference rate. | |
| Si la fecha pedida cae en fin de semana o festivo, se usa el tipo del último día hábil anterior, y ese día se muestra junto a la fecha pedida. | Weekend/holiday rule | |
| En las páginas con gráfico, la línea se dibuja con una muestra de los tipos diarios: | On chart pages the line is drawn from a sample of daily rates: | |
| 1 mes: cada día hábil · …: uno de cada dos días hábiles · uno de cada tres días hábiles · un tipo por semana · un tipo por mes | Sampling per period (generated from the code) | List |
| El mínimo y el máximo son el tipo de referencia diario más bajo y más alto del periodo. Pueden caer en un día que la línea muestreada no dibuja, así que pueden quedar un poco fuera de la línea. No son niveles intradía. | Low and high explanation | |
| La variación porcentual compara dos tipos de referencia. No es una rentabilidad de inversión: no tiene en cuenta la inflación, los intereses ni ningún coste. | Percentage change is not an investment return | |
| Las páginas por año dan, para cada año desde el primer tipo del BCE de un par, el tipo de cierre (…), la media anual (…) y el tipo diario más bajo y más alto del año, con sus fechas. La variación anual compara el tipo de cierre con el del cierre del año anterior. El año en curso va del 1 de enero al último día de publicación y se indica así. Las cifras solo se redondean al mostrarlas, sin más cifras significativas de las que publicó el BCE ese año; las mismas cifras se pueden descargar en un archivo CSV. | The by-year paragraph (anchor `#por-ano`) | Linked from the by-year page |
| **¿Por qué difieren el tipo del banco y el precio del oro en una joyería?** | Why do the bank's rate and the jeweller's gold price differ? | Section |
| Bancos y casas de cambio. Un banco o una casa de cambio compra divisas a un precio y las vende a otro más alto; la diferencia (el margen) es su ingreso. Actualizan sus tipos durante el día según el mercado, mientras que el tipo de referencia del BCE se fija una vez al día. A las transferencias y los pagos con tarjeta se les pueden sumar comisiones. Por eso los tipos de compra y venta de su banco difieren del valor de referencia de este sitio. | Banks and exchange offices: mechanism, no figures | |
| Joyerías, bancos y comerciantes de metales. El precio al contado es el valor del oro puro en el mercado mayorista. Las joyerías, los bancos y los comerciantes añaden su propio margen de compra y venta. En las joyas se suma la mano de obra; la mayoría no son de oro puro sino de una aleación, así que contienen menos oro puro que su peso. Donde corresponda, también se suman impuestos. | Jewellers, banks and dealers: mechanism, no figures | |
| Estas diferencias son normales. Este sitio muestra valores de referencia; no muestra el precio de un banco ni de una joyería. | These differences are normal; the site shows reference values, not a bank's or jeweller's price. | |
| **Avisar de un error** | Report an error | Section |
| Si una cifra parece incorrecta, abra una incidencia en github.com/mangdasire1/currencyversus/issues. Ayuda indicar la dirección de la página, la cifra que vio, la que esperaba y de dónde la sacó, y la fecha y la hora en que miró (con su zona horaria). | If a figure looks wrong, open an issue at …; include the page address, the figure seen, the one expected and its source, and the date and time (with time zone). | |
| Todos los pares de divisas están en la página de divisas en inglés, y todas las páginas de metales, en la página de metales en inglés. | All currency pairs are on the English currencies page, all metal pages on the English metals page. | Links to `/currencies/`, `/metals/` |

---

## 5. Share images (1200×630, one per page)

| Spanish | English | Image |
|---|---|---|
| Tipo de cambio · Euro / dólar · EUR / USD · 1 EUR = {…} USD | Exchange rate · title · codes · figure | `/es/euro-dolar/share.png` |
| Tipo de cambio · Dólar / peso mexicano · USD / MXN · 1 USD = {…} MXN | Same | `/es/dolar-peso-mexicano/share.png` |
| Variación del {USD/MXN} en 10 años: {…} | Change of {pair} over 10 years | Both currency images |
| {diciembre de 2016} – {diciembre de 2026} | Range of the 10-year line | Both currency images |
| Tipo de referencia del BCE, {04/12/2026} | ECB reference rate, {date} | Both currency images |
| No es el tipo FIX del Banco de México | Not Banco de México's FIX rate | Peso image only |
| Fuente: Banco Central Europeo (a través de Frankfurter API) | Source | Currency and by-year images |
| Precio del oro (USD) · Precio del oro · XAU / USD · 1 onza troy de oro = {…} USD | Gold price (USD) · title · codes · figure | `/es/precio-del-oro/share.png` |
| Hora del precio {05/12/2026 13:59 UTC} (proveedor) · Precio al contado | Price time (provider) · Spot price (when there is no time) | Gold image |
| Fuente: gold-api.com | Source | Gold image |
| Español · Euro, dólar y oro · Euro/dólar · Dólar/peso mexicano · Precio del oro · No son tipos de bancos ni precios de joyerías · Fuentes: Banco Central Europeo, gold-api.com | Home image: label, title, list, note, sources | `/es/share.png` |
| Método · ¿De dónde salen los tipos y los precios? · Tipos de referencia del BCE · precios al contado de gold-api.com · Tipos cruzados, onza troy, datos históricos, avisos de errores · ¿Por qué difieren el tipo del banco y el precio de la joyería? | Method image | `/es/metodo/share.png` |
| Tipo de cambio por año · Euro/dólar por año · EUR / USD · 1999 – 2026 · Tipos de referencia del BCE al cierre de cada año; último tipo {04/12/2026} | By-year image | `/es/euro-dolar/por-ano/share.png` |

Alt texts of the images (`og:image:alt`):
- Currency images: "{Título} ({par}): {cifra}, {variación} en 10 años, tipo de
  referencia del BCE del {fecha}[. No es el tipo FIX del Banco de México].
  CurrencyVersus"
- Gold image: "Precio del oro: {cifra}, hora del proveedor {hora}. Valor
  teórico a partir del precio al contado; no es precio de joyería, de banco ni
  de un comerciante de metales. CurrencyVersus"
- Home image: "Euro/dólar, dólar/peso mexicano y precio del oro: páginas en
  español con tipos de referencia y precios al contado. CurrencyVersus"
- Method image: "Método: de dónde salen y cómo se calculan los tipos de cambio
  y los precios del oro de CurrencyVersus. CurrencyVersus"
- By-year image: "Euro/dólar por año (EUR/USD): tipos de referencia del BCE al
  cierre de cada año, 1999–2026, último tipo {fecha}. CurrencyVersus"

---

## 6. Questions for the editor

1. ~~**Decimal comma on the Mexico page.**~~ Closed by task D1-2: the Mexico
   page now writes and reads `1,234.56` (section 1, Formats).
2. **"tipo de cambio" or "tasa de cambio"** for Latin American readers.
3. **"usted"** throughout: suitable for both Spain and Mexico?
4. **ISO codes instead of symbols** ("1,16 USD", not "1,16 $" or "US$ 1,16").
5. **"precio al contado"** for "spot price". Would "precio spot" read more
   naturally in finance-oriented Mexican Spanish?
6. **"comerciante de metales"** for "bullion dealer".
7. **Two number formats on one page (`/es/`, task D2-5).** Each value is in its
   own pair's format: `1 EUR = 1,0704 USD` (Spain's decimal comma) next to
   `1 USD = 19.989 MXN` (Mexico's decimal point). A reader in Spain may read
   `19.989` as nineteen thousand. Should the peso card carry a small hint,
   for example "formato de México: 19.989 = diecinueve con 989 milésimas" or
   just "(formato de México)", or is the pair name enough? Nothing is added
   until you decide.

## Added on 2026-12-24 (task E1): footer links — not reviewed

Two links in every Spanish page's footer, to the English About and Privacy pages
(no Spanish version of those pages yet): “Acerca de (en inglés)”, “Privacidad (en inglés)”; the list's name for screen readers: “Sobre este sitio”.
