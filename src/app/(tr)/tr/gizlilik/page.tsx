import type { Metadata } from "next"
import { TrPageShell } from "@/components/tr/TrPageShell"
import { InfoSection, InfoList, OutLink, ContactEmail } from "@/components/InfoText"
import { trPageMetadata } from "@/lib/tr-metadata"
import { trDateLong, trNumber } from "@/lib/format-tr"
import { PRIVACY_UPDATED, KEPT_HOURS, CLOUDFLARE_ANALYTICS_URL, CLOUDFLARE_ANALYTICS_DOCS_URL, CLOUDFLARE_NEL_URL, CLOUDFLARE_PRIVACY_URL } from "@/lib/privacy"
import { PV, MONO } from "@/components/pilot/palette"

// Turkish counterpart of /privacy/ (task E1, Görev 3): the same statements.
const PATH = "/tr/gizlilik/"
const TITLE = "Gizlilik: tarayıcınız ne gönderir, ne saklar | CurrencyVersus"
const DESCRIPTION =
  "CurrencyVersus'u kullanırken ne olur: üyelik ve siteye ait çerez yok; tarayıcınızın hangi hizmetlere bağlandığı, tarayıcınızda ne saklandığı ve nasıl silineceği."

export async function generateMetadata(): Promise<Metadata> {
  return trPageMetadata(PATH, TITLE, DESCRIPTION)
}

const code = { ...MONO, color: PV.text }

export default function Page() {
  return (
    <TrPageShell path={PATH} title="Gizlilik">
      <p className="text-[15px] leading-relaxed -mt-4" style={{ color: PV.dim }}>
        CurrencyVersus&apos;u kullanırken tarayıcınızın ne gönderdiği ve ne sakladığı. Son güncelleme: {trDateLong(PRIVACY_UPDATED)}.
      </p>

      <InfoSection id="uyelik" title="Üyelik yok, siteye ait çerez yok">
        <p>Sitede üyelik ya da gönderilecek bir form yoktur. Sitenin kendisi çerez kullanmaz.</p>
      </InfoSection>

      <InfoSection id="tutar" title="Yazdığınız tutar">
        <p>Hesaplama tarayıcınızda yapılır. Yazdığınız tutar hiçbir yere gönderilmez ve sayfanın adresine yazılmaz.</p>
        <p>
          Bunun tek istisnası, sizin oluşturduğunuz bağlantıdır: &ldquo;Tutarı dahil et&rdquo; kutusunu işaretleyip bir
          karşılaştırmayı paylaşırsanız tutar bağlantının içinde yer alır. Bağlantıya sahip olan herkes tutarı görebilir; bağlantı
          açıldığında da adres, her sayfanın adresi gibi, siteyi barındıran Cloudflare&apos;e ulaşır.
        </p>
      </InfoSection>

      <InfoSection id="hizmetler" title="Kurlar için tarayıcınızın bağlandığı hizmetler">
        <p>Kur ya da fiyat gösteren bir sayfa açıkken tarayıcınız güncel verileri doğrudan şu hizmetlerden isteyebilir:</p>
        <InfoList>
          <li><span style={code}>api.frankfurter.dev</span>: döviz kurları. İstekte para birimleri ve tarihler yer alır.</li>
          <li><span style={code}>api.gold-api.com</span>: metal fiyatları. İstekte metalin adı yer alır.</li>
        </InfoList>
        <p>
          Tarayıcınız bu hizmetlere doğrudan bağlandığı için IP adresinizi ve isteğin currencyversus.com üzerinden geldiğini
          görebilirler. Yazdığınız tutar istekte yer almaz.
        </p>
      </InfoSection>

      <InfoSection id="cloudflare" title="Barındırma ve ziyaret istatistikleri: Cloudflare">
        <p>
          Siteyi Cloudflare barındırır. Açtığınız her sayfa onun sunucularından gelir; bu yüzden Cloudflare IP adresinizi ve açtığınız
          sayfanın adresini görür. Bkz. <OutLink href={CLOUDFLARE_PRIVACY_URL}>Cloudflare&apos;in gizlilik politikası (İngilizce)</OutLink>.
        </p>
        <p>
          Ziyaretler Cloudflare Web Analytics ile ölçülür. Bunun için Cloudflare&apos;den bir betik yüklenir; betik sayfa
          görüntülemelerini ve yüklenme sürelerini bildirir. İstatistikler sayfayı, ziyaretin geldiği siteyi, ülkeyi, tarayıcıyı,
          işletim sistemini ve cihaz türünü kapsar. Cloudflare, bunun için çerez ya da <span style={code}>localStorage</span>{" "}
          kullanmadığını belirtiyor: <OutLink href={CLOUDFLARE_ANALYTICS_URL}>Web Analytics tanıtımı (İngilizce)</OutLink>,{" "}
          <OutLink href={CLOUDFLARE_ANALYTICS_DOCS_URL}>hangi veriler toplanıyor (İngilizce)</OutLink>.
        </p>
        <p>
          Cloudflare ayrıca, destekleyen tarayıcılardan siteye kurulamayan bağlantıları bildirmelerini ister:{" "}
          <OutLink href={CLOUDFLARE_NEL_URL}>Network Error Logging (İngilizce)</OutLink>.
        </p>
      </InfoSection>

      <InfoSection id="saklanan" title="Tarayıcınızda ne saklanıyor?">
        <p>
          İndirilen kurlar ve fiyatlar, adı <span style={code}>cv_</span> ile başlayan kayıtlar olarak tarayıcınızın{" "}
          <span style={code}>localStorage</span> alanında saklanır. Böylece her seferinde yeniden istenmezler ve bir hizmet yanıt
          vermediğinde gösterilebilirler. Kayıtların adından hangi para birimlerine ve metallere baktığınız anlaşılır. Bu veriler
          tarayıcınızda kalır.
        </p>
        <InfoList>
          <li>Son döviz kuru: en fazla {trNumber(String(KEPT_HOURS.latest))} saat</li>
          <li>Grafik ve tabloların günlük kurları: en fazla {trNumber(String(KEPT_HOURS.series / 24))} gün</li>
          <li>Metal fiyatları: en fazla {trNumber(String(KEPT_HOURS.metal))} saat</li>
        </InfoList>
        <p>Bu süreden sonra veriler artık kullanılmaz ve sitenin bir sayfasını bir sonraki açışınızda silinir.</p>
        <p>
          Para birimini değiştirdiğinizde ya da iki tarafın yerini değiştirdiğinizde, seçtiğiniz grafik dönemi ve tarih bir sonraki
          sayfa için <span style={code}>sessionStorage</span> alanında tutulabilir. Sonraki sayfa bunları okuyunca siler; sekmeyi
          kapatmak da siler.
        </p>
        <p>Hepsini birden silmek için tarayıcınızın ayarlarından currencyversus.com sitesinin verilerini temizleyin.</p>
      </InfoSection>

      <InfoSection id="sorular" title="Sorularınız">
        <p><ContactEmail /> adresine yazabilirsiniz. Yazarsanız e-posta adresiniz ve mesajınız bize ulaşır.</p>
      </InfoSection>
    </TrPageShell>
  )
}
