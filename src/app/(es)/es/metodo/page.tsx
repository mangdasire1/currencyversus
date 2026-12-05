import type { Metadata } from "next"
import Link from "next/link"
import { EsPageShell } from "@/components/es/EsPageShell"
import { esPageMetadata } from "@/lib/es-metadata"
import { CHART_PERIODS } from "@/lib/history"
import type { ChartSampling } from "@/lib/history"
import { GRAMS_PER_TROY_OUNCE, GRAMS_PER_AVOIRDUPOIS_OUNCE } from "@/lib/metal-units"
import { esNumber, esDateLong } from "@/lib/format-es"
import { ES_PERIOD_SHORT } from "@/lib/pilot-format-es"
import { PV, MONO, SANS } from "@/components/pilot/palette"

// Spanish counterpart of /method/ (task C7-1): the same facts in Spanish, a
// note on Banco de México's FIX, and a section on why a bank's rate and a
// jeweller's gold price differ (mechanism, no figures). Every number is a
// definition or comes from the code it describes (CHART_PERIODS, the unit constants).
const PATH = "/es/metodo/"
const TITLE = "Método: de dónde salen los tipos y los precios | CurrencyVersus"
const DESCRIPTION =
  "De dónde salen y cómo se calculan los tipos de cambio (tipos de referencia del BCE, tipos cruzados) y los precios del oro (precio al contado, onza troy) de CurrencyVersus; por qué difieren el tipo del banco y el precio de la joyería; cómo avisar de un error."
const ISSUES_URL = "https://github.com/mangdasire1/currencyversus/issues"
const FIRST_ECB_RATE = "1999-01-04"

export async function generateMetadata(): Promise<Metadata> {
  return esPageMetadata(PATH, TITLE, DESCRIPTION)
}

