# Sorun giderme ve SSS

## Bot çevrimdışı ve günlükte "disallowed intents" yazıyor

Developer Portal, uygulaman, Bot: **Server Members Intent** seçeneğini aç, kaydet, sonra yeniden başlat.

## Giriş yaparken "Invalid redirect_uri"

Developer Portal'daki yönlendirme adresi tam olarak `https://YOUR-DOMAIN/api/auth/callback` olmalı, sonunda eğik çizgi olmadan.

## "Discord sunucumuzun üyesi olmalısın"

Kimliği `GUILD_ID` olan sunucuda olmalısın.

## Site HTTPS ile açılmıyor

Kurulumdan sonra bir dakika bekle. Cloudflare kullanıyorsan kaydın sunucunun IP adresini gösterdiğine bak. Sonra proxy günlüklerini incele.

## Kontrol panelinde bir rolde kilit görünüyor

Rol, botun kendi rolünün üstünde. Discord'da Sunucu Ayarları, Roller bölümünde **GuildOP** rolünü onun üstüne sürükle.

## Sitedeki kanallar boş ya da metin yok

Yalnızca herkesin okuyabildiği kanallar görünür. İnsanların mesajlarını göstermek için `MESSAGE_CONTENT=1` yap ve Developer Portal'da **Message Content Intent** seçeneğini aç.

## Bir eğik çizgi komutu eksik

Modülü **Kontrol paneli, Modüller** bölümünde aç, bir dakika bekle ve Discord'u yenile. Bkz. [Komutlar](/docs/commands).

## Birden çok sunucuda çalışır mı?

Bir kurulum bilerek tek bir ana sunucuya hizmet eder, modüller için en fazla iki sunucu daha eklenebilir. Web sitesi ana sunucuya aittir.

## Üyeler hakkında ne saklar?

Sitenin gizlilik sayfası bunu, açtığın modüllere göre tam olarak listeler. Üyeler verilerini `/privacy` ile ya da profillerinden indirebilir veya silebilir. İzleyici yoktur, tek çerezler giriş içindir. Bkz. [Gizlilik ve 25 sayılı Yasa](/docs/privacy).

## Hatayı nereye bildirir, yardımı nereden isterim?

[GitHub'da bir issue](https://github.com/GuildOP/guildop/issues) aç ya da ana sayfadan Discord'a katıl. Geliştirmeye yardım etmek ister misin? Bkz. [CONTRIBUTING](https://github.com/GuildOP/guildop/blob/main/CONTRIBUTING.md).
