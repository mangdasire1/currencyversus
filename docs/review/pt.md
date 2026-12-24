# Portuguese review packet (task C7-2)

**Status: not reviewed.** No Portuguese text on the site is marked
`EDITORIAL_REVIEWED`. The site owner does not read Portuguese. Every
Portuguese text below needs a native editor's review (Brazilian Portuguese)
before the pages are promoted.

**How to use this packet**

1. Read the glossary first. One term is used for each idea on every page.
2. Then read **Warnings and notes**. These sentences limit what the figures
   claim, so a wrong word there matters most. The PTAX sentences matter most
   of all.
3. Then go through the pages. Each table gives the Portuguese text, its
   English meaning, and where it appears.

Placeholders in `{braces}` are filled in when the page is built or in the
browser. The figures come from the data and are shown in Brazilian format.

**Pages:**

| Page | English equivalent |
|---|---|
| `/pt/` | `/` |
| `/pt/dolar-real/` | `/usd-vs-brl/` |
| `/pt/euro-real/` | `/eur-vs-brl/` |
| `/pt/preco-do-ouro/` | `/gold-vs-brl/` |
| `/pt/dolar-real/por-ano/` | `/usd-vs-brl/by-year/` (new English page, added with this task) |
| `/pt/metodo/` | `/method/` |

**Source files:**
- `src/lib/format-pt.ts`
- `src/lib/amount-pt.ts`
- `src/lib/pilot-format-pt.ts`
- `src/lib/ui-pt.ts`
- `src/lib/history-table-pt.ts`
- `src/lib/pt-pages.ts`
- `src/lib/by-year-text.ts` (Portuguese branch)
- the Portuguese cards in `src/lib/og-card.ts`
- `src/components/LocalePageShell.tsx` (`pt` entry)
- `src/components/pt/*`
- `src/app/(pt)/**`

---

## 1. Glossary

| Portuguese (as used) | English | Note for the editor |
|---|---|---|
| taxa de câmbio | exchange rate | The general term. |
| cotação | quote, rate (as people say it) | Used in headings and titles: "Cotação do dólar em reais", "O que é esta cotação?". "taxa" is used in the technical sentences. Tell us if the mix reads badly. |
| taxa de referência do BCE | ECB reference rate | Always this form. |
| BCE (Banco Central Europeu) | ECB (European Central Bank) | Spelled out on first use on each page. |
| PTAX (do Banco Central do Brasil) | Banco Central do Brasil's PTAX rate | Only in "não é…" sentences. The PTAX itself is never shown. |
| taxa cruzada | cross rate | Method page. |
| cotação de mercado em tempo real | live market rate | Used in "não é…". |
| taxa de compra ou venda | buy or sell rate | Bank or exchange-office rate. |
| margem (de compra e venda) | margin (buy/sell) | For banks, exchange offices, jewellers and dealers. |
| spread | spread | Once, on the method page, in brackets: "a diferença (o spread)". |
| casa de câmbio | exchange office | |
| preço à vista | spot price | "spot" alone is not used. |
| valor teórico | theoretical value | Of pure gold, derived from the spot price. |
| ouro puro | pure gold | |
| onça troy | troy ounce (31,1035 g) | Plural "onças troy". |
| onça avoirdupois | avoirdupois ounce (28,3495 g) | The food ounce. |
| grama, quilograma (kg) | gram, kilogram | "grama" is masculine: "1 grama", "o grama". |
| quilate / teor | karat / fineness | Only to say the site gives no karat figures. |
| joalheria | jeweller | Also "comerciante de metais" (bullion dealer) and "banco". |
| variação | change (percentage) | Chart, tables, share cards. |
| alta · queda · sem variação | up · down · unchanged | Read after each percentage. |
| mínima / máxima | low / high | Feminine, agreeing with "taxa". |
| fechamento (taxa de fechamento do ano) | year-end rate | By-year page. |
| média (anual) | (yearly) average | |
| dia útil / dia de publicação | business day / publication day | |
| feriado | (public) holiday | |
| nível intradiário | intraday level | Used in "não são…". |
| rentabilidade de investimento | investment return | Used in "não é uma rentabilidade de investimento". |
| não é recomendação de investimento | not investment advice | Footer. |
| conversor | converter | |
| Moedas · Ouro · Método | Currencies · Gold · Method | Menu. |
| Início | Home | First breadcrumb step. |

### Formats (deliberate choices: please confirm)

**Decimal comma**, thousands with ".": `1.234,56`, `5,7035`, `R$ 21.646`.
Four-digit numbers are grouped too (`R$ 1.823,45`).

**Money with the symbol in front**, joined to the figure by a no-break space:
`R$ 5,70`, `US$ 100`, `€ 1`.
- Rate lines: `US$ 1 = R$ 5,7035` and `€ 1 = R$ 6,1604`.
- The symbols used are only `R$`, `US$` and `€`. Other currencies would keep
  their ISO code, but these pages show none.
- Headings and codes (`USD/BRL`, "Valor (USD)") keep the ISO codes.

**Percent** right after the number, no space: `+66,20%`, `-11,43%`.

**Dates**
- In running text: `5 de dezembro de 2026`
- In tables and compact places: `05/12/2026`
- In chart ranges: `dezembro de 2016`
- The first day of a month in running text: `1º de janeiro`

**Form of address: "você"** (for example "Digite", "Escolha", "você verá").

**Provider times in UTC:** `06/12/2026 07:46 UTC`.

**Gold page opens in grams** (`1 grama de ouro = R$ …`), with the troy ounce
second. The English page opens in troy ounces.

---

## 2. Warnings and notes (read these first)

### The PTAX sentences

The pages never show the PTAX. They only say the rate shown is not the PTAX.
Each sentence must say "is not / may differ", never "is about the same".

