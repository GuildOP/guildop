# Komutlar

Eğik çizgi komutları her sunucu için ayrı ve yalnızca açık olan modüller için kaydedilir. Görmek için Discord'da `/` yaz.

## Yerleşik

| Komut | Modül | Kim | Ne yapar |
| --- | --- | --- | --- |
| `/rank [user]` | Seviyeler | Herkes | Kendi seviyeni ve XP'ni ya da başkasınınkini gösterir |
| `/leaderboard` | Seviyeler | Herkes | XP'ye göre en iyi üyeler |
| `/privacy` | Gizlilik | Herkes | Politikayı oku, kendi verilerini indir ya da sil |
| `/embed` | Embed düzenleyici | Sunucuyu Yönet | Embed düzenleyiciyi açar |
| **GuildOP'ta düzenle** | Embed düzenleyici | Sunucuyu Yönet | Düzenlemek için bir bot mesajına sağ tıkla, sonra Uygulamalar |
| `/warn user [reason]` | Moderasyon | Üyelere Moderasyon Uygula | Bir üyeyi uyarır ve kayıt açar |
| `/warnings user` | Moderasyon | Üyelere Moderasyon Uygula | Bir üyenin geçmişini gösterir |
| `/timeout user duration [reason]` | Moderasyon | Üyelere Moderasyon Uygula | Bir üyeye zaman aşımı verir: `10m`, `1h30`, `2d`, en fazla 28 gün |
| `/untimeout user` | Moderasyon | Üyelere Moderasyon Uygula | Zaman aşımını bitirir |
| `/kick user [reason]` | Moderasyon | Üyeleri At | Bir üyeyi atar |
| `/ban user [reason] [duration] [delete_days]` | Moderasyon | Üyeleri Yasakla | Temelli ya da bir süreliğine (`7d`) yasaklar, 0 ile 7 günlük mesajı silebilir |
| `/unban user` | Moderasyon | Üyeleri Yasakla | Birinin yasağını kimliğiyle kaldırır |
| `/purge count [user] [only]` | Moderasyon | Mesajları Yönet | Bir kişinin ya da bir türün son mesajlarını siler |
| `/slowmode duration [channel]` | Moderasyon | Kanalları Yönet | İnsanları iki mesaj arasında bekletir |
| `/lock [channel]`, `/unlock [channel]` | Moderasyon | Kanalları Yönet | Bir kanalı kapatır, sonra tam olarak eski hâline getirir |
| `/note user text` | Moderasyon | Üyelere Moderasyon Uygula | Ekip notu, üyeye söylenmez |
| `/nick user [name]` | Moderasyon | Takma Adları Yönet | Bir takma adı değiştirir ya da kaldırır |
| `/case show`, `reason`, `delete` | Moderasyon | Üyelere Moderasyon Uygula | Bir kaydı okur, düzeltir ya da siler. Başkasının kaydı için Sunucuyu Yönet izni gerekir |
| **Uyar**, **Geçmiş** | Moderasyon | Üyelere Moderasyon Uygula | Bir üyeye sağ tıkla, sonra Uygulamalar |
| `/xp action user amount` | Seviyeler | Sunucuyu Yönet | XP verir, alır ya da ayarlar |
| `/help` | Günlük komutlar | Herkes | Botun senin için yapabilecekleri |
| `/settings` | Günlük komutlar | Herkes | Dilin ve sade metin |
| `/userinfo`, `/serverinfo`, `/avatar` | Günlük komutlar | Herkes | Bir üye, sunucu ya da bir resim hakkında |
| `/afk [reason]` | Günlük komutlar | Herkes | Biri senden bahsedince uzakta olduğunu söyler |
| `/report user` | Günlük komutlar | Herkes | Ekibe gizlice bildirir. Ayrıca: bir mesaja sağ tıkla, Uygulamalar |
| `/say [channel]` | Günlük komutlar | Sunucuyu Yönet | Bot olarak yazar |

Moderasyon komutları Discord izinleriyle sınırlıdır, bu yüzden onları yalnızca zaten moderasyon yapabilenler görür. Seçtiğin moderasyon kaydı kanalına yazarlar ve üyeye özel mesaj gönderebilirler.

## Modüllerden

Mağazadaki modüllerin çoğu, kontrol panelinden paylaştığın paneller ve düğmelerle çalışır. Bunlar komut ekler:

| Komut | Modül |
| --- | --- |
| `/ticket` | Biletler |
| `/remind`, `/reminders` | Hatırlatıcılar |
| `/birthday` | Doğum günleri |
| `/suggest` | Öneriler |
| `/poll` | Anketler |
| `/giveaway` | Çekilişler |
| `/event` | Etkinlikler |
| `/activity` | Etkinlik raporu |
| `/quarantine`, `/release` | Anti-nuke |
| `/bastion` | Kale |
| `/farm` | Çiftlik |
| `/game` | Mini oyunlar |
| `/invites` | Davet takibi |
| `/garage` | Tamirci |
| `/role` | Rol işlemleri |

**Özel komutlar** kendi komutlarını oluşturmanı sağlar.

## Karşılama ve otomatik roller

Bunların komutu yoktur. Karşılama mesajları ve otomatik roller biri katılınca ya da ayrılınca çalışır.

## Bir komutu göremiyor musun?

1. Modülün **Kontrol paneli, Modüller** bölümünde açık olduğuna bak.
2. Discord'a bir dakika ver, sonra `Ctrl+R` ile yenile.
3. Botun `applications.commands` kapsamıyla davet edildiğine bak.
