import type { Metadata } from "next"
import Link from "next/link"
import { TrPageShell } from "@/components/tr/TrPageShell"
import { InfoSection, InfoList, OutLink, ContactEmail } from "@/components/InfoText"
import { trPageMetadata } from "@/lib/tr-metadata"
import { trDateLong } from "@/lib/format-tr"
import { CURRENCIES } from "@/lib/currencies"
import { SITE_OWNER_NAME, REPO_URL, ISSUES_URL } from "@/lib/site-owner"
import { PV } from "@/components/pilot/palette"

// Turkish counterpart of /about/ (task E1, Görev 3): the same statements.
const PATH = "/tr/hakkinda/"
const TITLE = "Hakkında: bu site ne yapar, ne yapmaz | CurrencyVersus"
const DESCRIPTION =
  "CurrencyVersus, bir tutarın iki ayrı tarihte başka bir para biriminde ne ettiğini ECB referans kurlarıyla gösterir. Sitenin ne yapmadığı, verilerin kaynağı, rakamların nasıl denetlendiği ve hata bildirimi."

export async function generateMetadata(): Promise<Metadata> {
  return trPageMetadata(PATH, TITLE, DESCRIPTION)
}

const link = { color: PV.accentText }

export default function Page() {
  return (
    <TrPageShell path={PATH} title={<>Currency<wbr />Versus hakkında</>}>
      <div className="flex flex-col gap-2 -mt-4 text-[15px] leading-relaxed" style={{ color: PV.dim }}>
        <p>CurrencyVersus, bir tutarın iki ayrı tarihte başka bir para biriminde ne ettiğini gösteren ücretsiz bir sitedir.</p>
        {SITE_OWNER_NAME && <p>Siteyi işleten: {SITE_OWNER_NAME}.</p>}
      </div>

      <InfoSection id="ne-yapar" title="Ne yapar?">
        <p>
          {CURRENCIES.length} para birimini Avrupa Merkez Bankası&apos;nın (ECB) günlük referans kurlarıyla birbirine çevirir, aynı
          tutarı iki ayrı tarihin kuruyla yan yana gösterir ve 10 yıl geriye giden grafikler ve tablolar sunar. Kayıtlar en erken{" "}
          {trDateLong("1999-01-04")} tarihinde başlar; bazı para birimlerinde başlangıç daha geçtir, Türk lirasında{" "}
          {trDateLong("2005-01-03")}.
        </p>
        <p>Altın, gümüş, platin ve paladyumun güncel spot fiyatlarını da gösterir. Sitede bu metallerin geçmiş fiyatları yoktur.</p>
      </InfoSection>

      <InfoSection id="ne-yapmaz" title="Ne yapmaz?">
        <InfoList>
          <li>Canlı kur göstermez. ECB, kurlarını iş günlerinde bir kez yayımlar; gün içindeki hareketler burada görünmez.</li>
          <li>Banka, döviz bürosu ya da kuyumcu fiyatı vermez. Alış-satış farkı, komisyon ve vergi rakamlara dahil değildir.</li>
          <li>Buradaki bilgiler yatırım tavsiyesi değildir; site tahminde de bulunmaz.</li>
          <li>Para transferi yapmaz; burada bir şey alınıp satılamaz.</li>
        </InfoList>
      </InfoSection>

      <InfoSection id="veriler" title="Veriler nereden geliyor?">
        <p>
          Döviz kurları ECB&apos;nin referans kurlarıdır ve <OutLink href="https://frankfurter.dev">Frankfurter API</OutLink>{" "}
          üzerinden alınır. Metal fiyatları <OutLink href="https://gold-api.com">gold-api.com</OutLink> kaynağından gelir. Her
          rakamın nasıl hesaplandığı{" "}
          <Link href="/tr/yontem/" className="underline underline-offset-4" style={link}>yöntem sayfasında</Link> anlatılır.
        </p>
      </InfoSection>

      <InfoSection id="denetim" title="Rakamlar nasıl denetleniyor?">
        <p>
          Her yeni sürüm yayımlanmadan önce sitenin sayfaları otomatik olarak denetlenir. Bir denetim başarısız olursa yeni sürüm
          yayımlanmaz, önceki sürüm yayında kalır. Bu denetimlerden bazıları:
        </p>
        <InfoList>
          <li>Yıllara göre sayfalarında, tamamlanan son yılın rakamları ayrıca istenen ECB kurlarından ikinci kez hesaplanır ve sayfadakilerle karşılaştırılır.</li>
          <li>Türkçe sayfalardaki ve diğer dillerdeki kurlar ve fiyatlar İngilizce sayfalardakilerle karşılaştırılır.</li>
          <li>Fiyatı eksik olan bir metal sayfası yayımlanmaz.</li>
        </InfoList>
        <p>
          Ayrıca günde bir kez, yayındaki kurun tarihine bakılarak geride kalıp kalmadığı denetlenir. Bunların hiçbiri hata
          olasılığını ortadan kaldırmaz; bir hata görürseniz lütfen bildirin.
        </p>
      </InfoSection>

      <InfoSection id="kaynak-kod" title="Kaynak kod açık">
        <p>
          Hesaplamalar ve denetimler dahil, siteyi çalıştıran kod GitHub&apos;da herkese açıktır:{" "}
          <OutLink href={REPO_URL}>{REPO_URL.replace("https://", "")}</OutLink>.
        </p>
      </InfoSection>

      <InfoSection id="iletisim" title="İletişim ve hata bildirimi">
        <p>
          <ContactEmail /> adresine yazabilirsiniz. GitHub hesabınız varsa{" "}
          <OutLink href={ISSUES_URL}>GitHub&apos;da kayıt da açabilirsiniz</OutLink>; bu kayıtları herkes görebilir.
        </p>
        <p>
          Yanlış görünen bir rakam için sayfanın adresini, gördüğünüz rakamı, beklediğiniz rakamı ve nereden geldiğini, baktığınız
          tarih ve saati (saat diliminizle) yazmanız işe yarar.
        </p>
      </InfoSection>
    </TrPageShell>
  )
}
