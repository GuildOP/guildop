# GitHub di Discord

GuildOP bisa mengirim aktivitas repositorimu ke Discord: commit yang didorong ke cabang, pull request yang digabungkan, dan rilis yang diterbitkan. Ini opsional dan tetap mati sampai kamu mengatur rahasia.

## Siapkan

1. Buat dua channel teks, misalnya `#changelog` dan `#patch-notes`. Beri bot izin untuk melihat dan mengirim pesan di sana.
2. Salin ID-nya (mode pengembang Discord, klik kanan channel, Salin ID Channel).
3. Tambahkan baris ini ke `.env`, lalu mulai ulang GuildOP:

   ```
   GITHUB_WEBHOOK_SECRET=a-long-random-string
   GITHUB_CHANGELOG_CHANNEL_ID=123456789012345678
   GITHUB_RELEASES_CHANNEL_ID=123456789012345679
   ```

   `GITHUB_RELEASES_CHANNEL_ID` opsional. Tanpanya, rilis masuk ke channel catatan perubahan.
4. Di repositori atau organisasi GitHub-mu, buka Settings, Webhooks, Add webhook:
   - Payload URL: `https://your-site.example/api/github/webhook`
   - Content type: `application/json`
   - Secret: teks yang sama dengan `GITHUB_WEBHOOK_SECRET`
   - Events: Pushes, Pull requests, Releases

GitHub mengirim ping saat kamu menyimpan. Centang hijau berarti rahasianya cocok.

## Apa yang dikirim

| Peristiwa GitHub | Channel | Pesan |
| --- | --- | --- |
| Push ke cabang | catatan perubahan | Satu bagian per commit: hash pendek, judul, isi, penulis, dan jumlah berkas |
| Pull request digabungkan | catatan perubahan | Judul, deskripsi, baris yang berubah |
| Rilis diterbitkan | rilis | Nama dan catatan rilis |

Draf, cabang yang dihapus, dan pull request yang ditutup tanpa digabungkan diabaikan. Pesannya tidak pernah menyebut siapa pun.

## Pemecahan masalah

- **Tanda silang merah di GitHub, 401.** Rahasianya berbeda. Salin lagi tanpa spasi dan tanpa awalan `GITHUB_WEBHOOK_SECRET=`.
- **Tanda silang merah, 404.** `GITHUB_WEBHOOK_SECRET` kosong di `.env`, atau layanannya belum dimulai ulang.
- **Hijau tapi tidak ada apa-apa di Discord.** Periksa ID channel dan apakah bot bisa mengirim pesan di channel itu.