| Portuguese | English meaning | Where |
|---|---|---|
| **Não é a PTAX do Banco Central do Brasil.** Esta taxa é calculada a partir das taxas de referência do BCE (o dólar e o real em relação ao euro) e pode ser diferente da PTAX. Se você precisa da taxa oficial no Brasil, consulte a que o Banco Central do Brasil publica; esta página não a mostra. | **This is not Banco Central do Brasil's PTAX.** This rate is computed from ECB reference rates (dollar and real against the euro) and may differ from the PTAX. If you need the official rate in Brazil, look at the one Banco Central do Brasil publishes; this page does not show it. | `/pt/dolar-real/`. The bold sentence is shown under the result, after the warning, never folded; the rest is the first paragraph of the box "O que é esta cotação?", closed by default (task D2-4) |
| **Não é a PTAX do Banco Central do Brasil.** Esta é a taxa de referência que o BCE publica para o real (reais por euro) e pode ser diferente da PTAX. Se você precisa da taxa oficial no Brasil, consulte a que o Banco Central do Brasil publica; esta página não a mostra. | **This is not Banco Central do Brasil's PTAX.** This is the reference rate the ECB publishes for the real (reais per euro) and may differ from the PTAX. If you need the official rate in Brazil, …; this page does not show it. | `/pt/euro-real/`, the same way (task D2-4) |
| Não é a PTAX do Banco Central do Brasil. | Not Banco Central do Brasil's PTAX. | `/pt/`, under the currency list; share images of both currency pages and of the by-year page |
| Esta taxa é calculada a partir das taxas de referência do BCE; não é a PTAX do Banco Central do Brasil e pode ser diferente dela. Esta página não mostra a PTAX. | This rate is computed from ECB reference rates; it is not Banco Central do Brasil's PTAX and may differ from it. This page does not show the PTAX. | `/pt/dolar-real/por-ano/`, under the table |
| A conversão de dólares para reais usa a taxa de referência do BCE, não a PTAX. | The dollar-to-real conversion uses the ECB reference rate, not the PTAX. | `/pt/preco-do-ouro/`, intro |
| …Não é a PTAX do Banco Central do Brasil nem a cotação de um banco. · …e não é a PTAX. · …Não é a PTAX. | …Not the PTAX or a bank's rate. · …and it is not the PTAX. | Meta descriptions (search results) |
| Real e PTAX. O dólar/real deste site é uma taxa cruzada das taxas de referência do BCE, e o euro/real é a taxa de referência que o BCE publica para o real. Nenhum dos dois é a PTAX publicada pelo Banco Central do Brasil, e podem ser diferentes dela. O site não mostra a PTAX. | Real and PTAX. The site's dollar/real is a cross rate of ECB reference rates; the euro/real is the ECB's reference rate for the real. Neither is the PTAX; they may differ from it. The site does not show the PTAX. | `/pt/metodo/`, anchor `#ptax` |

### Other notes

| Portuguese | English meaning | Where |
|---|---|---|
| É a taxa de câmbio de referência diária do Banco Central Europeu (BCE), obtida por meio da Frankfurter API. O BCE a publica uma vez por dia útil, por volta das 16h (horário da Europa Central). **Não é uma cotação de mercado em tempo real nem a taxa de compra ou venda de um banco ou de uma casa de câmbio.** | It is the ECB's daily reference rate, via the Frankfurter API. The ECB publishes it once each business day, around 16:00 CET. **It is not a live market rate, nor a bank's or exchange office's buy or sell rate.** | Both currency pages. The bold sentence is shown under the result, never folded; the rest is in the box "O que é esta cotação?", closed by default (task D2-4) |
| A cotação que você verá em um banco ou em uma casa de câmbio será diferente, e isso é normal: eles acrescentam a própria margem de compra e venda e atualizam as taxas ao longo do dia. Esta página mostra o valor de referência publicado uma vez por dia. | The rate you will see at a bank or exchange office will differ, and that is normal: they add their own buy/sell margin and update their rates during the day. This page shows the reference value published once a day. | Same box (folded) |
| Taxa de referência do BCE, {data}. Não é uma cotação de mercado em tempo real nem a taxa de um banco. | ECB reference rate, {date}. Not a live market rate or a bank's rate. | `/pt/`, under the currency list (when both rates have the same date) |
| Taxa de referência do BCE: dólar/real {data}, euro/real {data}. Não é uma cotação de mercado em tempo real nem a taxa de um banco. | The same, when the two dates differ | `/pt/` |
| Este número é o **valor teórico** do ouro puro a partir do preço à vista. Não é o preço de compra ou venda de uma joalheria, de um banco nem de um comerciante de metais: eles acrescentam a própria margem e, nas joias, a mão de obra e os impostos que se aplicarem. | This figure is the **theoretical value** of pure gold from the spot price. It is not a jeweller's, bank's or bullion dealer's buy or sell price: they add their margin and, for jewellery, labour and any applicable taxes. | `/pt/preco-do-ouro/`, right under the converter result |
| Valor teórico do ouro puro a partir do preço à vista, convertido em reais pela taxa de referência do BCE; não é o preço de uma joalheria, de um banco nem de um comerciante de metais. | Theoretical value of pure gold from the spot price, converted to reais at the ECB reference rate; not a jeweller's, bank's or bullion dealer's price. | `/pt/`, gold section |
| Valor teórico; não é preço de joalheria nem de banco | Theoretical value; not a jeweller's or bank's price | Gold share image |
| Por que não há preços por quilate? / Não damos números para o ouro 18, 14 ou 10 quilates, nem para moedas ou joias. O valor deles depende do teor (a proporção de ouro puro) e da mão de obra; eles não têm um único valor correto. | Why are there no prices by karat? / No figures for 18, 14 or 10 karat gold, coins or jewellery. Their value depends on fineness (share of pure gold) and labour; they have no single correct value. | `/pt/preco-do-ouro/`, anchor `#quilates` |
| Isto compara as taxas de câmbio de duas datas. Não é uma rentabilidade de investimento: não leva em conta a inflação, os juros nem qualquer custo. | This compares the exchange rates of two dates. It is not an investment return: it leaves out inflation, interest and any cost. | Two-dates tool, both currency pages |
| A variação anual compara duas taxas de referência; não é uma rentabilidade de investimento: não leva em conta a inflação, os juros nem os custos. | The yearly change compares two reference rates; it is not an investment return: it leaves out inflation, interest and costs. | `/pt/dolar-real/por-ano/` |
| Se o número sobe, 1 {USD} vale mais {BRL}: isso favorece quem tem {USD}, não quem recebe em {BRL}. | If the figure rises, 1 {USD} is worth more {BRL}: it helps whoever holds {USD}, not whoever is paid in {BRL}. | History table, both currency pages |
| CurrencyVersus · Dados: BCE (via Frankfurter API) e gold-api.com · Apenas para fins informativos; não é recomendação de investimento | CurrencyVersus · Data: ECB (via Frankfurter API) and gold-api.com · For information only; not investment advice | Footer, every Portuguese page |
| Não foi possível obter dados novos; são mostrados os valores salvos. | Newer data could not be fetched; saved values are shown. | Any page, when a data check fails |

