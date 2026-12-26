# Pengaturan di .env

Berkas `.env` di folder GuildOP menyimpan pengaturan. Mulai ulang setelah mengubahnya: `sudo systemctl restart guildop`. Skrip penyiapan menulisnya untukmu.

## Wajib

| Nama | Apa itu |
| --- | --- |
| `PUBLIC_URL` | Alamat situsmu, misalnya `https://bot.example.com` |
| `DISCORD_TOKEN` | Token bot. Rahasiakan |
| `DISCORD_CLIENT_ID` | ID aplikasi |
| `DISCORD_CLIENT_SECRET` | Rahasia klien OAuth2. Rahasiakan |
| `GUILD_ID` | ID server Discord-mu |

## Opsional

| Nama | Bawaan | Fungsinya |
| --- | --- | --- |
| `EXTRA_GUILD_IDS` | kosong | Sampai dua server lagi (misalnya server staf), dipisahkan koma. Masing-masing punya pengaturan modul sendiri. Situs web milik server utama |
| `ADMIN_USER_IDS` | kosong | ID pengguna Discord yang menjadi admin meski tanpa izin Administrator |
| `DEFAULT_LOCALE` | `en` | Bahasa situs dan pesan yang dibaca semua orang: `en`, `fr`, `es`, `pt-BR`, `de`, `it`, `nl`, `pl`, `tr`, `ru`, `ja`, `ko`, `zh-CN`, `vi`, `id`, atau [yang kamu tambahkan](https://github.com/GuildOP/guildop/blob/main/docs/translate.md). Pengunjung bisa menggantinya untuk diri sendiri |
| `MESSAGE_CONTENT` | `0` | Atur ke `1` untuk menampilkan pesan yang ditulis orang di situs dan log. Nyalakan **Message Content Intent** di Developer Portal lebih dulu |
| `LOCAL_HOSTS` | kosong | Alamat di mesin atau jaringanmu sendiri yang boleh dipanggil modul, dipisahkan koma (panel AMP, server gim). Alamat privat lainnya ditolak |
| `BACKUP_KEEP` | `14` | Berapa banyak salinan harian basis data yang disimpan. `0` mematikannya |
| `HOSTED_BY` | kosong | Kalau kamu menghosting GuildOP untuk orang lain: namamu dan lokasi servernya, ditampilkan di kebijakan privasi |
| `ANNOUNCE_INSTANCE` | `1` | Atur ke `0` untuk melewati pesan halo yang hanya sekali. Lihat di bawah |
| `GITHUB_WEBHOOK_SECRET` | kosong | Rahasia webhook GitHub. Lihat [GitHub di Discord](/docs/github) |
| `GITHUB_CHANGELOG_CHANNEL_ID` | kosong | Channel yang menerima perubahan kode |
| `GITHUB_RELEASES_CHANNEL_ID` | kosong | Channel yang menerima versi baru |

## Lanjutan

| Nama | Bawaan | Fungsinya |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | Alamat tempat aplikasi mendengarkan. Server webmu meneruskan domain ke sana |
| `PORT` | `3000` | Port tempat aplikasi mendengarkan |
| `DATA_DIR` | `data` | Tempat basis data SQLite dan modul terpasang. Cadangkan folder ini |
| `NODE_ENV` | `production` | `development` menyalakan login uji coba lokal |

## Cadangan

GuildOP menyalin basis datanya ke `data/backups/` setiap hari dan menyimpan 14 salinan terakhir (`BACKUP_KEEP`). `npm run backup` membuat salinan sekarang, dan pemilik server Discord bisa mengunduhnya di **Dasbor, Privasi**. Salinannya ada di mesin yang sama: sesekali bawa satu ke tempat lain, bersama `data/secret.key`, yang membuka kunci-kunci yang kamu ketik di pengaturan modul.

## Pesan halo

Saat instalasi baru pertama kali online, ia mengirim satu pesan ke komunitas GuildOP: ID instalasi acak, versi, nama servermu, dan jumlah anggotanya. Tidak lebih. Atur `ANNOUNCE_INSTANCE=0` sebelum pertama kali dijalankan untuk melewatinya. Kodenya ada di `server/hello.js`.
