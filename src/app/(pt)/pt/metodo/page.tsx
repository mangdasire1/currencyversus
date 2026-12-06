import type { Metadata } from "next"
import Link from "next/link"
import { PtPageShell } from "@/components/pt/PtPageShell"
import { ptPageMetadata } from "@/lib/pt-metadata"
import { CHART_PERIODS } from "@/lib/history"
import type { ChartSampling } from "@/lib/history"
import { GRAMS_PER_TROY_OUNCE, GRAMS_PER_AVOIRDUPOIS_OUNCE } from "@/lib/metal-units"
import { ptNumber, ptDateLong } from "@/lib/format-pt"
import { PT_PERIOD_SHORT } from "@/lib/pilot-format-pt"
import { PV, MONO, SANS } from "@/components/pilot/palette"

// Portuguese counterpart of /method/ (task C7-2): the same facts in
// Portuguese, a note on Banco Central do Brasil's PTAX, and a section on why
// a bank's rate and a jeweller's gold price differ (mechanism, no figures).
// Every number is a definition or comes from the code it describes
// (CHART_PERIODS, the unit constants).
const PATH = "/pt/metodo/"
const TITLE = "Método: de onde vêm as cotações e os preços | CurrencyVersus"
const DESCRIPTION =
  "De onde vêm e como são calculadas as taxas de câmbio (taxas de referência do BCE, taxas cruzadas) e os preços do ouro (preço à vista, onça troy) do CurrencyVersus; por que a cotação do banco e o preço da joalheria são diferentes; como avisar sobre um erro."
const ISSUES_URL = "https://github.com/mangdasire1/currencyversus/issues"
const FIRST_ECB_RATE = "1999-01-04"
const FIRST_ECB_BRL = "2000-01-13" // first day of the ECB's BRL series (the USD/BRL by-year page starts there)

export async function generateMetadata(): Promise<Metadata> {
  return ptPageMetadata(PATH, TITLE, DESCRIPTION)
}

