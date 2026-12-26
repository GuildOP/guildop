# .env ayarları

GuildOP klasöründeki `.env` dosyası ayarları tutar. Değiştirdikten sonra yeniden başlat: `sudo systemctl restart guildop`. Kurulum betiği onu senin için yazar.

## Zorunlu

| Ad | Nedir |
| --- | --- |
| `PUBLIC_URL` | Sitenin adresi, örneğin `https://bot.example.com` |
| `DISCORD_TOKEN` | Bot token'ı. Gizli tut |
| `DISCORD_CLIENT_ID` | Uygulama kimliği |
| `DISCORD_CLIENT_SECRET` | OAuth2 istemci gizli anahtarı. Gizli tut |
| `GUILD_ID` | Discord sunucunun kimliği |

## İsteğe bağlı

| Ad | Varsayılan | Ne yapar |
| --- | --- | --- |
| `EXTRA_GUILD_IDS` | boş | Virgülle ayrılmış en fazla iki sunucu daha (örneğin bir ekip sunucusu). Her birinin kendi modül ayarları olur. Web sitesi ana sunucuya aittir |
| `ADMIN_USER_IDS` | boş | Yönetici izni olmasa bile yönetici olan Discord kullanıcı kimlikleri |
| `DEFAULT_LOCALE` | `en` | Sitenin ve herkesin okuduğu mesajların dili: `en`, `fr`, `es`, `pt-BR`, `de`, `it`, `nl`, `pl`, `tr`, `ru`, `ja`, `ko`, `zh-CN`, `vi`, `id` ya da [eklediğin bir dil](https://github.com/GuildOP/guildop/blob/main/docs/translate.md). Ziyaretçiler kendileri için değiştirebilir |
| `MESSAGE_CONTENT` | `0` | İnsanların yazdığı mesajları sitede ve kayıtlarda göstermek için `1` yap. Önce Developer Portal'da **Message Content Intent** seçeneğini aç |
| `LOCAL_HOSTS` | boş | Modüllerin çağırabileceği, kendi makinendeki ya da ağındaki adresler, virgülle ayrılmış (bir AMP paneli, bir oyun sunucusu). Diğer tüm özel adresler reddedilir |
| `BACKUP_KEEP` | `14` | Veritabanının kaç günlük kopyasının tutulacağı. `0` kapatır |
| `HOSTED_BY` | boş | GuildOP'u başkası için barındırıyorsan: gizlilik politikasında gösterilen adın ve sunucuların yeri |
| `ANNOUNCE_INSTANCE` | `1` | Bir kerelik merhaba mesajını atlamak için `0` yap. Aşağıya bak |
| `GITHUB_WEBHOOK_SECRET` | boş | GitHub webhook'unun gizli anahtarı. Bkz. [Discord'da GitHub](/docs/github) |
| `GITHUB_CHANGELOG_CHANNEL_ID` | boş | Kod değişikliklerinin gittiği kanal |
| `GITHUB_RELEASES_CHANNEL_ID` | boş | Yeni sürümlerin gittiği kanal |

## Gelişmiş

| Ad | Varsayılan | Ne yapar |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | Uygulamanın dinlediği adres. Web sunucun alan adını oraya yönlendirir |
| `PORT` | `3000` | Dinlediği port |
| `DATA_DIR` | `data` | SQLite veritabanının ve kurulu modüllerin bulunduğu yer. Bu klasörü yedekle |
| `NODE_ENV` | `production` | `development` yerel test girişini açar |

## Yedekler

GuildOP veritabanını her gün `data/backups/` içine kopyalar ve son 14 kopyayı tutar (`BACKUP_KEEP`). `npm run backup` hemen bir kopya alır, Discord sunucusunun sahibi de **Kontrol paneli, Gizlilik** bölümünden bir tane indirebilir. Kopyalar aynı makinededir: arada bir, modül ayarlarına yazdığın anahtarları açan `data/secret.key` ile birlikte birini başka yere al.

## Merhaba mesajı

Yeni bir kurulum ilk kez çevrimiçi olduğunda GuildOP topluluğuna tek bir mesaj gönderir: rastgele bir kurulum kimliği, sürüm, sunucunun adı ve üye sayısı. Başka bir şey yok. Atlamak için ilk başlatmadan önce `ANNOUNCE_INSTANCE=0` yap. Kod `server/hello.js` dosyasındadır.
