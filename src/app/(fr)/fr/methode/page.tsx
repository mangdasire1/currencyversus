import type { Metadata } from "next"
import Link from "next/link"
import { FrPageShell } from "@/components/fr/FrPageShell"
import { frPageMetadata } from "@/lib/fr-metadata"
import { CHART_PERIODS } from "@/lib/history"
import type { ChartSampling } from "@/lib/history"
import { GRAMS_PER_TROY_OUNCE, GRAMS_PER_AVOIRDUPOIS_OUNCE } from "@/lib/metal-units"
import { frNumber, frDateLong } from "@/lib/format-fr"
import { FR_PERIOD_SHORT } from "@/lib/pilot-format-fr"
import { PV, MONO, SANS } from "@/components/pilot/palette"

// French counterpart of /method/ (task C7-3): the same facts in French, a
// note on the Swiss franc (another rate may apply to official transactions
// in Switzerland; no rule or institution named), and a section on why a
// bank's rate and a jeweller's gold price differ (mechanism, no figures).
// Every number is a definition or comes from the code it describes
// (CHART_PERIODS, the unit constants).
const PATH = "/fr/methode/"
const TITLE = "Méthode : d’où viennent les cours et les prix | CurrencyVersus"
const DESCRIPTION =
  "D’où viennent et comment sont calculés les cours de change (cours de référence de la BCE, cours croisés) et les cours de l’or (cours au comptant, once troy) de CurrencyVersus ; pourquoi le cours de la banque et le prix du bijoutier diffèrent ; comment signaler une erreur."
const ISSUES_URL = "https://github.com/mangdasire1/currencyversus/issues"
const FIRST_ECB_RATE = "1999-01-04"

export async function generateMetadata(): Promise<Metadata> {
  return frPageMetadata(PATH, TITLE, DESCRIPTION)
}

