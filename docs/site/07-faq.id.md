# Pemecahan masalah dan FAQ

## Bot offline dan lognya berisi "disallowed intents"

Developer Portal, aplikasimu, Bot: nyalakan **Server Members Intent**, simpan, lalu mulai ulang.

## "Invalid redirect_uri" saat masuk

URL pengalihan di Developer Portal harus persis `https://YOUR-DOMAIN/api/auth/callback`, tanpa garis miring di akhir.

## "Kamu harus menjadi anggota server Discord kami"

Kamu harus berada di server yang ID-nya `GUILD_ID`.

## Situs tidak terbuka lewat HTTPS

Tunggu satu menit setelah penyiapan. Kalau kamu memakai Cloudflare, periksa bahwa record-nya mengarah ke IP servermu. Lalu lihat log proxy.

## Sebuah role menampilkan gembok di dasbor

Role itu berada di atas role milik bot. Di Discord, Pengaturan Server, Role, seret role **GuildOP** ke atasnya.

## Channel di situs kosong atau tidak menampilkan teks

Hanya channel yang bisa dibaca semua orang yang ditampilkan. Untuk menampilkan pesan orang, atur `MESSAGE_CONTENT=1` dan nyalakan **Message Content Intent** di Developer Portal.

## Ada perintah garis miring yang hilang

Nyalakan modulnya di **Dasbor, Modul**, tunggu satu menit, dan muat ulang Discord. Lihat [Perintah](/docs/commands).

## Bisa dipakai di lebih dari satu server?

Satu instalasi memang dirancang untuk satu server utama, ditambah sampai dua server lain untuk modul. Situs web milik server utama.

## Apa yang disimpan tentang anggota?

Halaman privasi situsmu menyebutkannya dengan tepat, dari modul yang kamu nyalakan. Anggota bisa mengunduh atau menghapus datanya dengan `/privacy` atau dari profil. Tidak ada pelacak, dan satu-satunya cookie adalah untuk masuk. Lihat [Privasi dan Undang-Undang 25](/docs/privacy).

## Di mana melaporkan bug atau minta bantuan?

Buka [issue di GitHub](https://github.com/GuildOP/guildop/issues) atau bergabung ke Discord dari halaman utama. Mau ikut membangunnya? Lihat [CONTRIBUTING](https://github.com/GuildOP/guildop/blob/main/CONTRIBUTING.md).