---

## 3. Shared parts (on several pages)

### Header, trail, footer

| Portuguese | English | Where |
|---|---|---|
| Moedas · Ouro · Método | Currencies · Gold · Method | Menu. Moedas → `/pt/#moedas`, Ouro → `/pt/#ouro` |
| English · Türkçe · Español | Links to the other versions, each named in its own language | In the language button at the end of the menu (task D2-1), only where an equivalent exists |
| Idioma PT | Language PT: the language button, last in the menu; the word shows from 640 px, the code always | Every page with a version in another language (task D2-1; written by Claude, not reviewed) |
| CurrencyVersus, página inicial | CurrencyVersus, home page | Screen-reader name of the logo, which leads to `/pt/` (task D2-1; written by Claude, not reviewed) |
| Menu | Menu: the menu button below 430 px; it holds the menu links and the language versions | Every page, on screens narrower than 430 px (task C1-2, threshold from task C1 ek-4; written by Claude, not reviewed) |
| Menu principal | Main menu | Name of the menu for screen readers |
| Trilha de navegação | Breadcrumb | Name of the trail for screen readers |
| Início › {página} | Home › {page} | Trail. By-year page: Início › Dólar/real › Por ano |
| Páginas em português | Pages in Portuguese | Heading of the list of the other Portuguese pages, bottom of every page except `/pt/` |
| Dólar/real · Euro/real · Preço do ouro · Método | Page names in that list and in the trail | |
| De onde vêm os números e como são calculados | Where the figures come from and how they are calculated | Footer link to `/pt/metodo/` |

### Converter (both currency pages)

| Portuguese | English | Where |
|---|---|---|
| Conversor | Converter | Name of the section for screen readers |
| Valor ({USD}) | Amount ({USD}) | Input label |
| Inverter a direção: {BRL} → {USD} | Swap direction | Swap button, for screen readers |
| {1} {USD} = / {R$ 5,70} | Result | Result |
| US$ 1 = R$ 5,7035 · R$ 1 = US$ 0,17533 | Rate line, both directions | Under the result |
| O que é esta cotação? | What is this rate? | Box heading (texts in section 2) |
| Referência diária do BCE · {18 de dezembro de 2026} | ECB daily reference rate · {date} | One line right under the result, both currency pages: where the figure comes from and its date. Kept short so it fits one line at 390 px with the longest month (task D2-4; written by Claude, not reviewed) |
| Comparar duas datas | Compare two dates | Link under the warning, down to the two-dates tool on the same page, both currency pages (task D2-4; written by Claude, not reviewed) |
| Data da cotação: {04/12/2026} | Rate date | End of that box |
| Digite um valor positivo. | Enter a positive amount. | Input error |
| Use a vírgula (,) para os decimais, por exemplo 1,5 | Use the comma for decimals, e.g. 1,5 | Input error when "1.5" is typed |
| Digite um número, por exemplo 100 ou 1,5 | Enter a number, e.g. 100 or 1,5 | Input error |
| O valor é grande demais (máximo 1.000.000.000.000.000). | The amount is too large (at most …). | Input error |
| = {US$ 1.000} | = {US$ 1,000}: the amount as the page read it | Under the amount field (task D1-2; written by Claude, not reviewed) |
| Qual valor você quis digitar? · {US$ 1} · {US$ 1.000} | Which amount did you mean? and the two choices | When "1,000" or "1.000" is typed (task D1-2; not reviewed) |
| Nesta página, escreva assim: {1.234,56} | On this page, write it like this: … | Input error when a number is written in another format, e.g. "1,234.56" (task D1-2; not reviewed) |
| = {1.000} gramas · = {1} grama · = {R$ 1.000} · Qual valor você quis digitar? · {1} grama · {1.000} gramas | = 1,000 grams …: the weight or value as the page read it, and the same question | Gold page converter `/pt/preco-do-ouro/`, under the field typed in (task D1b-2; written by Claude, not reviewed) |

### Chart (both currency pages)

| Portuguese | English | Where |
|---|---|---|
| Evolução da cotação {USD}/{BRL} | {USD}/{BRL} rate over time | Chart heading |
| Período do gráfico | Chart period | Tab list name |
| 1 mês · 3 meses · 6 meses · 1 ano · 3 anos · 5 anos · 10 anos | 1 month … 10 years | Tabs |
| Variação · Mínima · Máxima | Change · Low · High | Under the chart |
| alta · queda · sem variação | up · down · unchanged | Read by screen readers after each percentage |
| Dados disponíveis só a partir de {13/01/2000} | Data only from {date} | When the period starts before the data |
| A linha usa {122} observações diárias / semanais / mensais / {n} observações, uma a cada dois (três) dias úteis. A mínima e a máxima são os valores extremos das taxas de referência diárias do período, não níveis intradiários. | The line uses {n} daily / weekly / monthly observations / one every two (three) business days. Low and high are the extremes of the period's daily reference rates, not intraday levels. | Under the chart |
| {USD/BRL} subiu / caiu / não mudou de {3,4318} para {5,7035} entre {dezembro de 2016} e {dezembro de 2026}; variação de {+66,20%} | {pair} rose / fell / did not change from … to … between … and …; change of … | Chart description for screen readers |
| {USD/BRL}: sem dados para este período | No data for this period | Same, without data |
| Gráfico até {16/12/2026} · Cotação atual: {18/12/2026} | Chart to {date} · Current rate {date} | Under the chart, only when the current rate is newer than the chart's last day and could not be added to it (task D1-1; written by Claude, not reviewed) |

