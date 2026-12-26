# Modüller

Modül, botun bir özelliğidir. Modülleri **Kontrol paneli, Modüller** bölümünden açıp kapatırsın ve her birinin kendi ayar formu vardır.

## Yerleşik

- **Kayıtlar.** Tek tıkla kurulan yedi kanalda eksiksiz sunucu kayıtları. Discord denetim kaydındaki her giriş doğru kanala gider, denetim kaydının tutmadıkları da paylaşılır. Aşağıdaki "Kayıtlar" bölümüne bak.
- **Karşılama ve veda.** Biri katılınca ya da ayrılınca kanalda düz metin ya da kart olarak bir mesaj, istersen yeni üyeye özel bir mesaj. Üye adı ve sunucu adı gibi yer tutucular formda açıklanır.
- **Otomatik roller.** Yeni üyelere roller, yeni botlara farklı roller ver.
- **Seviyeler.** Üyeler sohbet ederek XP kazanır: mesaj başına en az ve en çok XP, bekleme süresi, seviye duyuruları, ödül rolleri ve XP vermeyen kanallar. Seviyeler profilde ve sıralamada görünür.
- **Moderasyon.** Uyar, zaman aşımı ver, at, bir süreliğine ya da temelli yasakla, temizle, kanalı kilitle ve yavaşlat. Kayıt geçmişi, kayıt kanalı ve belli sayıda uyarıdan sonra otomatik cezalar.
- **Günlük komutlar.** `/help`, `/settings`, `/userinfo`, `/serverinfo`, `/avatar`, `/afk`, `/report` ve `/say`. Her biri kapatılabilir. Bildirimlerin gideceği kanalı seç.
- **Gizlilik.** `/privacy` komutunu ekler: üyeler politikayı okur, verilerini indirir ve siler. Varsayılan olarak açıktır. Bkz. [Gizlilik ve 25 sayılı Yasa](/docs/privacy).
- **Embed düzenleyici.** `/embed` komutunu ve bir sağ tıklama işlemini ekler. Bkz. [kontrol paneli](/docs/admin).

## Kayıtlar

**Kontrol paneli, Modüller, Kayıtlar** bölümünü aç ve **Kategoriyi ve kanalları oluştur** düğmesine bas. GuildOP, yalnızca ekibin (Sunucuyu Yönet, Üyelere Moderasyon Uygula ya da Yönetici izni olan roller) görebildiği ve yalnızca okuyabildiği yedi kanallı gizli bir `📋┆LOGS` kategorisi kurar ve modülü açar. Yeniden çalıştırırsan var olanı kullanır.

| Kanal | Oraya ne gider |
| --- | --- |
| `💬┆message-logs` | Metinleriyle birlikte silinen ve düzenlenen mesajlar, toplu silmeler, sabitlemeler, moderatörün kaldırdığı mesajlar |
| `👥┆member-logs` | Katılanlar ve ayrılanlar, takma adlar, verilen ya da alınan roller, eklenen botlar |
| `🔨┆mod-logs` | Yasaklar, kaldırılan yasaklar, atmalar, zaman aşımları, toplu temizlikler, AutoMod kuralları ve engelleri |
| `🎙┆voice-logs` | Katılma, ayrılma ve taşınma, susturmalar, sağırlaştırmalar, yayınlar ve kamera |
| `📁┆channel-logs` | Kanallar, alt başlıklar, kanal izinleri, sahneler |
| `🎭┆role-logs` | Oluşturulan, düzenlenen ve silinen roller, değişikliklerle birlikte |
| `⚙┆server-logs` | Sunucu ayarları, davetler, webhook'lar, emojiler, çıkartmalar, etkinlikler, entegrasyonlar ve diğer tüm denetim kaydı girişleri |

Denetim kaydının her girişi paylaşılır, hiçbir şey kaybolmaz: kendi kanalı olmayan bir işlem `server-logs` kanalına gider. Her giriş kimin yaptığını, kime yapıldığını, nedenini ve neyin değiştiğini gösterir. Her kayıt türünü var olan bir kanala yönlendirebilir, bazı kanalları ve botları yok sayabilirsin.

Botun **Denetim Kaydını Görüntüle** iznine, tek tıkla kurulum için de **Kanalları Yönet** iznine ihtiyacı vardır. Mesaj metni yalnızca bot çalışırken gönderilen mesajlar için ve `MESSAGE_CONTENT=1` ile vardır (bkz. [Ayarlar](/docs/config)).

