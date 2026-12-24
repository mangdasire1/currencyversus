# Günlük yenileme Worker'ı: kurulum

Bu rehber sitenin sahibi içindir. Yaklaşık 15 dakika sürer ve bir kez yapılır. Kod yazmayacaksın.

**Ne kuruyoruz?** Cloudflare'de çalışan küçük bir program (Cloudflare buna "Worker" diyor). Hafta içi her gün Türkiye saatiyle 17:20, 18:20, 19:20 ve 20:20'de Avrupa Merkez Bankası'nın yeni kur yayımlayıp yayımlamadığına bakar. Yeni gün varsa siteyi yeniletir, yoksa hiçbir şey yapmaz.

**Başlamadan önce**
- Worker'ın dosyaları GitHub'a gönderilmiş (push edilmiş) olmalı. GitHub'da depoyu açınca `workers` klasörünü görüyorsan hazırsın.
- Rehber, Cloudflare'in 24 Aralık 2026 tarihli belgelerine göre yazıldı. Panelde bir düğmenin yeri ya da adı biraz farklı olabilir. Emin olamadığın yerde dur ve sor.

> ## ⚠ Gizli adres
> 1. bölümde kopyalayacağın adres (deploy hook) bir **parola gibidir**: bilen herkes sitenin yeniden kurulmasını başlatabilir.
> - Bu adresin göründüğü ekranın **görüntüsünü kimseyle paylaşma**. Destek isterken de, yapay zekâya sorarken de.
> - E-postaya, mesaja, GitHub'a ya da bir belgeye yapıştırma. Yalnız 3. bölümde söylenen kutuya yapıştır.
> - Yanlışlıkla paylaştıysan aşağıdaki "Adres sızarsa" bölümünü uygula.

---

## 1. Gizli adresi oluştur (deploy hook)

1. <https://dash.cloudflare.com> adresini aç, giriş yap.
2. Sol menüden **Workers & Pages**'e tıkla. (Menüde **Compute** başlığının altında olabilir.)
3. Listeden sitenin projesine tıkla: currencyversus.com'u yayımlayan **Pages** projesi.
4. Üstteki sekmelerden **Settings**'e tıkla.
5. **Build** bölümünde **Deploy hooks** kısmını bul, **Add deploy hook**'a tıkla.
   - Orada GitHub'ın kullandığı eski bir hook görebilirsin. Ona dokunma, silme.
6. İki kutuyu doldur:
   - **Deploy hook name:** `gunluk-yenileme-worker`
   - **Branch to build:** `main`
7. **Save**'e tıkla.
8. Ekranda `https://api.cloudflare.com/` ile başlayan uzun bir adres çıkar. **Yalnız adresi** kopyala. Yanında `curl` ile başlayan bir satır da görünür, onu kopyalama.
9. Bu sekmeyi açık bırak. Adrese 3. bölümde ihtiyacın olacak.

## 2. Worker'ı oluştur

1. **Yeni bir tarayıcı sekmesinde** <https://dash.cloudflare.com> adresini aç.
2. **Workers & Pages** → **Create application**.
3. **GitHub** seçeneğine tıkla. İzin isterse GitHub'a giriş yapıp onayla.
4. Depo listesinden **currencyversus**'u seç.
   - Listede yoksa Cloudflare'in o depoya izni yoktur: ekrandaki GitHub izin bağlantısından depoyu ekle, sonra geri dön.
5. Açılan formu **tam olarak** şöyle doldur:

   | Kutu | Yazılacak |
   |---|---|
   | Project name (Worker name) | `currencyversus-daily-rebuild` |
   | Production branch (Git branch) | `main` |
   | Build command | **boş bırak**; içinde bir şey yazıyorsa sil |
   | Deploy command | `npx wrangler deploy` |
   | Root directory | `workers/daily-rebuild` |

   - **Root directory** görünmüyorsa **Advanced settings**'e (ya da **Build settings**'e) tıkla; onun altındadır.
   - İsim birebir aynı olmalı, yoksa kurulum hata verir.
   - "Variables" ya da "Build variables" bölümüne **hiçbir şey yazma**. Gizli adresin yeri orası değil.
6. **Save and Deploy**'a (ya da **Deploy**'a) tıkla.
7. Bir iki dakika bekle. **Success** yazısını görmelisin. "Failed" yazıyorsa önce 5. adımdaki tabloyu yeniden kontrol et.

## 3. Gizli adresi Worker'a ver

1. **Workers & Pages** listesine dön, **currencyversus-daily-rebuild**'e tıkla.
2. **Settings** sekmesine tıkla.
3. **Variables and Secrets** bölümünde **Add**'e tıkla. (Aynı sayfadaki **Build** bölümünde de benzer adlı bir kısım var. Orası değil.)
4. Şöyle doldur:
   - **Type:** `Secret`. **Text** seçili kalmasın, yoksa adres panelde açıkça görünür.
   - **Variable name:** `DEPLOY_HOOK_URL`. Büyük harflerle, birebir böyle.
   - **Value:** 1. bölümde kopyaladığın adres.