const SAMPLING_FR: Record<ChartSampling, string> = {
  daily: "tous les jours ouvrés",
  "every-2nd-business-day": "un jour ouvré sur deux",
  "every-3rd-business-day": "un jour ouvré sur trois",
  weekly: "un cours par semaine",
  monthly: "un cours par mois",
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
    <FrPageShell path={PATH} title={"D’où viennent les cours et les prix ?"}>
      <p className="text-[15px] leading-relaxed -mt-4" style={{ color: PV.dim }}>
        Ce que représente chaque chiffre de CurrencyVersus, d’où il vient et comment il est calculé.
      </p>

      <Section id="cours" title="Cours de change">
        <p>
          Les cours sont les cours de référence de l’euro de la Banque centrale européenne (BCE), obtenus via Frankfurter API. La BCE
          les publie une fois par jour ouvré, vers 16 h (heure d’Europe centrale). Les week-ends et les jours fériés de la BCE, ils
          ne changent pas{" "}; la page affiche alors le dernier cours publié, avec sa date.
        </p>
        <p>
          Ce sont des cours de référence, pas des cours de marché en temps réel{" "}: ils ne bougent pas au cours de la journée,
          et une banque ou un émetteur de cartes qui opère au même moment peut indiquer un autre chiffre.
        </p>
        <p>
          <strong style={strong}>Cours croisé.</strong> La BCE publie chaque monnaie uniquement contre l’euro. Pour une autre paire,
          comme le dollar/franc suisse, le site divise les deux cours contre l’euro du même jour (francs suisses par euro ÷ dollars
          par euro). Les deux sens d’une paire viennent des deux mêmes chiffres publiés, si bien que le dollar/franc suisse et le
          franc suisse/dollar sont exactement inverses. Les résultats ne sont arrondis qu’à l’affichage, sans plus de chiffres
          significatifs que les cours de la BCE dont ils viennent.
        </p>
        <p>
          <strong style={strong}>Valeur médiane.</strong> Les chiffres se situent entre le prix d’achat et le prix de vente. Ils
          n’incluent ni la marge de la banque ni les frais de virement ou de carte{" "}; le cours qu’on vous proposera sera
          différent.
        </p>
        <p id="franc-suisse">
          <strong style={strong}>Franc suisse.</strong> L’euro/franc suisse de ce site est le cours de référence que la BCE publie
          pour le franc suisse. En Suisse, un autre cours peut s’appliquer aux opérations officielles et différer de celui-ci{" "};
          le site ne l’affiche pas.
        </p>
      </Section>

      <Section id="or" title="L’or et les autres métaux précieux">
        <p>
          Les cours des métaux précieux sont des cours au comptant de gold-api.com, en dollars américains par once troy. Le
          fournisseur utilise les codes XAU (or), XAG (argent), XPT (platine) et XPD (palladium){" "}; la norme ISO 4217 définit ces
          codes comme une once troy du métal. Chaque page affiche l’heure de mise à jour indiquée par le fournisseur{" "}; il peut
          s’agir du moment où le fournisseur a vérifié le cours pour la dernière fois, et non de celui de la dernière transaction.
        </p>
        <p>
          <strong style={strong}>En euros.</strong> Le cours en euros est le cours en dollars converti au cours de référence de la BCE
          du dollar en euro, dont la date est indiquée sur la page.
        </p>
        <p>
          <strong style={strong}>Unités.</strong> Les métaux précieux sont cotés à l’once troy (
          <span style={MONO}>{frNumber(String(GRAMS_PER_TROY_OUNCE))} g</span>). L’once utilisée pour les denrées alimentaires est
          l’once avoirdupois (<span style={MONO}>{frNumber(String(GRAMS_PER_AVOIRDUPOIS_OUNCE))} g</span>), plus légère. Les
          convertisseurs des pages de métaux fonctionnent aussi en grammes et en kilogrammes{" "}; les deux onces sont des définitions
          exactes.
        </p>
        <p>
          <strong style={strong}>Valeur au comptant, pas prix en magasin.</strong> Les chiffres sont la valeur théorique du métal pur
          d’après le cours au comptant. Le site ne calcule pas de valeurs par carat (titre).
        </p>
        <p>Le site n’a pas d’historique des cours des métaux{" "}; les pages de métaux n’affichent que le cours actuel.</p>
      </Section>

      <Section id="historique" title="Données historiques">
        <p>
          Les cours historiques sont les mêmes cours de référence quotidiens de la BCE. L’outil à deux dates des pages avec graphique
          accepte toute date depuis le {frDateLong(FIRST_ECB_RATE)}, premier cours de référence de la BCE.
        </p>
        <p>
          Si la date demandée tombe un week-end ou un jour férié, c’est le cours du dernier jour ouvré précédent qui est utilisé, et
          ce jour s’affiche à côté de la date demandée.
        </p>
        <p>Sur les pages avec graphique, la courbe est tracée à partir d’un échantillon des cours quotidiens{" "}:</p>
        <ul className="flex flex-col gap-1 pl-5 list-disc">
          {CHART_PERIODS.map((p) => (
            <li key={p.key}>
              <span style={{ ...MONO, color: PV.text }}>{FR_PERIOD_SHORT[p.key]}</span>{" "}: {SAMPLING_FR[p.sampling]}
            </li>
          ))}
        </ul>
        <p>
          Le plus bas et le plus haut sont le cours de référence quotidien le plus bas et le plus haut de la période. Ils peuvent
          tomber un jour que la courbe échantillonnée ne trace pas, et donc se situer un peu en dehors de la courbe. Ce ne sont pas
          des niveaux atteints en cours de séance.
        </p>
        <p>
          La variation en pourcentage compare deux cours de référence. Ce n’est pas un rendement d’investissement{" "}: elle ne
          tient compte ni de l’inflation, ni des intérêts, ni d’aucun frais.
        </p>
        <p id="par-annee">
          Les pages par année donnent, pour chaque année depuis le premier cours de la BCE d’une paire, le cours de clôture (celui du
          dernier jour de publication de l’année), la moyenne annuelle (la moyenne arithmétique des cours quotidiens de l’année{" "};
          le cours de chaque jour est le rapport entre les cours des deux monnaies contre l’euro) et le cours quotidien le plus bas
          et le plus haut de l’année, avec leurs dates. La variation annuelle compare le cours de clôture à celui de la clôture de
          l’année précédente. L’année en cours va du 1er janvier au dernier jour de publication et est signalée comme telle. Les
          chiffres ne sont arrondis qu’à l’affichage, sans plus de chiffres significatifs que la BCE n’en a publié cette
          année-là{" "}; les mêmes chiffres peuvent être téléchargés dans un fichier CSV.
        </p>
      </Section>

      <Section id="differences" title="Pourquoi le cours de la banque et le prix de l’or chez le bijoutier diffèrent-ils ?">
        <p>
          <strong style={strong}>Banques et bureaux de change.</strong> Une banque ou un bureau de change achète une devise à un prix
          et la revend à un autre, plus élevé{" "}; la différence (l’écart entre achat et vente) est sa rémunération. Ils mettent
          leurs cours à jour au fil de la journée selon le marché, alors que le cours de référence de la BCE est fixé une fois par
          jour. Les virements et les paiements par carte peuvent s’accompagner de frais. C’est pourquoi les cours d’achat et de
          vente de votre banque diffèrent de la valeur de référence de ce site.
        </p>
        <p>
          <strong style={strong}>Bijoutiers, banques et négociants en métaux précieux.</strong> Le cours au comptant est la valeur de
          l’or pur sur le marché de gros. Les bijoutiers, les banques et les négociants ajoutent leur propre marge entre l’achat et la
          vente. Pour les bijoux s’ajoute la façon{" "}; la plupart ne sont pas en or pur mais en alliage, et contiennent donc
          moins d’or pur que leur poids. Le cas échéant, des taxes s’y ajoutent aussi.
        </p>
        <p>Ces écarts sont normaux. Ce site affiche des valeurs de référence{" "}; il n’affiche pas le prix d’une banque ni d’un bijoutier.</p>
      </Section>

      <Section id="erreurs" title="Signaler une erreur">
        <p>
          Si un chiffre vous semble faux, ouvrez une issue sur{" "}
          <a href={ISSUES_URL} className="underline underline-offset-4 [overflow-wrap:anywhere]" style={link}>
            github.com/mangdasire1/currencyversus/issues
          </a>
          . Il est utile d’indiquer l’adresse de la page, le chiffre que vous avez vu, ce que vous attendiez et d’où vient ce chiffre,
          ainsi que la date et l’heure de votre consultation (avec le fuseau horaire).
        </p>
        <p>
          Toutes les paires de devises se trouvent sur la{" "}
          <Link href="/currencies/" className="underline underline-offset-4" style={link}>
            page des devises en anglais
          </Link>
          , et toutes les pages de métaux sur la{" "}
          <Link href="/metals/" className="underline underline-offset-4" style={link}>
            page des métaux en anglais
          </Link>
          .
        </p>
      </Section>
    </FrPageShell>
  )
}
