# Discord'da GitHub

GuildOP, deponun etkinliğini Discord'da paylaşabilir: bir dala gönderilen commit'ler, birleştirilen pull request'ler ve yayımlanan sürümler. İsteğe bağlıdır ve bir gizli anahtar belirleyene kadar kapalı kalır.

## Kurulum

1. İki metin kanalı oluştur, örneğin `#changelog` ve `#patch-notes`. Bota orada mesajları görme ve gönderme izni ver.
2. Kimliklerini kopyala (Discord geliştirici modu, kanala sağ tıkla, Kanal Kimliğini Kopyala).
3. Bu satırları `.env` dosyasına ekle, sonra GuildOP'u yeniden başlat:

   ```
   GITHUB_WEBHOOK_SECRET=a-long-random-string
   GITHUB_CHANGELOG_CHANNEL_ID=123456789012345678
   GITHUB_RELEASES_CHANNEL_ID=123456789012345679
   ```

   `GITHUB_RELEASES_CHANNEL_ID` isteğe bağlıdır. O olmadan sürümler değişiklik kanalına gider.
4. GitHub deponda ya da kuruluşunda Settings, Webhooks, Add webhook sayfasını aç:
   - Payload URL: `https://your-site.example/api/github/webhook`
   - Content type: `application/json`
   - Secret: `GITHUB_WEBHOOK_SECRET` ile aynı metin
   - Events: Pushes, Pull requests, Releases

Kaydettiğinde GitHub bir ping gönderir. Yeşil işaret, gizli anahtarın doğru olduğunu gösterir.

## Neler paylaşılır

| GitHub olayı | Kanal | Mesaj |
| --- | --- | --- |
| Bir dala push | değişiklikler | Commit başına bir bölüm: kısa hash, başlık, metin, yazar ve dosya sayısı |
| Pull request birleştirildi | değişiklikler | Başlık, açıklama, değişen satırlar |
| Sürüm yayımlandı | sürümler | Sürüm adı ve notları |

Taslaklar, silinen dallar ve birleştirilmeden kapatılan pull request'ler yok sayılır. Mesajlar asla kimseyi etiketlemez.

## Sorun giderme

- **GitHub'da kırmızı çarpı, 401.** Gizli anahtar farklı. Boşluksuz ve `GITHUB_WEBHOOK_SECRET=` ön eki olmadan yeniden kopyala.
- **Kırmızı çarpı, 404.** `GITHUB_WEBHOOK_SECRET`, `.env` içinde boş ya da hizmet yeniden başlatılmamış.
- **Yeşil ama Discord'da bir şey yok.** Kanal kimliklerini ve botun o kanallara mesaj gönderebildiğini kontrol et.