5. **Deploy**'a (ya da **Save and deploy**'a) tıkla.
6. Listede `DEPLOY_HOOK_URL` görünmeli, değeri gizli olmalı.
7. Adresin açık olduğu ilk sekmeyi kapat.

## 4. İki küçük ayar

Yine **currencyversus-daily-rebuild** → **Settings** → **Build**:

1. **Build watch paths** → düzenle. **Include paths** kutusundaki `*` işaretini sil, yerine `workers/daily-rebuild/*` yaz, kaydet. Böylece sitede yapılan her değişiklik Worker'ı boşuna yeniden kurmaz.
2. **Branch control** → **Enable Preview Builds** işaretliyse kaldır, kaydet.

## 5. Kontrol et

Aynı **Settings** sayfasında:

- **Domains & Routes**: `workers.dev` satırı **Disabled** (ya da **Inactive**) olmalı. Açıksa yanındaki **Disable**'a tıkla ve onayla. Worker'ın internette herkese açık bir adresi olmamalı.
- **Trigger Events** (ya da **Triggers**): `20 14-17 * * MON-FRI` yazmalı. Saatler UTC'dir; Türkiye saati bunun 3 saat ilerisidir. Elle bir şey ekleme.
- **Variables and Secrets**: `DEPLOY_HOOK_URL` türü **Secret** olmalı.

## 6. Çalıştığını gör

İlk çalışma, kurulumdan sonraki ilk hafta içi saatindedir (17:20, 18:20, 19:20 ya da 20:20). Cloudflare'in kaydı göstermesi yarım saati bulabilir.

1. **currencyversus-daily-rebuild** → **Settings** → **Trigger Events** → **View events**. Her saat için bir satır görürsün.
2. Ne yazdığını okumak için Worker'ın **Observability** (ya da **Logs**) sekmesine bak:

| Günlükte yazan | Anlamı | Yapman gereken |
|---|---|---|
| `nothing to do` | Sitedeki kur zaten son gün | Yok. En sık bunu göreceksin |
| `build started` | Yeni gün bulundu, site yenileniyor | Yok. Birkaç dakikada yayında |
| `DEPLOY_HOOK_URL is not set` | Gizli adres eklenmemiş | 3. bölümü yap |
| `is not a Cloudflare deploy hook address` | Kutuya adres yerine başka bir şey yapıştırılmış | 1. bölümdeki adresi yeniden kopyala, 3. bölümdeki kutuyu düzenle |
| `the deploy hook answered HTTP …` | Adres eski, silinmiş ya da eksik kopyalanmış | Yeni hook oluştur (1. bölüm), 3. bölümdeki değeri değiştir |
| `Frankfurter …` | Kur sağlayıcısı o an yanıt vermedi | Yok. Bir saat sonra yeniden dener |
| `build-info.json …` | Sitenin kendisi o an okunamadı | Siteyi aç. Açılmıyorsa Cloudflare'deki son kuruluma bak |

**Tatil günleri:** Avrupa Merkez Bankası 25 Aralık, 1 Ocak, Paskalya tatili ve 1 Mayıs'ta kur yayımlamaz. O günlerde dört satırın dördü de `nothing to do` olur; bu doğrudur. 25 Aralık 2026 cuma olduğu için ilk `build started` satırını **28 Aralık Pazartesi** bekle.

**Sitede kontrol:** <https://currencyversus.com/build-info.json> adresindeki `"fx"` bölümünün tarihi, kur yayımlanan bir günün akşamında o gün olmalı.

---

## Adres sızarsa

1. Pages projesi → **Settings** → **Build** → **Deploy hooks**: `gunluk-yenileme-worker` hook'unu sil. Eski adres o anda geçersiz olur.
2. 1. bölümdeki gibi yeni bir hook oluştur.
3. 3. bölümdeki `DEPLOY_HOOK_URL` değerini yeni adresle değiştir.

## Durdurmak istersen

**currencyversus-daily-rebuild** → **Settings** → sayfanın en altı → **Delete**. Site çalışmaya devam eder. GitHub'daki yedek iş akışı da aynı denetimi yapar, ama saatlerce gecikebilir.

## GitHub'daki yedek

GitHub'daki "Daily rebuild trigger" iş akışı yedek olarak kalıyor; senin bir şey yapman gerekmiyor. Siteyi elle yeniletmek istersen: GitHub → depo → **Actions** → **Daily rebuild trigger** → **Run workflow**. Bu, yeni kur olmasa da siteyi yeniden kurar.