### Two dates tool (both currency pages)

| Portuguese | English | Where |
|---|---|---|
| O mesmo valor em duas datas | The same amount on two dates | Heading |
| Valor ({USD}) | Amount | Input |
| Primeira data · Segunda data | First date · Second date | Date fields |
| Escolha uma data entre {4 de janeiro de 1999} e {5 de dezembro de 2026}. | Pick a date between … and … | Under the date fields |
| Hoje: a taxa de referência do BCE mais recente. | Today: the latest ECB reference rate. | Second date hint |
| Voltar para hoje | Back to today | Button |
| Hoje (BCE {04/12/2026}) | Today (ECB {date}) | Card label |
| Não foi possível carregar a taxa desta data. Tente novamente. | The rate for this date could not be loaded. Please try again. | Error |
| O dia {21 de novembro de 2026} caiu em um sábado; por isso é usada a última publicação anterior, de {20 de novembro de 2026}. | {date} fell on a Saturday; so the last publication before it, of {date}, is used. | Weekend note (also "domingo") |
| O dia {25 de dezembro de 2026} foi um dia sem publicação do BCE (feriado); por isso é usada a última publicação anterior, de {24 de dezembro de 2026}. | {date} was a day without an ECB publication (holiday); so … | Holiday note |
| {US$ 100} equivaliam a {R$ 343,18} em {6 de dezembro de 2016} e a {R$ 570,35} em {4 de dezembro de 2026} (taxas de referência do BCE). | {US$ 100} were worth … on … and … on … (ECB reference rates). | The comparison sentence |
| Copiar a frase · Copiado. · Não foi possível copiar; você pode selecionar a frase e copiá-la. | Copy the sentence · Copied. · Could not copy; you can select the sentence and copy it. | Copy button and its messages |
| Compartilhar esta comparação | Share this comparison | Share button |
| Link copiado. Ele não leva datas: abrirá com as datas padrão da página, que mudam com a data de hoje. | Link copied. It carries no dates: it opens with the page's default dates, which move with today. | After sharing, when neither date was changed (task D1-3; written by Claude, not reviewed) |
| Link copiado. As duas datas ficam fixas no link. | Link copied. Both dates are fixed in the link. | After sharing, two fixed dates |
| Não foi possível copiar; o link está na barra de endereço. | Could not copy; the link is in the address bar. | Share error |
| Aberto a partir de um link compartilhado. O link não fixa a segunda data: ela é a padrão da página, a taxa de referência do BCE de hoje, então o segundo valor pode ser diferente do que viu quem enviou o link. | Opened from a shared link. The link does not fix the second date: it is the page's default, today's ECB reference rate, so the second value can differ from what the sender saw. | Opened from a link that fixes only the first date (task D1-3; written by Claude, not reviewed) |
| Aberto a partir de um link compartilhado. O link não fixa a primeira data: ela é a padrão da página e muda com a data de hoje, então o primeiro valor pode ser diferente do que viu quem enviou o link. | Opened from a shared link. The link does not fix the first date: it is the page's default, which moves with today, so the first value can differ from what the sender saw. | Opened from a link that fixes only the second date (task D1-3; written by Claude, not reviewed) |
| Aberto a partir de um link compartilhado sem datas: as duas datas são as padrão da página e mudam com a data de hoje, então os valores podem ser diferentes dos que viu quem enviou o link. | Opened from a shared link without dates: both dates are the page's defaults, which move with today, so the values can differ from what the sender saw. | Opened from a link without dates (task D1-3; written by Claude, not reviewed) |
| Padrão (muda com a data de hoje) | Default (moves with today) | Under a date the opened link did not fix (task D1-3; written by Claude, not reviewed) |
| Incluir o valor | Include the amount | Checkbox next to the share button, off by default: the link carries the amount only when ticked (task D1-5; written by Claude, not reviewed) |
| Os dados deste par começam em {13 de janeiro de 2000}. A data anterior do link não foi usada. | This pair's data starts on {date}. The link's earlier date was not used. | Opened from a link with a date before the pair's first ECB rate (task D1-4; written by Claude, not reviewed) |
| Os dados da lira turca cobrem o período posterior à troca de moeda de 1º de janeiro de 2005. | Turkish lira data covers the period after the currency change of 1 January 2005. | Only on TRY pairs (none in this language yet): under a first date before 2005, and in the shared-link note (task D1-4; written by Claude, not reviewed) |
| Aberto a partir de um link compartilhado: as duas datas são fixas; os dois valores são as taxas de referência do BCE desses dias e não mudam. | Opened from a shared link: both dates fixed; both values are those days' ECB reference rates and do not change. | Same, two fixed dates |
| As partes inválidas do link foram ignoradas ({valor, período, primeira data, segunda data}). | The invalid parts of the link were ignored ({…}). | Appended when needed |
| As configurações deste link não eram válidas; a página foi aberta com as configurações padrão. | This link's settings were not valid; the page opened with its default settings. | Shared link entirely invalid |

### History table (both currency pages)

