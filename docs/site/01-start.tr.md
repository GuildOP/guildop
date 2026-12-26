# Başlarken

GuildOP, **tek bir sunucu** için yapılmış, web sitesi olan bir Discord botudur. Ücretsiz ve açık kaynaklıdır (MIT). Bu sayfa seni sıfırdan çalışan bir bota götürür.

## Gerekenler

- Sahibi ya da yöneticisi olduğun bir Discord sunucusu.
- Küçük bir Linux sunucusu (Ubuntu) ve bir alan adı ya da sunucuyla uğraşmak istemiyorsan [barındırılan bir kurulum](https://guildop.xyz/host).
- Yaklaşık on dakika.

## 1. Discord uygulamasını oluştur

1. [Discord Developer Portal](https://discord.com/developers/applications) sayfasını aç ve bir uygulama oluştur.
2. **Bot** bölümünde **Server Members Intent** seçeneğini aç. Bot token'ını kopyala.
3. **OAuth2** bölümünde istemci kimliğini ve istemci gizli anahtarını kopyala. Bu yönlendirme adresini ekle: `https://YOUR-DOMAIN/api/auth/callback`.
4. Botu `bot` ve `applications.commands` kapsamlarıyla ve **Yönetici** izniyle ya da modüllerinin listelediği izinlerle sunucuna davet et.

## 2. Kur

Sunucuda, sudo yetkisi olan normal bir kullanıcıyla:

```bash
git clone https://github.com/GuildOP/guildop.git ~/guildop
cd ~/guildop
sudo bash scripts/install.sh
bash scripts/setup.sh
```

Kurulum alan adını ve Discord bilgilerini sorar, `.env` dosyasını yazar, siteyi derler ve hizmeti başlatır. HTTPS senin için ayarlanır.

## 3. İlk adımlar

1. Siteni aç ve Discord ile giriş yap. Sunucunun üyesi olman gerekir.
2. **Kontrol paneli**ni aç. Yöneticiler, Discord sunucunda Yönetici ya da Sunucuyu Yönet izni olanlar ve `ADMIN_USER_IDS` içindeki kimliklerdir.
3. **Modüller** bölümüne git ve istediğini aç: karşılama mesajları, otomatik roller, seviyeler, moderasyon.
4. Ad, slogan ve dil için **Site**, renkler ve düzen için **Görünüm** bölümüne git.
5. Ana sayfa metnini **Site** bölümünde yaz, sayfalar ve haberler ekle.

## Güncel tutmak

```bash
cd ~/guildop && bash scripts/update.sh
```

Veritabanını yedekler, son sürümü indirir, yeniden derler ve yeniden başlatır. Neyin değiştiğini bilmek istersen önce [değişiklik günlüğünü](https://github.com/GuildOP/guildop/blob/main/CHANGELOG.md) oku.

## Sırada ne var

- [Kontrol paneli](/docs/admin)
- [Komutlar](/docs/commands)
- [Modüller](/docs/modules)
- [.env ayarları](/docs/config)