const SAMPLING_PT: Record<ChartSampling, string> = {
  daily: "todos os dias úteis",
  "every-2nd-business-day": "um a cada dois dias úteis",
  "every-3rd-business-day": "um a cada três dias úteis",
  weekly: "uma taxa por semana",
  monthly: "uma taxa por mês",
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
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

const strong = { color: PV.text }
const link = { color: PV.accentText }

export default function Page() {
  return (
    <PtPageShell path={PATH} title="De onde vêm as cotações e os preços?">
      <p className="text-[15px] leading-relaxed -mt-4" style={{ color: PV.dim }}>
        O que é cada número do CurrencyVersus, de onde vem e como é calculado.
      </p>

      <Section id="taxas" title="Taxas de câmbio">
        <p>
          As taxas são as taxas de referência do euro do Banco Central Europeu (BCE), obtidas por meio da Frankfurter API. O BCE as
          publica uma vez por dia útil, por volta das 16h (horário da Europa Central). Nos fins de semana e feriados do BCE elas não
          mudam; a página mostra então a última taxa publicada, com a data.
        </p>
        <p>
          São taxas de referência, não cotações de mercado em tempo real: não se movem ao longo do dia, e um banco ou uma empresa de
          cartões que opere nesse mesmo momento pode informar outro número.
        </p>
        <p>
          <strong style={strong}>Taxa cruzada.</strong> O BCE publica cada moeda só em relação ao euro. Para outro par, como o
          dólar/real, o site divide as duas taxas em relação ao euro do mesmo dia (reais por euro ÷ dólares por euro). As duas
          direções de um par saem dos mesmos dois números publicados, então o dólar/real e o real/dólar são exatamente inversos. Os
          resultados só são arredondados na exibição, sem mais algarismos significativos do que as taxas do BCE de que saem.
        </p>
        <p>
          <strong style={strong}>Valor médio.</strong> Os números ficam entre os preços de compra e de venda. Não incluem a margem
          do banco nem as tarifas de transferências ou cartões; a cotação que oferecerem a você será diferente.
        </p>
        <p id="ptax">
          <strong style={strong}>Real e PTAX.</strong> O dólar/real deste site é uma taxa cruzada das taxas de referência do BCE, e
          o euro/real é a taxa de referência que o BCE publica para o real. Nenhum dos dois é a PTAX publicada pelo Banco Central
          do Brasil, e podem ser diferentes dela. O site não mostra a PTAX.
        </p>
      </Section>

      <Section id="ouro" title="Ouro e outros metais preciosos">
        <p>
          Os preços dos metais preciosos são preços à vista da gold-api.com, em dólares americanos por onça troy. O fornecedor usa
          os códigos XAU (ouro), XAG (prata), XPT (platina) e XPD (paládio); a norma ISO 4217 define esses códigos como uma onça
          troy do metal. Cada página mostra o horário de atualização informado pelo fornecedor; pode ser o momento em que o
          fornecedor verificou o preço pela última vez, não o da última operação.
        </p>
        <p>
          <strong style={strong}>Em reais.</strong> O preço em reais é o preço em dólares multiplicado pela taxa de referência do
          BCE de dólar para real, com a data dessa taxa indicada na página.
        </p>
        <p>
          <strong style={strong}>Unidades.</strong> Os metais preciosos são cotados por onça troy (
          <span style={MONO}>{ptNumber(String(GRAMS_PER_TROY_OUNCE))} g</span>). A onça usada para alimentos é a onça avoirdupois (
          <span style={MONO}>{ptNumber(String(GRAMS_PER_AVOIRDUPOIS_OUNCE))} g</span>), mais leve. Os conversores das páginas de
          metais também funcionam em gramas e quilogramas; as duas onças são definições exatas.
        </p>
        <p>
          <strong style={strong}>Valor à vista, não preço de loja.</strong> Os números são o valor teórico do metal puro a partir
          do preço à vista. O site não calcula valores por quilate (teor).
        </p>
        <p>O site não tem preços históricos de nenhum metal; as páginas de metais mostram só o preço atual.</p>
      </Section>

      <Section id="historico" title="Dados históricos">
        <p>
          As taxas históricas são as mesmas taxas de referência diárias do BCE. A ferramenta de duas datas das páginas com gráfico
          aceita qualquer data desde {ptDateLong(FIRST_ECB_RATE)}, a primeira taxa de referência do BCE. Para o real, o BCE publica
          taxas desde {ptDateLong(FIRST_ECB_BRL)}.
        </p>
        <p>
          Se a data pedida cair em fim de semana ou feriado, é usada a taxa do último dia útil anterior, e esse dia aparece junto à
          data pedida.
        </p>
        <p>Nas páginas com gráfico, a linha é desenhada com uma amostra das taxas diárias:</p>
        <ul className="flex flex-col gap-1 pl-5 list-disc">
          {CHART_PERIODS.map((p) => (
            <li key={p.key}>
              <span style={{ ...MONO, color: PV.text }}>{PT_PERIOD_SHORT[p.key]}</span>: {SAMPLING_PT[p.sampling]}
            </li>
          ))}
        </ul>
        <p>
          A mínima e a máxima são a taxa de referência diária mais baixa e a mais alta do período. Podem cair em um dia que a linha
          amostrada não desenha, então podem ficar um pouco fora da linha. Não são níveis intradiários.
        </p>
        <p>
          A variação percentual compara duas taxas de referência. Não é uma rentabilidade de investimento: não leva em conta a
          inflação, os juros nem qualquer custo.
        </p>
        <p id="por-ano">
          As páginas por ano dão, para cada ano desde a primeira taxa do BCE de um par, a taxa de fechamento (a do último dia de
          publicação do ano), a média anual (a média aritmética das taxas diárias do ano; a taxa de cada dia é o quociente das taxas
          das duas moedas em relação ao euro) e a taxa diária mais baixa e a mais alta do ano, com as datas. A variação anual
          compara a taxa de fechamento com a do fechamento do ano anterior. O ano em curso vai de 1º de janeiro até o último dia de
          publicação e é indicado assim. Os números só são arredondados na exibição, sem mais algarismos significativos do que o
          BCE publicou naquele ano; os mesmos números podem ser baixados em um arquivo CSV.
        </p>
      </Section>

      <Section id="diferencas" title="Por que a cotação do banco e o preço do ouro na joalheria são diferentes?">
        <p>
          <strong style={strong}>Bancos e casas de câmbio.</strong> Um banco ou uma casa de câmbio compra moeda estrangeira por um
          preço e a vende por outro, mais alto; a diferença (o spread) é a receita deles. Eles atualizam as cotações ao longo do dia
          conforme o mercado, enquanto a taxa de referência do BCE é fixada uma vez por dia. Em transferências e pagamentos com
          cartão podem entrar tarifas e impostos. Por isso as taxas de compra e venda do seu banco são diferentes do valor de
          referência deste site.
        </p>
        <p>
          <strong style={strong}>Joalherias, bancos e comerciantes de metais.</strong> O preço à vista é o valor do ouro puro no
          mercado atacadista. Joalherias, bancos e comerciantes acrescentam a própria margem de compra e venda. Nas joias entra a
          mão de obra; a maioria não é de ouro puro, mas de uma liga, então contém menos ouro puro do que o seu peso. Quando for o
          caso, também entram impostos.
        </p>
        <p>Essas diferenças são normais. Este site mostra valores de referência; não mostra o preço de um banco nem de uma joalheria.</p>
      </Section>

      <Section id="erros" title="Avisar sobre um erro">
        <p>
          Se um número parecer errado, abra uma issue em{" "}
          <a href={ISSUES_URL} className="underline underline-offset-4 [overflow-wrap:anywhere]" style={link}>
            github.com/mangdasire1/currencyversus/issues
          </a>
          . Ajuda informar o endereço da página, o número que você viu, o que esperava e de onde o tirou, e a data e a hora em que
          olhou (com o fuso horário).
        </p>
        <p>
          Todos os pares de moedas estão na{" "}
          <Link href="/currencies/" className="underline underline-offset-4" style={link}>
            página de moedas em inglês
          </Link>
          , e todas as páginas de metais, na{" "}
          <Link href="/metals/" className="underline underline-offset-4" style={link}>
            página de metais em inglês
          </Link>
          .
        </p>
      </Section>
    </PtPageShell>
  )
}
