# Mulai

GuildOP adalah bot Discord dengan situs web, dibuat untuk **satu server**. Gratis dan sumber terbuka (MIT). Halaman ini membawamu dari nol sampai bot yang berjalan.

## Yang kamu butuhkan

- Server Discord tempat kamu menjadi pemilik atau admin.
- Server Linux kecil (Ubuntu) dan nama domain, atau [instans yang dihosting](https://guildop.xyz/host) kalau kamu tidak mau mengurus server.
- Sekitar sepuluh menit.

## 1. Buat aplikasi Discord

1. Buka [Discord Developer Portal](https://discord.com/developers/applications) dan buat aplikasi.
2. Di **Bot**, nyalakan **Server Members Intent**. Salin token bot.
3. Di **OAuth2**, salin ID klien dan rahasia klien. Tambahkan URL pengalihan ini: `https://YOUR-DOMAIN/api/auth/callback`.
4. Undang bot ke servermu dengan scope `bot` dan `applications.commands` serta izin **Administrator**, atau izin yang disebutkan modul-modulmu.

## 2. Pasang

Di server, sebagai pengguna biasa dengan sudo:

```bash
git clone https://github.com/GuildOP/guildop.git ~/guildop
cd ~/guildop
sudo bash scripts/install.sh
bash scripts/setup.sh
```

Penyiapan menanyakan domainmu dan data Discord, menulis `.env`, membangun situs, dan memulai layanan. HTTPS disiapkan untukmu.

## 3. Langkah pertama

1. Buka situsmu dan masuk dengan Discord. Kamu harus menjadi anggota server.
2. Buka **Dasbor**. Admin adalah orang dengan izin Administrator atau Kelola Server di server Discord-mu, ditambah ID apa pun di `ADMIN_USER_IDS`.
3. Buka **Modul** dan nyalakan yang kamu mau: pesan selamat datang, role otomatis, level, moderasi.
4. Buka **Situs** untuk mengatur nama, slogan, dan bahasa, serta **Tampilan** untuk warna dan tata letak.
5. Tulis teks halaman utamamu di **Situs**, lalu tambahkan halaman dan berita.

## Menjaganya tetap baru

```bash
cd ~/guildop && bash scripts/update.sh
```

Perintah ini mencadangkan basis data, mengambil versi terbaru, membangun ulang, dan memulai ulang. Baca dulu [catatan perubahan](https://github.com/GuildOP/guildop/blob/main/CHANGELOG.md) kalau kamu ingin tahu apa yang berubah.

## Selanjutnya

- [Dasbor](/docs/admin)
- [Perintah](/docs/commands)
- [Modul](/docs/modules)
- [Pengaturan di .env](/docs/config)