| Portuguese | English | Where |
|---|---|---|
| {USD}/{BRL}: comparação com datas anteriores | {pair}: comparison with earlier dates | Heading |
| Período · Na época · Dia usado · Variação | Period · Then · Used day · Change | Columns |
| Agora: US$ 1 = R$ 5,7035 (taxa de referência do BCE, {04/12/2026}) | Now: … (ECB reference rate, {date}) | Above the table |
| pedido: {dd/mm/aaaa} | requested: {date} | Under the used day, when another was asked for |
| dados só a partir de {dd/mm/aaaa} | data only from {date} | Row without full data |
| "Na época" é a taxa de referência diária do BCE publicada no dia em que o período começa ou no último dia útil anterior (não é um nível intradiário). "pedido" indica a data solicitada quando ela caiu em fim de semana ou feriado e não teve taxa. | "Then" is the ECB daily reference rate published on the day the period starts or the last business day before (not an intraday level). "requested" shows the date asked for when it fell on a weekend or holiday and had no rate. | Footnote |

---

## 4. Page by page

### `/pt/` (home)

| Portuguese | English | Where |
|---|---|---|
| Dólar, euro e preço do ouro em reais \| CurrencyVersus | Dollar, euro and gold price in reais | `<title>` |
| Dólar/real e euro/real pela taxa de referência do Banco Central Europeu, e o preço do ouro à vista por grama e por onça troy em reais. Não são cotações de mercado em tempo real, de bancos nem preços de joalherias, e não é a PTAX. | Dollar/real and euro/real at the ECB reference rate, and the spot gold price per gram and per troy ounce in reais. Not live market rates, bank rates or jewellers' prices, and not the PTAX. | Meta description |
| Dólar, euro e ouro | Dollar, euro and gold | H1 |
| O dólar e o euro em reais pela taxa de referência diária do Banco Central Europeu; o ouro pelo preço à vista, convertido em reais. | The dollar and euro in reais at the ECB daily reference rate; gold at its spot price, converted to reais. | Intro |
| Moedas | Currencies | Section heading |
| Dólar/real — US$ 1 = R$ {5,7035} | Card | |
| Euro/real — € 1 = R$ {6,1604} | Card | |
| Ouro | Gold | Section heading |
| Preço do ouro — 1 grama de ouro = R$ {695,93} | Card | |
| Horário do preço (informado pelo fornecedor): {06/12/2026 07:46 UTC} · Fonte: gold-api.com | Price time (as reported by the provider) · Source | Under the gold card |
| Por ano | By year | Heading |
| O dólar/real por ano: fechamento, média, mínima e máxima | The dollar/real by year: year-end, average, low and high | Link |
| Método: de onde vêm os números e como são calculados | Method: where the figures come from and how they are calculated | Link |

Notes and warnings on this page: section 2.

### `/pt/dolar-real/`

| Portuguese | English | Where |
|---|---|---|
| Cotação do dólar em reais: taxa de referência do BCE \| CurrencyVersus | Dollar in reais: ECB reference rate | `<title>` |
| Quantos reais vale 1 dólar americano, calculado a partir das taxas de referência diárias do Banco Central Europeu (BCE); gráfico de 1 mês a 10 anos e comparação entre duas datas. Não é a PTAX do Banco Central do Brasil nem a cotação de um banco. | How many reais 1 US dollar is worth, computed from the ECB daily reference rates; chart from 1 month to 10 years and a two-date comparison. Not the PTAX or a bank's rate. | Meta description |
| Dólar / real: taxa de referência | Dollar / real: reference rate | H1 |
| Quantos reais vale 1 dólar americano, calculado a partir das taxas de referência diárias do Banco Central Europeu. | How many reais 1 US dollar is worth, computed from the ECB daily reference rates. | Intro |
| O dólar/real por ano: taxa de fechamento de cada ano, média, mínima e máxima | The dollar/real by year: each year's year-end rate, average, low and high | Link under the history table |

The PTAX note is in section 2. Converter, box, chart, two dates and table are
in section 3.

### `/pt/euro-real/`

| Portuguese | English | Where |
|---|---|---|
| Cotação do euro em reais: taxa de referência do BCE \| CurrencyVersus | Euro in reais: ECB reference rate | `<title>` |
| Quantos reais vale 1 euro segundo a taxa de referência diária do Banco Central Europeu (BCE); gráfico de 1 mês a 10 anos e comparação entre duas datas. Não é a PTAX do Banco Central do Brasil nem a cotação de um banco. | How many reais 1 euro is worth at the ECB daily reference rate; chart and two-date comparison. Not the PTAX or a bank's rate. | Meta description |
| Euro / real: taxa de referência | Euro / real: reference rate | H1 |
| Quantos reais vale 1 euro, segundo a taxa de referência diária do Banco Central Europeu. | How many reais 1 euro is worth, at the ECB daily reference rate. | Intro |

The PTAX note is in section 2. This page has no by-year link (there is no
euro/real by-year page).

### `/pt/preco-do-ouro/`

| Portuguese | English | Where |
|---|---|---|
| Preço do ouro hoje em reais: grama e onça troy \| CurrencyVersus | Gold price today in reais: gram and troy ounce | `<title>` |
| Preço à vista do ouro em reais por grama e por onça troy: preço da gold-api.com em dólares, convertido pela taxa de referência do BCE. Valor teórico do ouro puro: não é o preço de uma joalheria, de um banco nem de um comerciante de metais. | Spot gold price in reais per gram and per troy ounce: gold-api.com's dollar price converted at the ECB reference rate. Theoretical value of pure gold: not a jeweller's, bank's or bullion dealer's price. | Meta description |
| Preço do ouro: grama e onça troy em reais | Gold price: gram and troy ounce in reais | H1 |
| O preço à vista do ouro convertido em reais (R$). 1 onça troy = 31,1035 gramas. A conversão de dólares para reais usa a taxa de referência do BCE, não a PTAX. | The spot gold price converted to reais. 1 troy ounce = 31.1035 grams. The dollar-to-real conversion uses the ECB reference rate, not the PTAX. | Intro |
| Valor do ouro pelo peso (R$) | Value of gold by weight (R$) | Converter heading |
| Unidade · onça troy · grama · kg · onça (28,35 g) | Unit · troy ounce · gram · kg · ounce (28.35 g) | Unit choice (grama is selected first) |
| Peso ({grama}) · Valor (R$) | Weight ({unit}) · Value (R$) | Fields |
| {1} grama de ouro = R$ {695,93} · {2,5} gramas de ouro = … · 1 quilograma de ouro = … · {n} onças troy de ouro = … · {n} onças avoirdupois de ouro = … | Result sentence, singular for exactly 1 | Converter result |
| A onça troy (31,1035 g) é a unidade padrão dos metais preciosos; não é a onça de 28,35 g usada para alimentos. | The troy ounce is the standard unit for precious metals; not the 28.35 g food ounce. | Under the converter |
| Você escolheu a onça avoirdupois (28,3495 g), a usada para alimentos. | You chose the avoirdupois ounce, the one used for food. | When that unit is chosen |
| 1 grama de ouro = R$ {695,93} · 1 onça troy de ouro = R$ {21.646} | Price per unit (list) | Under the converter |
| Horário do preço (informado pelo fornecedor): {…} · Fonte: gold-api.com | Price time (as reported by the provider) · Source | Under the list |
| Conversão de dólar para real: taxa de referência do BCE, {04/12/2026} | Dollar-to-real conversion: ECB reference rate, {date} | Under the list |