## Modül mağazası

**Kontrol paneli, Modül mağazası** bölümünü aç. Katalog, herkese açık [guildop-modules](https://github.com/GuildOP/guildop-modules) deposundan gelir ve 45 modül içerir:

### Güvenlik

| Modül | Ne yapar |
| --- | --- |
| Anti-nuke | Aniden kanal veya rol silen ya da art arda insan yasaklayan bir yönetici hesabını durdurur. |
| Anti-raid | Katılım dalgalarını, şüpheli hesapları ve toplu etiketlemeleri algılar. Davetleri duraklatır, tüm dalgayı tek tıkla yasaklar ve sunucuyu kilitleyebilir. |
| Yasak itirazları | Yasaklananlar özel mesajdan veya panelden itiraz eder, ekip oy verir, yeterli evet çıkınca ya da süre dolunca yasak kalkar. |
| AutoMod | Yasaklı sözcük, davet, bağlantı, çok fazla etiket, büyük harf veya emoji, tekrar ya da spam içeren mesajları siler ve üyeye zaman aşımı verebilir. |
| Discord AutoMod | Discord'un kendi AutoMod'unu kurar: kötü mesajlar kimse görmeden durdurulur, bot kapalıyken bile. |
| Honeypot | Tuzak kanal: içine yazan spam botları ve çalınmış hesaplar anında çıkarılır. |
| Kayıtlar | Mesajları, üyeleri, rolleri, kanalları, yasakları, sesi ve alt başlıkları bir kanala kaydeder. |
| Rol yedeği | Her gün tüm rolleri ve kimde olduklarını kaydeder, bir kaza veya saldırıdan sonra geri getirir. |
| Rol işlemleri | Seçilen ekip üyelerinin, Rolleri Yönet izni olmadan belirli rolleri verip almasını sağlar. |
| Doğrulama | Yeni gelenler tek tık, küçük bir toplama veya kodla doğrulanana kadar tek kanal görür. Tek tıkla tam kurulum, en düşük hesap yaşı, kayıtlar ve hiç doğrulanmayanları isteğe bağlı çıkarma. |
| Sözcük filtresi | Yasaklı sözcük içeren mesajları kaldırır. Aksanları, l33t yazımını ve görünmez karakterleri tanır. |

### Topluluk

| Modül | Ne yapar |
| --- | --- |
| Etkinlik raporu | Mesajları ve ses süresini sayar, sonra her gün bir sıralama paylaşır. Mesaj metni saklanmaz. |
| Doğum günleri | Üye paneli, duyuru kartı, güne özel doğum günü rolü ve sıradakilerin listesiyle doğum günleri. |
| İtiraflar | Anonim yanıt düğmesi olan anonim mesajlar. Ekibin kimin yazdığını görüp görmeyeceğini sen seçersin. |
| Etkinlikler | Bir kez veya her hafta gerçek Discord etkinlikleri oluşturur, duyurur ve başlamadan önce hatırlatır. |
| Çekilişler | Panelden başlatılan çekilişler: canlı kart, ek katılım hakkı, rol şartı, otomatik çekiliş ve yeniden çekme. |
| Davet takibi | Kimin kimi davet ettiğini söyler, davet edenleri sıralar, belirli davet sayısına rol verir ve rol veren davetler oluşturur. |
| Kick uyarıları | Kick yayıncıları yayına girince duyurur, kartı güncel tutar, sonra kapatır. |
| Anketler | /poll ile veya panelden anketler: kartta canlı sonuçlar ya da Discord'un kendi anketleri. Çoklu seçim, gizli sonuçlar, otomatik kapanış. |
| Starboard | Yeterince ⭐ tepkisi alan mesajlar starboard kanalında paylaşılır. |
| Öneriler | Form düğmeli öneriler, canlı oylar, ekip için değerlendirme düğmeleri, alt başlıklar ve sonuç kanalı. |
| Geçici ses | Bir kanala gir, kendi kanalını al. Ad değiştir, sınırla, kilitle düğmeleri. Boşalınca kaybolur. |
| Twitch uyarıları | Twitch yayıncıları yayına girince duyurur, kartı güncel tutar, sonra kapatır. |

### Destek

| Modül | Ne yapar |
| --- | --- |
| Formlar | Başvurular ve formlar: metin, seçenekler, menüler, onay kutuları, üyeler ve dosyalar. Ekip düğmeyle kabul veya reddeder, roller ardından gelir. |
| Biletler | Özel kanallarda veya alt başlıklarda biletler: kendi soruları olan türler, üstlenme, öncelik, sitede yanıtlar ve kayıtlar, geri yükleme ve otomatik kapanış. |
| Sesli destek | Bekleme odası ekibi çağırır; ekip kişiyi tek düğmeyle boş bir destek odasına alır. |

### Aletler

| Modül | Ne yapar |
| --- | --- |
| Tetikleyici sözcükler | Bir mesaj $rules gibi seçtiğin bir sözcüğü içerdiğinde bot yanıt verir veya rol verir. |
| Sunucu kurucu | Bir şablondan veya kendi listenden eksiksiz kanal takımı kurar, düzenini dışa aktarır, kanalları kilitler. |
| Sayaç kanalları | Adı canlı bir sayı gösteren ses kanalları: üyeler, çevrimiçi, takviyeler, bir role sahip kişiler. |
| Sunucular arası roller | Bir sunucudaki rol başka bir sunucuda rol verir. Birden fazla sunucusu olan topluluklar için. |
| Özel komutlar | Kendi eğik çizgi komutlarını oluştur: metin veya kart, görsel, verilecek veya alınacak roller, kimlerin kullanabileceği. |
| GitHub haberleri | Herkese açık herhangi bir deponun yeni commit'lerini ve sürümlerini paylaşır. Anahtar gerekmez. |
| Hatırlatıcılar | Üyeler /remind, mesaja sağ tık veya panel düğmesiyle hatırlatıcı kurar. Bir kez, her gün veya her hafta. |
| Rol düğmeleri | Düğmeli veya menülü rol panelleri, birden çok panel, tek rol modu ve açıklamalar. Tamamı panelde hazırlanır. |
| Etiketler (SSS) | SSS paneli: menü, düğme veya açılır bölüm olarak, görselli sorular ve yanıtlar. |

### Oyunlar

| Modül | Ne yapar |
| --- | --- |
| AMP sunucuları | CubeCoders AMP oyun sunucularının canlı durumu, seçilen roller için başlat, durdur ve yeniden başlat düğmeleriyle. |
| Kale | Kale oyunu: altın topla, inşa et, ordu kur ve diğer üyelere baskın yap. |
| Espor takımları | Kadro, görevliler ve bağlantılarla takım kartları, ayrıca maç ve sonuç duyuruları. |
| Çiftlik | Çiftlik oyunu: ek, hasat et, sat, tarla al ve sıralamada yüksel. |
| FiveM sunucusu | FiveM sunucunun canlı panosu: çevrimiçi mi, oyuncular, katılma düğmesi, kapanınca uyarı. |
| Ücretsiz oyunlar | Epic, Steam, GOG, Ubisoft ve itch.io'da kalıcı olarak ücretsiz alınabilen oyunları duyurur. |
| Mini oyunlar | Yazı tura, zar, sihirli küre, taş kâğıt makas, XOX, bilgi yarışması ve bir sıralama. |
| Tamirci | Garaj oyunu: sen yokken araba tamir et, para kazan, bölme ve alet al. |
| Yama notları | Steam oyunlarının yama notlarını çıkar çıkmaz paylaşır. |
| RedM sunucusu | RedM sunucunun canlı panosu: çevrimiçi mi, oyuncular, katılma düğmesi, kapanınca uyarı. |

Kurmak için: **Yükle** düğmesine bas, istendiğinde yeniden başlat, sonra modülü **Modüller** bölümünde aç ve formunu doldur. Bazı modüller ek izinler ya da bir intent ister. Örneğin AutoMod için `MESSAGE_CONTENT=1` gerekir. Mağaza sayfası bunları kurmadan önce listeler.

## Kendi modülünü yazmak

Modül, içinde `module.json` ve `index.js` olan bir klasördür. Komut ekleyebilir, olaylara tepki verebilir, düğmeleri ve menüleri yönetebilir, arka planda iş çalıştırabilir, kendi ayarlarını ve tablolarını tutabilir. Katalogdan `tags` gibi küçük birini kopyala ve değiştir. Tam başvuru [docs/modules.md](https://github.com/GuildOP/guildop/blob/main/docs/modules.md) dosyasındadır. Denemek için klasörünü `data/modules/` içine koy, paylaşmak için katalogda bir pull request aç.