const SAMPLING_ES: Record<ChartSampling, string> = {
  daily: "cada día hábil",
  "every-2nd-business-day": "uno de cada dos días hábiles",
  "every-3rd-business-day": "uno de cada tres días hábiles",
  weekly: "un tipo por semana",
  monthly: "un tipo por mes",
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
    <EsPageShell path={PATH} title="¿De dónde salen los tipos y los precios?">
      <p className="text-[15px] leading-relaxed -mt-4" style={{ color: PV.dim }}>
        Qué es cada cifra de CurrencyVersus, de dónde sale y cómo se calcula.
      </p>

      <Section id="tipos" title="Tipos de cambio">
        <p>
          Los tipos son los tipos de referencia del euro del Banco Central Europeo (BCE), obtenidos a través de Frankfurter API.
          El BCE los publica una vez cada día hábil, hacia las 16:00 CET. Los fines de semana y los festivos del BCE no cambian; la
          página muestra entonces el último tipo publicado, con su fecha.
        </p>
        <p>
          Son tipos de referencia, no precios de mercado en tiempo real: no se mueven durante el día, y un banco o una empresa de
          tarjetas que opere en ese mismo momento puede dar otra cifra.
        </p>
        <p>
          <strong style={strong}>Tipo cruzado.</strong> El BCE publica cada moneda solo frente al euro. Para otro par, como el
          dólar/peso mexicano, el sitio divide los dos tipos frente al euro del mismo día (pesos por euro ÷ dólares por euro). Las
          dos direcciones de un par salen de los mismos dos números publicados, así que el dólar/peso y el peso/dólar son
          exactamente inversos. Los resultados solo se redondean al mostrarlos, sin más cifras significativas que los tipos del
          BCE de los que salen.
        </p>
        <p>
          <strong style={strong}>Valor medio.</strong> Las cifras están entre los precios de compra y de venta. No incluyen el
          margen del banco ni las comisiones de transferencias o tarjetas; el tipo que le ofrezcan será distinto.
        </p>
        <p id="fix">
          <strong style={strong}>Peso mexicano y FIX.</strong> El dólar/peso mexicano de este sitio es un tipo cruzado de los
          tipos de referencia del BCE. No es el tipo de cambio FIX que publica el Banco de México y puede diferir de él. El sitio
          no muestra el FIX.
        </p>
      </Section>

      <Section id="oro" title="Oro y otros metales preciosos">
        <p>
          Los precios de los metales preciosos son precios al contado de gold-api.com, en dólares estadounidenses por onza troy.
          El proveedor usa los códigos XAU (oro), XAG (plata), XPT (platino) y XPD (paladio); la norma ISO 4217 define estos
          códigos como una onza troy del metal. Cada página muestra la hora de actualización que da el proveedor; puede ser el
          momento en que el proveedor comprobó el precio por última vez, no el de la última operación.
        </p>
        <p>
          <strong style={strong}>Unidades.</strong> Los metales preciosos se cotizan por onza troy (
          <span style={MONO}>{esNumber(String(GRAMS_PER_TROY_OUNCE))} g</span>). La onza que se usa para los alimentos es la onza
          avoirdupois (<span style={MONO}>{esNumber(String(GRAMS_PER_AVOIRDUPOIS_OUNCE))} g</span>), más ligera. Los
          conversores de las páginas de metales también funcionan en gramos y kilogramos; las dos onzas son definiciones exactas.
        </p>
        <p>
          <strong style={strong}>Valor al contado, no precio de tienda.</strong> Las cifras son el valor teórico del metal puro a
          partir del precio al contado. El sitio no calcula valores por quilates (ley).
        </p>
        <p>El sitio no tiene precios históricos de ningún metal; las páginas de metales solo muestran el precio actual.</p>
      </Section>

      <Section id="historico" title="Datos históricos">
        <p>
          Los tipos históricos son los mismos tipos de referencia diarios del BCE. La herramienta de dos fechas de las páginas con
          gráfico acepta cualquier fecha desde el {esDateLong(FIRST_ECB_RATE)}, el primer tipo de referencia del BCE.
        </p>
        <p>
          Si la fecha pedida cae en fin de semana o festivo, se usa el tipo del último día hábil anterior, y ese día se muestra
          junto a la fecha pedida.
        </p>
        <p>En las páginas con gráfico, la línea se dibuja con una muestra de los tipos diarios:</p>
        <ul className="flex flex-col gap-1 pl-5 list-disc">
          {CHART_PERIODS.map((p) => (
            <li key={p.key}>
              <span style={{ ...MONO, color: PV.text }}>{ES_PERIOD_SHORT[p.key]}</span>: {SAMPLING_ES[p.sampling]}
            </li>
          ))}
        </ul>
        <p>
          El mínimo y el máximo son el tipo de referencia diario más bajo y más alto del periodo. Pueden caer en un día que la
          línea muestreada no dibuja, así que pueden quedar un poco fuera de la línea. No son niveles intradía.
        </p>
        <p>
          La variación porcentual compara dos tipos de referencia. No es una rentabilidad de inversión: no tiene en cuenta la
          inflación, los intereses ni ningún coste.
        </p>
        <p id="por-ano">
          Las páginas por año dan, para cada año desde el primer tipo del BCE de un par, el tipo de cierre (el del último día de
          publicación del año), la media anual (la media aritmética de los tipos diarios del año; el tipo de cada día es el
          cociente de los tipos de las dos monedas frente al euro) y el tipo diario más bajo y más alto del año, con sus fechas.
          La variación anual compara el tipo de cierre con el del cierre del año anterior. El año en curso va del 1 de enero al
          último día de publicación y se indica así. Las cifras solo se redondean al mostrarlas, sin más cifras significativas de
          las que publicó el BCE ese año; las mismas cifras se pueden descargar en un archivo CSV.
        </p>
      </Section>

      <Section id="diferencias" title="¿Por qué difieren el tipo del banco y el precio del oro en una joyería?">
        <p>
          <strong style={strong}>Bancos y casas de cambio.</strong> Un banco o una casa de cambio compra divisas a un precio y las
          vende a otro más alto; la diferencia (el margen) es su ingreso. Actualizan sus tipos durante el día según el mercado,
          mientras que el tipo de referencia del BCE se fija una vez al día. A las transferencias y los pagos con tarjeta se les
          pueden sumar comisiones. Por eso los tipos de compra y venta de su banco difieren del valor de referencia de este sitio.
        </p>
        <p>
          <strong style={strong}>Joyerías, bancos y comerciantes de metales.</strong> El precio al contado es el valor del oro
          puro en el mercado mayorista. Las joyerías, los bancos y los comerciantes añaden su propio margen de compra y venta. En
          las joyas se suma la mano de obra; la mayoría no son de oro puro sino de una aleación, así que contienen menos oro puro
          que su peso. Donde corresponda, también se suman impuestos.
        </p>
        <p>Estas diferencias son normales. Este sitio muestra valores de referencia; no muestra el precio de un banco ni de una joyería.</p>
      </Section>

      <Section id="errores" title="Avisar de un error">
        <p>
          Si una cifra parece incorrecta, abra una incidencia en{" "}
          <a href={ISSUES_URL} className="underline underline-offset-4 [overflow-wrap:anywhere]" style={link}>
            github.com/mangdasire1/currencyversus/issues
          </a>
          . Ayuda indicar la dirección de la página, la cifra que vio, la que esperaba y de dónde la sacó, y la fecha y la hora en
          que miró (con su zona horaria).
        </p>
        <p>
          Todos los pares de divisas están en la{" "}
          <Link href="/currencies/" className="underline underline-offset-4" style={link}>
            página de divisas en inglés
          </Link>
          , y todas las páginas de metales, en la{" "}
          <Link href="/metals/" className="underline underline-offset-4" style={link}>
            página de metales en inglés
          </Link>
          .
        </p>
      </Section>
    </EsPageShell>
  )
}