The theoretical-value note and the karat section are in section 2.

### `/pt/dolar-real/por-ano/`

| Portuguese | English | Where |
|---|---|---|
| Dólar/real por ano (2000–2026): fechamento, média, mínima e máxima | Dollar/real by year (2000–2026): year-end, average, low and high | `<title>` |
| O dólar/real de cada ano desde 2000, a partir das taxas de referência diárias do Banco Central Europeu: taxa de fechamento, média anual, mínima e máxima com as datas, e variação em relação ao fechamento do ano anterior. Também em arquivo CSV. Não é a PTAX. | The dollar/real for every year since 2000, from the ECB daily reference rates: year-end rate, yearly average, low and high with their dates, and the change from the previous year-end. Also as a CSV file. Not the PTAX. | Meta description |
| Dólar/real por ano | Dollar/real by year | H1 |
| Taxa de fechamento de cada ano, média anual, mínima e máxima do dólar/real desde 2000, a partir das taxas de referência diárias do Banco Central Europeu (BCE). O ano em curso vai até o último dia de publicação. | Year-end rate, yearly average, low and high of the dollar/real since 2000, from the ECB daily reference rates. The current year runs to the latest publication day. | Intro |
| Taxas de fechamento do ano (2000–2026) | Year-end rates (2000–2026) | Chart heading |
| Taxas de fechamento do ano do dólar/real, 2000–2026: de {…} a {…} | Year-end rates …: from … to … | Chart description for screen readers |
| Cada ponto é a taxa do último dia de publicação do BCE naquele ano; o último ponto é a taxa mais recente, de {4 de dezembro de 2026}. | Each point is the rate on the year's last ECB publication day; the last point is the latest rate, of {date}. | Under the chart |
| Ano a ano | Year by year | Table heading |
| Os números são 1 USD em BRL (taxa de referência do BCE). A variação é em relação ao fechamento do ano anterior. | Figures are 1 USD in BRL (ECB reference rate). The change is from the previous year-end. | Above the table |
| Ano · Fechamento · Média · Mínima · Máxima · Variação | Year · Year-end · Average · Low · High · Change | Columns |
| até {04/12/2026} · desde {13/01/2000} | to {date} (current year) · from {date} (first year) | Under the year |
| Baixar a tabela em CSV (ponto como separador decimal, datas AAAA-MM-DD) | Download the table as CSV (dot as decimal separator, YYYY-MM-DD dates) | Link |
| Como são calculados: a partir das taxas de referência diárias do euro que o BCE publica nos dias úteis; não são níveis de mercado intradiários. A taxa dólar/real de um dia é o quociente das taxas das duas moedas em relação ao euro. A taxa de fechamento é a do último dia de publicação do ano (o último antes de 31 de dezembro, se esse dia cair em fim de semana ou feriado). A média é a média aritmética das taxas diárias do ano. A mínima e a máxima são a taxa diária mais baixa e a mais alta do ano. Nos fins de semana e feriados do BCE não há publicação, e esses dias não entram no cálculo. Os números só são arredondados na exibição, sem mais algarismos significativos do que o BCE publicou naquele ano. | How they are calculated (same content as the English page's method note) | Under the table |
| Método | Method | Link to `/pt/metodo/#por-ano` |
| Fonte: Banco Central Europeu (via Frankfurter API) · Última taxa: {04/12/2026} | Source … · Latest rate: {date} | Bottom |
| O dólar/real hoje: conversor, gráfico e comparação com datas anteriores | The dollar/real today: converter, chart and comparison with earlier dates | Link back to `/pt/dolar-real/` |

The warning sentence and the PTAX sentence are in section 2. The figures of
the years 2000–2002 show fewer digits: the ECB published the real with fewer
significant digits then, and the site does not add any.

### `/pt/metodo/`

| Portuguese | English | Where |
|---|---|---|
| Método: de onde vêm as cotações e os preços \| CurrencyVersus | Method: where the rates and prices come from | `<title>` |
| De onde vêm e como são calculadas as taxas de câmbio (taxas de referência do BCE, taxas cruzadas) e os preços do ouro (preço à vista, onça troy) do CurrencyVersus; por que a cotação do banco e o preço da joalheria são diferentes; como avisar sobre um erro. | Where CurrencyVersus' rates and gold prices come from and how they are calculated; why the bank's rate and the jeweller's price differ; how to report an error. | Meta description |
| De onde vêm as cotações e os preços? | Where do the rates and prices come from? | H1 |
| O que é cada número do CurrencyVersus, de onde vem e como é calculado. | What each figure is, where it comes from, how it is calculated. | Intro |
| **Taxas de câmbio** | Exchange rates | Section `#taxas` |
| As taxas são as taxas de referência do euro do Banco Central Europeu (BCE), obtidas por meio da Frankfurter API. O BCE as publica uma vez por dia útil, por volta das 16h (horário da Europa Central). Nos fins de semana e feriados do BCE elas não mudam; a página mostra então a última taxa publicada, com a data. | The ECB's euro reference rates via the Frankfurter API, published once each business day around 16:00 CET; unchanged on weekends and ECB holidays, when the page shows the last published rate with its date. | |
| São taxas de referência, não cotações de mercado em tempo real: não se movem ao longo do dia, e um banco ou uma empresa de cartões que opere nesse mesmo momento pode informar outro número. | Reference rates, not live market prices: they do not move during the day; a bank or card company dealing at the same moment may give another figure. | |
| Taxa cruzada. O BCE publica cada moeda só em relação ao euro. Para outro par, como o dólar/real, o site divide as duas taxas em relação ao euro do mesmo dia (reais por euro ÷ dólares por euro). As duas direções de um par saem dos mesmos dois números publicados, então o dólar/real e o real/dólar são exatamente inversos. Os resultados só são arredondados na exibição, sem mais algarismos significativos do que as taxas do BCE de que saem. | Cross rate (the English page's paragraph, with dollar/real as the example) | |
| Valor médio. Os números ficam entre os preços de compra e de venda. Não incluem a margem do banco nem as tarifas de transferências ou cartões; a cotação que oferecerem a você será diferente. | Mid value. Between buy and sell prices; no bank margin, transfer or card fees; the rate you are offered will differ. | |
| Real e PTAX. … | (section 2) | Anchor `#ptax` |
| **Ouro e outros metais preciosos** | Gold and other precious metals | Section `#ouro` |
| Os preços dos metais preciosos são preços à vista da gold-api.com, em dólares americanos por onça troy. O fornecedor usa os códigos XAU (ouro), XAG (prata), XPT (platina) e XPD (paládio); a norma ISO 4217 define esses códigos como uma onça troy do metal. Cada página mostra o horário de atualização informado pelo fornecedor; pode ser o momento em que o fornecedor verificou o preço pela última vez, não o da última operação. | Spot prices from gold-api.com, USD per troy ounce; codes XAU, XAG, XPT, XPD (ISO 4217: one troy ounce of the metal); the provider's update time may be its last check, not the last trade. | |
| Em reais. O preço em reais é o preço em dólares multiplicado pela taxa de referência do BCE de dólar para real, com a data dessa taxa indicada na página. | In reais. The real price is the dollar price times the ECB dollar-to-real reference rate, with that rate's date shown on the page. | Portuguese page only |
| Unidades. Os metais preciosos são cotados por onça troy (31,1034768 g). A onça usada para alimentos é a onça avoirdupois (28,349523125 g), mais leve. Os conversores das páginas de metais também funcionam em gramas e quilogramas; as duas onças são definições exatas. | Units (the English page's paragraph) | |
| Valor à vista, não preço de loja. Os números são o valor teórico do metal puro a partir do preço à vista. O site não calcula valores por quilate (teor). | Spot value, not a shop price. Theoretical value of the pure metal; no karat values. | |
| O site não tem preços históricos de nenhum metal; as páginas de metais mostram só o preço atual. | No historical metal prices; only the current price. | |
| **Dados históricos** | Historical data | Section `#historico` |
| As taxas históricas são as mesmas taxas de referência diárias do BCE. A ferramenta de duas datas das páginas com gráfico aceita qualquer data desde 4 de janeiro de 1999, a primeira taxa de referência do BCE. Para o real, o BCE publica taxas desde 13 de janeiro de 2000. | Historical rates are the same ECB daily reference rates; the two-dates tool accepts any date from 4 January 1999, the first ECB reference rate. For the real, the ECB publishes rates from 13 January 2000. | |
| Se a data pedida cair em fim de semana ou feriado, é usada a taxa do último dia útil anterior, e esse dia aparece junto à data pedida. | Weekend/holiday rule | |
| Nas páginas com gráfico, a linha é desenhada com uma amostra das taxas diárias: | On chart pages the line is drawn from a sample of daily rates: | |
| 1 mês: todos os dias úteis · 3 meses: um a cada dois dias úteis · 6 meses: um a cada três dias úteis · 1 ano: uma taxa por semana · 3, 5 e 10 anos: uma taxa por mês | Sampling per period (generated from the code) | List |
| A mínima e a máxima são a taxa de referência diária mais baixa e a mais alta do período. Podem cair em um dia que a linha amostrada não desenha, então podem ficar um pouco fora da linha. Não são níveis intradiários. | Low and high explanation | |
| A variação percentual compara duas taxas de referência. Não é uma rentabilidade de investimento: não leva em conta a inflação, os juros nem qualquer custo. | Percentage change is not an investment return | |
| As páginas por ano dão, para cada ano desde a primeira taxa do BCE de um par, a taxa de fechamento (…), a média anual (…) e a taxa diária mais baixa e a mais alta do ano, com as datas. A variação anual compara a taxa de fechamento com a do fechamento do ano anterior. O ano em curso vai de 1º de janeiro até o último dia de publicação e é indicado assim. Os números só são arredondados na exibição, sem mais algarismos significativos do que o BCE publicou naquele ano; os mesmos números podem ser baixados em um arquivo CSV. | The by-year paragraph (anchor `#por-ano`) | Linked from the by-year page |
| **Por que a cotação do banco e o preço do ouro na joalheria são diferentes?** | Why do the bank's rate and the jeweller's gold price differ? | Section `#diferencas` |
| Bancos e casas de câmbio. Um banco ou uma casa de câmbio compra moeda estrangeira por um preço e a vende por outro, mais alto; a diferença (o spread) é a receita deles. Eles atualizam as cotações ao longo do dia conforme o mercado, enquanto a taxa de referência do BCE é fixada uma vez por dia. Em transferências e pagamentos com cartão podem entrar tarifas e impostos. Por isso as taxas de compra e venda do seu banco são diferentes do valor de referência deste site. | Banks and exchange offices: mechanism, no figures. "e impostos" (and taxes) is added to the English text: in Brazil card and transfer payments abroad carry a tax. The tax is not named and no rate is given. | |
| Joalherias, bancos e comerciantes de metais. O preço à vista é o valor do ouro puro no mercado atacadista. Joalherias, bancos e comerciantes acrescentam a própria margem de compra e venda. Nas joias entra a mão de obra; a maioria não é de ouro puro, mas de uma liga, então contém menos ouro puro do que o seu peso. Quando for o caso, também entram impostos. | Jewellers, banks and dealers: mechanism, no figures | |
| Essas diferenças são normais. Este site mostra valores de referência; não mostra o preço de um banco nem de uma joalheria. | These differences are normal; the site shows reference values, not a bank's or jeweller's price. | |
| **Avisar sobre um erro** | Report an error | Section `#erros` |
| Se um número parecer errado, abra uma issue em github.com/mangdasire1/currencyversus/issues. Ajuda informar o endereço da página, o número que você viu, o que esperava e de onde o tirou, e a data e a hora em que olhou (com o fuso horário). | If a figure looks wrong, open an issue at …; include the page address, the figure seen, the one expected and its source, and the date and time (with time zone). | |
| Todos os pares de moedas estão na página de moedas em inglês, e todas as páginas de metais, na página de metais em inglês. | All currency pairs are on the English currencies page, all metal pages on the English metals page. | Links to `/currencies/`, `/metals/` |

---

## 5. Share images (1200×630, one per page)

| Portuguese | English | Image |
|---|---|---|
| Taxa de câmbio · Dólar / real · USD / BRL · US$ 1 = R$ {…} | Exchange rate · title · codes · figure | `/pt/dolar-real/share.png` |
| Taxa de câmbio · Euro / real · EUR / BRL · € 1 = R$ {…} | Same | `/pt/euro-real/share.png` |
| Variação do {USD/BRL} em 10 anos: {…} | Change of {pair} over 10 years | Both currency images |
| {dezembro de 2016} – {dezembro de 2026} | Range of the 10-year line | Both currency images |
| Taxa de referência do BCE, {04/12/2026} | ECB reference rate, {date} | Both currency images |
| Não é a PTAX do Banco Central do Brasil | Not Banco Central do Brasil's PTAX | Both currency images and the by-year image |
| Fonte: Banco Central Europeu (via Frankfurter API) | Source | Currency and by-year images |
| Preço do ouro (R$) · Preço do ouro · XAU / BRL · 1 grama de ouro = R$ {…} | Gold price (R$) · title · codes · figure | `/pt/preco-do-ouro/share.png` |
| Horário do preço {06/12/2026 07:46 UTC} (fornecedor) · Preço à vista | Price time (provider) · Spot price (when there is no time) | Gold image |
| Convertido pela taxa de referência do BCE de {04/12/2026} | Converted at the ECB reference rate of {date} | Gold image |
| Fontes: gold-api.com, Banco Central Europeu | Sources | Gold image |
| Português · Dólar, euro e ouro · Dólar/real · Euro/real · Preço do ouro · Não são cotações de bancos nem preços de joalherias · Fontes: Banco Central Europeu, gold-api.com | Home image: label, title, list, note, sources | `/pt/share.png` |
| Método · De onde vêm as cotações e os preços? · Taxas de referência do BCE · preços à vista da gold-api.com · Taxas cruzadas, onça troy, dados históricos, aviso de erros · Por que a cotação do banco e o preço da joalheria são diferentes? | Method image | `/pt/metodo/share.png` |
| Taxa de câmbio por ano · Dólar/real por ano · USD / BRL · 2000 – 2026 · Taxas de referência do BCE no fechamento de cada ano; última taxa {04/12/2026} | By-year image | `/pt/dolar-real/por-ano/share.png` |

Alt texts of the images (`og:image:alt`):
- Currency images: "{Título} ({par}): {cifra}, {variação} em 10 anos, taxa de
  referência do BCE de {data}. Não é a PTAX do Banco Central do Brasil.
  CurrencyVersus"
- Gold image: "Preço do ouro: {cifra}, horário do fornecedor {hora}. Valor
  teórico a partir do preço à vista; não é preço de joalheria, de banco nem de
  comerciante de metais. CurrencyVersus"
- Home image: "Dólar/real, euro/real e preço do ouro: páginas em português com
  taxas de referência e preços à vista. CurrencyVersus"
- Method image: "Método: de onde vêm e como são calculadas as taxas de câmbio e
  os preços do ouro do CurrencyVersus. CurrencyVersus"
- By-year image: "Dólar/real por ano (USD/BRL): taxas de referência do BCE no
  fechamento de cada ano, 2000–2026, última taxa {data}. CurrencyVersus"

---

## 6. Questions for the editor

1. **The PTAX sentences** (section 2). Are they clear that the page's rate is
   not the PTAX and may differ from it, without suggesting it is close to it?
2. **"cotação" and "taxa"** used side by side (section 1). Natural, or should
   one word be used throughout?
3. **Symbols in front** (`US$ 1 = R$ 5,7035`, `€ 1 = R$ 6,1604`). Is "€ 1"
   natural in Brazil, or should the euro keep its code ("EUR 1")?
4. **"você"** throughout, with imperatives like "Digite", "Escolha", "consulte".
5. **"preço à vista"** for "spot price". Would "preço spot" read more
   naturally?
6. **"margem" and "spread"**: the method page uses "spread" once, in brackets;
   elsewhere "margem de compra e venda". Keep both?
7. **"e impostos"** in the banks paragraph of the method page. It is a general
   mention, with no tax named and no rate. Is it accurate and enough?
8. **"comerciante de metais"** for "bullion dealer".
9. **"Trilha de navegação"** as the screen-reader name of the breadcrumb.

## Added on 2026-12-24 (task E1): footer links — not reviewed

Two links in every Portuguese page's footer, to the English About and Privacy pages
(no Portuguese version of those pages yet): “Sobre (em inglês)”, “Privacidade (em inglês)”; the list's name for screen readers: “Sobre este site”.
